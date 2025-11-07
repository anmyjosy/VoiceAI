'use client';

import { useEffect, useMemo, useState } from 'react';
import { Participant, Room, RoomEvent, Track, TrackPublication } from 'livekit-client';
import { motion } from 'motion/react';
import { RoomAudioRenderer, RoomContext, StartAudio } from '@livekit/components-react';
import { toastAlert } from '@/components/alert-toast';
import { SessionView } from '@/components/session-view';
import { Toaster } from '@/components/ui/sonner';
import Welcome from '@/components/welcome';
import useConnectionDetails from '@/hooks/useConnectionDetails';
import type { AppConfig } from '@/lib/types';

const MotionWelcome = motion.create(Welcome);
const MotionSessionView = motion.create(SessionView);

interface AppProps {
  appConfig: AppConfig;
}

export function App({ appConfig }: AppProps) {
  const room = useMemo(() => new Room(), []);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const { refreshConnectionDetails, existingOrRefreshConnectionDetails } = useConnectionDetails(appConfig);

  // ✅ Handle disconnect and device errors
  useEffect(() => {
    const onDisconnected = () => {
      setSessionStarted(false);
      refreshConnectionDetails();
    };
    const onMediaDevicesError = () => toastAlert({ title: 'Device access error' });

    room.on(RoomEvent.MediaDevicesError, onMediaDevicesError);
    room.on(RoomEvent.Disconnected, onDisconnected);

    return () => {
      room.off(RoomEvent.Disconnected, onDisconnected);
      room.off(RoomEvent.MediaDevicesError, onMediaDevicesError);
    };
  }, [room, refreshConnectionDetails]);

  // ✅ Start call after login with proper connection check
  const handleStartCall = async () => {
    setIsConnecting(true);
    try {
      const connectionDetails = await existingOrRefreshConnectionDetails();

      if (!connectionDetails?.serverUrl || !connectionDetails?.participantToken) {
        throw new Error('Connection details missing');
      }

      await room.connect(connectionDetails.serverUrl, connectionDetails.participantToken);

      // enable mic after successful connection but keep it muted
      await room.localParticipant.setMicrophoneEnabled(true);

      // Wait for the agent to join the room.
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Agent join timed out'));
        }, 100000); // 10-second timeout

        const onParticipantConnected = (participant: Participant) => {
          if (participant.isAgent) {
            clearTimeout(timeout);
            room.off(RoomEvent.ParticipantConnected, onParticipantConnected);
            resolve();
          }
        };

        // Check if agent is already in the room
        if (Array.from(room.remoteParticipants.values()).some((p) => p.isAgent)) {
          clearTimeout(timeout);
          return resolve();
        }

        room.on(RoomEvent.ParticipantConnected, onParticipantConnected);
      });

      // ✅ finally move to session view
      setSessionStarted(true);
      return true;
    } catch (err) {
      console.error('Connection failed:', err);
      const errorMessage =
        err instanceof Error && err.message.includes('Agent join timed out')
          ? 'Agent failed to join. Please try again.'
          : 'Failed to connect. Please try again.';
      toastAlert({ title: errorMessage });
      setSessionStarted(false);
      return false;
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <main>
      {/* Welcome screen */}
      <MotionWelcome
        key="welcome"
        onStartCall={handleStartCall}
        isConnecting={isConnecting}
        disabled={sessionStarted}
        initial={{ opacity: 1 }}
        animate={{ opacity: sessionStarted ? 0 : 1 }}
        transition={{ duration: 0.2, ease: 'linear' }}
      />

      {/* Session page */}
      <RoomContext.Provider value={room}>
        <RoomAudioRenderer />
        <StartAudio label="Start Audio" />
        <MotionSessionView
          key="session-view"
          appConfig={appConfig}
          disabled={!sessionStarted}
          sessionStarted={sessionStarted}
          initial={{ opacity: 0 }}
          animate={{ opacity: sessionStarted ? 1 : 0 }}
          transition={{ duration: 0.2, ease: 'linear' }}
        />
      </RoomContext.Provider>

      <Toaster position="top-center" />
    </main>
  );
}
