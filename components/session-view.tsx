'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  type AgentState,
  type ReceivedChatMessage,
  useChat,
  useRoomContext,
  useRemoteParticipants,
  useVoiceAssistant,
} from '@livekit/components-react';
import { toastAlert } from '@/components/alert-toast';
import {
  AgentControlBar,
  type AgentControlBarProps,
} from '@/components/livekit/agent-control-bar/agent-control-bar';
import { ChatEntry } from '@/components/livekit/chat/chat-entry';
import { ChatInput } from '@/components/livekit/chat/chat-input';
import { ChatMessageView } from '@/components/livekit/chat/chat-message-view';
import { MediaTiles } from '@/components/livekit/media-tiles';
import useChatAndTranscription from '@/hooks/useChatAndTranscription';
import { useDebugMode } from '@/hooks/useDebug';
import type { AppConfig } from '@/lib/types';
import { cn } from '@/lib/utils';

function isAgentAvailable(agentState: AgentState) {
  return agentState === 'listening' || agentState === 'thinking' || agentState === 'speaking';
}

function useMediaQueries() {
  const [sizes, setSizes] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const handleResize = () => setSizes({ width: window.innerWidth, height: window.innerHeight });
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return { isMobile: sizes.width < 740, isShort: sizes.height < 652, ...sizes };
}

interface SessionViewProps {
  appConfig: AppConfig;
  disabled: boolean;
  sessionStarted: boolean;
}

export const SessionView = ({
  appConfig,
  disabled,
  sessionStarted,
  ref,
}: React.ComponentPropsWithRef<'div'> & SessionViewProps) => {
  const {
    messages,
    send,
    userTranscription,
  } = useChatAndTranscription();
  const { state: agentState } = useVoiceAssistant();
  const remoteParticipants = useRemoteParticipants();
  const [chatOpen, setChatOpen] = useState(true);
  const [chatMessage, setChatMessage] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [isTurnInProgress, setIsTurnInProgress] = useState(false);
  const room = useRoomContext();
  const { isMobile, isShort } = useMediaQueries();

  useDebugMode({ enabled: process.env.NODE_ENV !== 'production' });

  async function handleSendMessage(message: string) {
    console.log('handleSendMessage called. Stopping transcription and clearing input.');
    const agentParticipant = remoteParticipants.find((p) => p.identity === 'ptt-agent');
    if (!agentParticipant) {
      return;
    }
    try {
      await room.localParticipant.performRpc({
        destinationIdentity: agentParticipant.identity,
        method: 'end_turn',
        payload: '',
      });
    } catch (e) {
      console.error('Could not send end_turn RPC', e);
    }
    setIsTurnInProgress(false);
    await send(message);
    setChatMessage('');
  }

  // Scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // This should still work as intended, but let's keep an eye on the console logs from the hook.
    setChatMessage(userTranscription);
  }, [userTranscription]);

  // Timeout if agent not responding
  useEffect(() => {
    if (sessionStarted && agentState === 'listening') {
      const timeout = setTimeout(() => {
        toastAlert({ title: 'Agent connection timed out due to inactivity.' });
        room.disconnect();
      }, 1000000);
      return () => clearTimeout(timeout);
    }
  }, [agentState, sessionStarted, room]);

  // Enable microphone immediately on session start
  useEffect(() => {
    if (sessionStarted) {
      room.localParticipant.setMicrophoneEnabled(true);
    }
  }, [sessionStarted, room]);

  const handleStartTurn = () => {
    setIsTurnInProgress(true);
    // onStartTurn is passed to AgentControlBar, which calls the actual RPC
  };

  const isConnecting = agentState === 'connecting';
  const { supportsChatInput, supportsVideoInput } = appConfig;
  const capabilities: AgentControlBarProps['capabilities'] = {
    supportsChatInput: !isConnecting && supportsChatInput,
    supportsVideoInput: !isConnecting && supportsVideoInput,
    supportsScreenShare: false,
  };

  const motionTransition = { duration: 0.38, ease: [0.4, 0, 0.2, 1] as const };

  return (
    <section
      ref={ref}
      inert={disabled}
      className="bg-background fixed inset-0 z-20 overflow-hidden"
    >
      <div className="bg-background fixed top-0 right-0 left-0 h-28 md:h-32">
        <div className="animate-pulse-glow top-0 left-1/2 h-[8rem] w-full max-w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#552483]/20 blur-[100px]" />
      </div>
      <div
        className={cn(
          'relative flex h-full w-full transition-all',
          isMobile ? 'flex-col' : 'items-center justify-center'
        )}
      >
        {/* Main Content: Avatar and Chat */}
        <motion.div
          className={cn('relative flex h-full w-full flex-1 flex-col justify-center gap-10')}
        >
          {/* Mobile Chat */}
          {isMobile && chatOpen && (
            <AnimatePresence>
              {chatOpen && (
                <ChatMessageView
                  // @ts-expect-error - The 'as' prop is used for polymorphism and is not explicitly typed.
                  as={motion.div}
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0 }}
                  transition={motionTransition}
                  className={cn(
                    'dark:bg-black/50 z-40 mx-4 flex flex-col rounded-2xl border border-white/30 bg-white/30 shadow-xl backdrop-blur-xl',
                    isShort ? 'h-[220px]' : 'h-[300px]'
                  )}
                >
                  <div
                    ref={chatContainerRef}
                    className="scrollbar-thin scrollbar-thumb-accent scrollbar-track-background flex-1 space-y-3 overflow-y-auto p-4 text-sm whitespace-pre-wrap"
                  >
                    <AnimatePresence>
                      {messages.map((message: ReceivedChatMessage) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ duration: 0.28, ease: 'easeOut' }}
                        >
                          <ChatEntry hideName key={message.id} entry={message} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="bg-background/70 border-t border-white/10 p-3 backdrop-blur-lg">
                    <ChatInput
                      onSend={handleSendMessage}
                      message={chatMessage}
                      onMessageChange={setChatMessage}
                      disabled={!isAgentAvailable(agentState)}
                      className="text-base"
                    />
                  </div>
                </ChatMessageView>
              )}
            </AnimatePresence>
          )}

          {/* Desktop Chat */}
          {!isMobile && (
            <motion.div
              initial={false}
              animate={{ opacity: chatOpen ? 1 : 0, y: chatOpen ? 0 : '100%' }}
              transition={motionTransition}
              className={cn(
                'dark:bg-black/50 pointer-events-auto m-auto flex h-[70%] w-full max-w-2xl flex-col rounded-2xl border border-white/30 bg-white/30 p-4 shadow-lg backdrop-blur-xl'
              )}
              aria-hidden={!chatOpen}
            >
              <ChatMessageView className="h-full">
                <div
                  ref={chatContainerRef}
                  className="scrollbar-thin scrollbar-thumb-accent scrollbar-track-background h-full space-y-3 overflow-y-auto text-sm whitespace-pre-wrap"
                >
                  <AnimatePresence>
                    {messages.map((msg: ReceivedChatMessage) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                      >
                        <ChatEntry hideName entry={msg} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <ChatInput
                  onSend={handleSendMessage}
                  message={chatMessage}
                  onMessageChange={setChatMessage}
                  disabled={!isAgentAvailable(agentState)}
                  className="mt-4"
                />
              </ChatMessageView>
            </motion.div>
          )}
        </motion.div>

        {/* Control Bar */}
        <div className="fixed right-0 bottom-0 left-0 z-50">
          <motion.div
            key="control-bar"
            initial={{ opacity: 0, translateY: '100%' }}
            animate={{
              opacity: sessionStarted ? 1 : 0,
              translateY: sessionStarted ? '0%' : '100%',
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center gap-2 px-3 pb-3 md:px-6 md:pb-6">
              <AgentControlBar
                capabilities={capabilities}
                chatOpen={chatOpen}
                onChatOpenChange={setChatOpen}
                isTurnInProgress={isTurnInProgress}
                onStartTurn={handleStartTurn}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default SessionView;
