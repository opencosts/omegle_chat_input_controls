import { useCallback, useEffect, useRef, useState } from 'react';
import { getGuestSession } from '../services/guestSessionService.js';
import { createChatSocket } from '../services/socketService.js';

function createMessageId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
}

export function useRealtimeChat(initialMode = 'video') {
  const [mode, setModeState] = useState(initialMode);
  const [connected, setConnected] = useState(false);
  const [searching, setSearching] = useState(false);
  const [hasConnectedBefore, setHasConnectedBefore] = useState(false);
  const [chatMessages, setChatMessages] = useState({ video: [], text: [] });
  const [message, setMessageValue] = useState('');
  const [strangerTyping, setStrangerTyping] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [remoteCameraEnabled, setRemoteCameraEnabled] = useState(null);
  const [error, setError] = useState('');
  const [onlineCount, setOnlineCount] = useState(null);
  const [guestSessionReady, setGuestSessionReady] = useState(false);

  const modeRef = useRef(initialMode);
  const socketRef = useRef(null);
  const guestIdRef = useRef(null);
  const iceServersRef = useRef([]);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const matchRef = useRef(null);
  const pendingCandidatesRef = useRef([]);
  const isTypingRef = useRef(false);
  const localTypingRoomRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const strangerTypingTimeoutRef = useRef(null);

  const setMode = useCallback((nextMode) => {
    modeRef.current = nextMode;
    setModeState(nextMode);
  }, []);

  const resetTyping = useCallback(() => {
    clearTimeout(typingTimeoutRef.current);
    clearTimeout(strangerTypingTimeoutRef.current);
    typingTimeoutRef.current = null;
    strangerTypingTimeoutRef.current = null;
    isTypingRef.current = false;
    localTypingRoomRef.current = null;
    setStrangerTyping(false);
  }, []);

  const stopTyping = useCallback((roomId) => {
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = null;
    const typingRoomId = localTypingRoomRef.current;
    if (!isTypingRef.current || !typingRoomId || (roomId && roomId !== typingRoomId)) return;

    const socket = socketRef.current;
    if (socket?.connected) socket.emit('chat:typing', { roomId: typingRoomId, isTyping: false });
    isTypingRef.current = false;
    localTypingRoomRef.current = null;
  }, []);

  const handleMessageChange = useCallback((nextMessage) => {
    const value = typeof nextMessage === 'string' ? nextMessage : '';
    setMessageValue(value);

    const socket = socketRef.current;
    const match = matchRef.current;
    if (!value.trim() || !socket?.connected || !match) {
      if (!value.trim()) stopTyping();
      return;
    }

    if (localTypingRoomRef.current && localTypingRoomRef.current !== match.roomId) {
      stopTyping(localTypingRoomRef.current);
    }
    if (!isTypingRef.current) {
      socket.emit('chat:typing', { roomId: match.roomId, isTyping: true });
      isTypingRef.current = true;
      localTypingRoomRef.current = match.roomId;
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => stopTyping(match.roomId), 1_500);
  }, [stopTyping]);

  useEffect(() => {
    let disposed = false;
    let heartbeatTimer;

    async function initialize() {
      try {
        const session = await getGuestSession();
        if (disposed) return;
        guestIdRef.current = session.guestId;
        setGuestSessionReady(true);
        iceServersRef.current = session.iceServers;
        const socket = createChatSocket(session.token);
        socketRef.current = socket;
        const sendHeartbeat = () => {
          if (socket.connected) socket.emit('session:heartbeat');
        };
        socket.on('connect', sendHeartbeat);
        heartbeatTimer = window.setInterval(sendHeartbeat, 20_000);

        socket.on('connect_error', (connectError) => {
          const diagnosticCode = connectError.data?.code;
          if (typeof diagnosticCode === 'string' && diagnosticCode.startsWith('SECURITY_IP_')) {
            console.error('[chat] Required IP capture rejected the guest connection', {
              code: diagnosticCode,
            });
          }
          setError(connectError.message || 'Could not connect to the chat server.');
        });
        socket.on('connect', () => setError(''));
        socket.on('disconnect', () => {
          if (disposed) return;
          setOnlineCount(null);
          clearMedia();
          setConnected(false);
          setSearching(false);
          setError('Disconnected from the chat server. Reconnecting...');
        });
        socket.io.on('reconnect_attempt', () => {
          if (disposed) return;
          setError('Reconnecting to the chat server...');
        });
        socket.on('presence:count', (presence) => {
          if (Number.isInteger(presence?.online)) setOnlineCount(presence.online);
        });
        socket.on('match:waiting', () => {
          setSearching(true);
          setConnected(false);
        });
        socket.on('match:found', handleMatchFound);
        socket.on('match:ended', handleMatchEnded);
        socket.on('media:state', (mediaState) => {
          if (mediaState?.roomId !== matchRef.current?.roomId
            || typeof mediaState?.cameraEnabled !== 'boolean') return;
          setRemoteCameraEnabled(mediaState.cameraEnabled);
        });
        socket.on('chat:message', (incoming) => {
          if (typeof incoming?.text !== 'string') return;
          setChatMessages((current) => ({
            ...current,
            [modeRef.current]: [
              ...current[modeRef.current],
              {
                id: incoming.id || createMessageId(),
                text: incoming.text,
                author: 'Stranger',
              },
            ],
          }));
        });
        socket.on('chat:typing', (typing) => {
          if (typing?.roomId !== matchRef.current?.roomId
            || typeof typing?.isTyping !== 'boolean') return;
          clearTimeout(strangerTypingTimeoutRef.current);
          strangerTypingTimeoutRef.current = null;
          setStrangerTyping(typing.isTyping);
          if (typing.isTyping) {
            const roomId = typing.roomId;
            strangerTypingTimeoutRef.current = setTimeout(() => {
              if (matchRef.current?.roomId === roomId) setStrangerTyping(false);
            }, 3_000);
          }
        });
        socket.on('server:error', (serverError) => {
          setError(serverError?.message || 'The chat request could not be completed.');
          if (serverError?.code === 'NOT_MATCHED') {
            clearMedia();
            setConnected(false);
            setSearching(false);
          }
        });
        socket.on('webrtc:offer', handleOffer);
        socket.on('webrtc:answer', handleAnswer);
        socket.on('webrtc:ice-candidate', handleIceCandidate);
      } catch (initializationError) {
        if (!disposed) {
          setError(initializationError.message || 'Could not initialize the chat session.');
        }
      }
    }

    function ensurePeerConnection() {
      if (peerConnectionRef.current) return peerConnectionRef.current;
      const localStream = localStreamRef.current;
      if (!localStream
        || !localStream.getVideoTracks().some((track) => track.readyState === 'live')
        || !localStream.getAudioTracks().some((track) => track.readyState === 'live')) {
        throw new Error('Camera and microphone must be ready before starting a video call.');
      }

      const peerConnection = new RTCPeerConnection({
        iceServers: iceServersRef.current,
      });
      peerConnectionRef.current = peerConnection;

      peerConnection.onicecandidate = (event) => {
        const socket = socketRef.current;
        if (event.candidate && socket?.connected && matchRef.current) {
          socket.emit('webrtc:ice-candidate', {
            roomId: matchRef.current.roomId,
            signal: event.candidate.toJSON(),
          });
        }
      };
      peerConnection.ontrack = (event) => {
        if (event.streams[0]) setRemoteStream(event.streams[0]);
      };
      localStream.getTracks().forEach((track) => peerConnection.addTrack(track, localStream));
      return peerConnection;
    }

    async function flushPendingCandidates(peerConnection) {
      const candidates = pendingCandidatesRef.current;
      pendingCandidatesRef.current = [];
      for (const candidate of candidates) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      }
    }

    async function handleMatchFound(match) {
      if (!match?.roomId || !match?.peerId) return;
      resetTyping();
      matchRef.current = match;
      pendingCandidatesRef.current = [];
      setSearching(false);
      setConnected(true);
      setHasConnectedBefore(true);
      setRemoteCameraEnabled(modeRef.current === 'video' ? true : null);
      setError('');
      setChatMessages((current) => ({
        ...current,
        [modeRef.current]: [],
      }));

      if (modeRef.current !== 'video') return;

      try {
        socketRef.current?.emit('media:state', {
          roomId: match.roomId,
          cameraEnabled: Boolean(
            localStreamRef.current?.getVideoTracks().some(
              (track) => track.readyState === 'live' && track.enabled,
            ),
          ),
        });
        const peerConnection = await ensurePeerConnection();
        if (matchRef.current?.roomId !== match.roomId) return;
        if (guestIdRef.current.localeCompare(match.peerId) < 0) {
          const offer = await peerConnection.createOffer();
          await peerConnection.setLocalDescription(offer);
          socketRef.current.emit('webrtc:offer', {
            roomId: match.roomId,
            signal: peerConnection.localDescription.toJSON(),
          });
        }
      } catch {
        setError('Could not establish the video connection. Text chat is still available.');
      }
    }

    function clearMedia() {
      peerConnectionRef.current?.close();
      peerConnectionRef.current = null;
      matchRef.current = null;
      pendingCandidatesRef.current = [];
      resetTyping();
      setRemoteStream(null);
      setRemoteCameraEnabled(null);
    }

    function handleMatchEnded() {
      clearMedia();
      setConnected(false);
      setSearching(false);
      setMessageValue('');
    }

    async function handleOffer(payload) {
      if (!payload?.signal || payload.roomId !== matchRef.current?.roomId) return;
      try {
        const peerConnection = ensurePeerConnection();
        if (payload.roomId !== matchRef.current?.roomId) return;
        await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.signal));
        await flushPendingCandidates(peerConnection);
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socketRef.current.emit('webrtc:answer', {
          roomId: payload.roomId,
          signal: peerConnection.localDescription.toJSON(),
        });
      } catch {
        setError('Could not accept the video connection. Text chat is still available.');
      }
    }

    async function handleAnswer(payload) {
      if (!payload?.signal || payload.roomId !== matchRef.current?.roomId) return;
      try {
        const peerConnection = peerConnectionRef.current;
        if (!peerConnection) return;
        await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.signal));
        await flushPendingCandidates(peerConnection);
      } catch {
        setError('Could not complete the video connection. Text chat is still available.');
      }
    }

    async function handleIceCandidate(payload) {
      if (!payload?.signal || payload.roomId !== matchRef.current?.roomId) return;
      try {
        const peerConnection = ensurePeerConnection();
        if (payload.roomId !== matchRef.current?.roomId) return;
        if (peerConnection.remoteDescription) {
          await peerConnection.addIceCandidate(new RTCIceCandidate(payload.signal));
        } else {
          pendingCandidatesRef.current.push(payload.signal);
        }
      } catch {
        setError('A video connection signal could not be processed.');
      }
    }

    initialize();
    return () => {
      disposed = true;
      window.clearInterval(heartbeatTimer);
      socketRef.current?.disconnect();
      socketRef.current = null;
      clearMedia();
    };
  }, []);

  const disconnect = useCallback(() => {
    const socket = socketRef.current;
    if (socket?.connected) socket.emit('match:cancel');
    else {
      setConnected(false);
      setSearching(false);
    }
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    matchRef.current = null;
    setRemoteStream(null);
    setRemoteCameraEnabled(null);
    resetTyping();
    setMessageValue('');
  }, []);

  const setPreparedLocalStream = useCallback((stream) => {
    if (localStreamRef.current === stream) return;
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    localStreamRef.current = stream;
    setLocalStream(stream);
    setRemoteStream(null);
    setRemoteCameraEnabled(null);
  }, []);

  const sendCameraState = useCallback((cameraEnabled) => {
    const socket = socketRef.current;
    const match = matchRef.current;
    if (typeof cameraEnabled !== 'boolean' || !socket?.connected || !match) return;
    socket.emit('media:state', {
      roomId: match.roomId,
      cameraEnabled,
    });
  }, []);

  const startNextConnection = useCallback(() => {
    const socket = socketRef.current;
    const localStream = localStreamRef.current;
    if (modeRef.current === 'video'
      && (!localStream?.getVideoTracks().some((track) => track.readyState === 'live')
        || !localStream.getAudioTracks().some((track) => track.readyState === 'live'))) {
      setError('Camera and microphone permissions must be ready before starting a video call.');
      return;
    }
    if (!socket?.connected) {
      setError('Connecting to the chat server. Please try again shortly.');
      return;
    }
    setError('');
    stopTyping(matchRef.current?.roomId);
    setMessageValue('');
    if (connected || searching) {
      socket.emit('match:next');
    } else {
      socket.emit('match:start', { type: modeRef.current });
    }
  }, [connected, searching]);

  const sendMessage = useCallback(() => {
    const text = message.trim();
    const socket = socketRef.current;
    if (!text || !connected || !socket?.connected) return false;

    socket.emit('chat:send', { text });
    setChatMessages((current) => ({
      ...current,
      [modeRef.current]: [
        ...current[modeRef.current],
        { id: createMessageId(), text, author: 'You' },
      ],
    }));
    stopTyping(matchRef.current?.roomId);
    setMessageValue('');
    return true;
  }, [connected, message, stopTyping]);

  return {
    mode,
    setMode,
    connected,
    searching,
    hasConnectedBefore,
    disconnect,
    startNextConnection,
    messages: chatMessages[mode],
    sendMessage,
    message,
    setMessage: handleMessageChange,
    strangerTyping,
    setPreparedLocalStream,
    localStream,
    remoteStream,
    remoteCameraEnabled,
    sendCameraState,
    onlineCount,
    guestSessionReady,
    error,
  };
}
