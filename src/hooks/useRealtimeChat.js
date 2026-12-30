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
  const [message, setMessage] = useState('');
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

  const setMode = useCallback((nextMode) => {
    modeRef.current = nextMode;
    setModeState(nextMode);
  }, []);

  useEffect(() => {
    let disposed = false;

    async function initialize() {
      try {
        const session = await getGuestSession();
        if (disposed) return;
        guestIdRef.current = session.guestId;
        setGuestSessionReady(true);
        iceServersRef.current = session.iceServers;
        const socket = createChatSocket(session.token);
        socketRef.current = socket;

        socket.on('connect_error', (connectError) => {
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
        || !localStream.getVideoTracks().some((track) => track.readyState === 'live' && track.enabled)
        || !localStream.getAudioTracks().some((track) => track.readyState === 'live' && track.enabled)) {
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
      setRemoteStream(null);
      setRemoteCameraEnabled(null);
    }

    function handleMatchEnded() {
      clearMedia();
      setConnected(false);
      setSearching(false);
      setMessage('');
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
    setMessage('');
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
      && (!localStream?.getVideoTracks().some((track) => track.readyState === 'live' && track.enabled)
        || !localStream.getAudioTracks().some((track) => track.readyState === 'live' && track.enabled))) {
      setError('Enable both camera and microphone before starting a video call.');
      return;
    }
    if (!socket?.connected) {
      setError('Connecting to the chat server. Please try again shortly.');
      return;
    }
    setError('');
    setMessage('');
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
    setMessage('');
    return true;
  }, [connected, message]);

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
    setMessage,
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
