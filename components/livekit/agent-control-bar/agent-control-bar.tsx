'use client';

import React, { useCallback, useState } from 'react';
import { useLocalParticipant, useRemoteParticipants } from '@livekit/components-react';
import {
  MicrophoneIcon,
  MicrophoneSlashIcon,
  PhoneDisconnectIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { AppConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { UseAgentControlBarProps, useAgentControlBar } from './hooks/use-agent-control-bar';

export interface AgentControlBarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    UseAgentControlBarProps {
  chatOpen?: boolean;
  capabilities: Pick<AppConfig, 'supportsChatInput' | 'supportsVideoInput' | 'supportsScreenShare'>;
  isTurnInProgress?: boolean;
  onChatOpenChange?: (open: boolean) => void;
  onDisconnect?: () => void;
  onStartTurn?: () => void;
  onDeviceError?: (error: { source: string; error: Error }) => void;
}

export function AgentControlBar({
  capabilities,
  saveUserChoices = true,
  className,
  onDisconnect,
  onStartTurn,
  chatOpen,
  onChatOpenChange,
  isTurnInProgress = false,
  ...props
}: AgentControlBarProps) {
  const { localParticipant } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const agentParticipant = remoteParticipants.find((p) => p.identity === 'ptt-agent');

  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(true);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const controls: UseAgentControlBarProps['controls'] = {
    microphone: capabilities.supportsVideoInput,
    chat: capabilities.supportsChatInput,
  };

  const { visibleControls, handleDisconnect } = useAgentControlBar({
    controls,
    saveUserChoices,
  });

  const handleStartTurn = useCallback(async () => {
    if (!agentParticipant || !localParticipant) return;
    onStartTurn?.();
    try {
      await localParticipant.performRpc({
        destinationIdentity: agentParticipant.identity,
        method: 'start_turn',
        payload: '',
      });
    } catch (error) {
      console.error(`Failed to call start_turn`, error);
    }
  }, [agentParticipant, localParticipant, onStartTurn]);

  const onLeave = async () => {
    setIsDisconnecting(true);
    await handleDisconnect();
    setIsDisconnecting(false);
    onDisconnect?.();
  };

  const handleMicrophoneToggle = () => {
    localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    setIsMicrophoneEnabled(!isMicrophoneEnabled);
  };

  return (
    <div
      aria-label="Voice assistant controls"
      className={cn(
        'flex flex-col items-center justify-center rounded-xl bg-black/80 border border-zinc-800 shadow-md p-2 backdrop-blur-sm',
        className
      )}
      {...props}
    >
      <div className="flex w-full items-center justify-center gap-4">
        {/* Start Button */}
        {visibleControls.microphone && !isTurnInProgress && (
          <Button
            onClick={handleStartTurn}
            disabled={!agentParticipant}
            className={cn(
              'h-10 w-28 rounded-full border-0 bg-gradient-to-r from-teal-500 to-teal-600 text-white text-sm font-medium',
              'transition-all duration-300 hover:brightness-110 hover:scale-105 active:scale-95'
            )}
          >
            START
          </Button>
        )}

        {/* Mic Toggle */}
        {visibleControls.microphone && (
          <Toggle
            pressed={isMicrophoneEnabled}
            onPressedChange={handleMicrophoneToggle}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 text-white transition-all duration-300 hover:text-white',
              isMicrophoneEnabled
                ? 'bg-gradient-to-r from-teal-500 to-teal-600'
                : 'bg-zinc-800 hover:bg-zinc-700 text-white'
            )}
          >
            {isMicrophoneEnabled ? <MicrophoneIcon size={20} /> : <MicrophoneSlashIcon size={20} />}
          </Toggle>
        )}

        {/* End Call */}
        {visibleControls.leave && (
          <Button
            onClick={onLeave}
            disabled={isDisconnecting}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-md transition-all duration-300 hover:brightness-110 hover:scale-105 active:scale-95"
          >
            <PhoneDisconnectIcon weight="bold" size={20} />
          </Button>
        )}
      </div>
    </div>
  );
}

export default AgentControlBar;
