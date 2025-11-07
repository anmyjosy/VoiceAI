import { useMemo, useState, useEffect, useRef } from 'react';
import {
  type ReceivedChatMessage,
  type TextStreamData,
  useChat,
  useRoomContext,
  useTranscriptions,
  useLocalParticipant,
} from '@livekit/components-react';
import { transcriptionToChatMessage } from '@/lib/utils';

export default function useChatAndTranscription() {
  const transcriptions: TextStreamData[] = useTranscriptions();
  const chat = useChat();
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();

  const [userTranscription, setUserTranscription] = useState('');
  const [isTranscriptionStopped, setIsTranscriptionStopped] = useState(false);
  const [sessionId, setSessionId] = useState(0);
  const [assistantTimestamp, setAssistantTimestamp] = useState<number>(0); // 🧠 track last assistant message time

  const sessionRef = useRef(0);

  // 🧹 Clears both user state and stale local transcriptions
  const clearUserTranscription = () => {
    console.log('🧹 clearUserTranscription called — resetting session & local transcriptions.');
    setUserTranscription('');
    setIsTranscriptionStopped(true);

    // increment session to reset local text tracking
    sessionRef.current += 1;
    setSessionId(sessionRef.current);
  };

  const customSetIsTranscriptionStopped = (value: boolean) => {
    console.log(`⚙️ setIsTranscriptionStopped called with: ${value}`);
    setIsTranscriptionStopped(value);
  };

  // 💬 Merge remote transcriptions + chat messages for display
  const mergedTranscriptions = useMemo(() => {
    const remoteTranscriptions = transcriptions.filter(
      (t) => t.participantInfo.identity !== localParticipant.identity
    );

    const merged: Array<ReceivedChatMessage> = [
      ...remoteTranscriptions.map((t) => transcriptionToChatMessage(t, room)),
      ...chat.chatMessages,
    ];

    return merged.sort((a, b) => a.timestamp - b.timestamp);
  }, [transcriptions, chat.chatMessages, room, localParticipant]);

  // 🧠 Update last assistant message timestamp
  useEffect(() => {
    const lastAssistantMsg = [...mergedTranscriptions]
      .reverse()
      .find((m) => m.from?.identity !== localParticipant.identity);
    if (lastAssistantMsg) {
      setAssistantTimestamp(lastAssistantMsg.timestamp);
    }
  }, [mergedTranscriptions, localParticipant]);

  // 🎤 Handle live local transcription updates (after last assistant message)
  useEffect(() => {
    console.log('🧩 Transcription effect running. isTranscriptionStopped:', isTranscriptionStopped);
    if (!isTranscriptionStopped) {
      const localTranscriptions = transcriptions.filter(
        (t) =>
          t.participantInfo.identity === localParticipant.identity &&
          !t.streamInfo.final &&
          t.streamInfo.timestamp > assistantTimestamp // ✅ only after last assistant message
      );

      if (localTranscriptions.length > 0) {
        const lastText = localTranscriptions.map((t) => t.text).join(' ').trim();
        if (userTranscription !== lastText) {
          console.log('🗣️ Updating user transcription (after last assistant message):', lastText);
          setUserTranscription(lastText);
        }
      }
    }
  }, [transcriptions, localParticipant, isTranscriptionStopped, sessionId, assistantTimestamp]);

  return {
    messages: mergedTranscriptions,
    send: chat.send,
    userTranscription,
    clearUserTranscription,
    setIsTranscriptionStopped: customSetIsTranscriptionStopped,
  };
}
