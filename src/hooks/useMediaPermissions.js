import { useCallback, useEffect, useRef, useState } from 'react';

function stopStream(stream) {
  stream?.getTracks().forEach((track) => {
    track.onended = null;
    track.stop();
  });
}

function getPermissionErrorMessage(error) {
  const name = error?.name;

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return 'Camera and microphone access was denied. Allow both in your browser settings, then retry.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'A camera or microphone was not found. Connect both devices and retry.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'The camera or microphone is unavailable or in use by another application. Close other apps using them, then retry.';
  }
  return 'Could not initialize the camera and microphone. Check your devices and browser permissions, then retry.';
}

export function useMediaPermissions() {
  const [stream, setStream] = useState(null);
  const [cameraGranted, setCameraGranted] = useState(false);
  const [microphoneGranted, setMicrophoneGranted] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [microphoneOn, setMicrophoneOn] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');
  const streamRef = useRef(null);
  const requestIdRef = useRef(0);

  const requestPermissions = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    stopStream(streamRef.current);
    streamRef.current = null;
    setStream(null);
    setCameraGranted(false);
    setMicrophoneGranted(false);
    setCameraOn(false);
    setMicrophoneOn(false);
    setError('');
    setIsChecking(true);

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera and microphone access requires HTTPS or localhost and a supported browser.');
      setIsChecking(false);
      return;
    }

    let mediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    } catch (requestError) {
      if (requestId === requestIdRef.current) {
        setError(getPermissionErrorMessage(requestError));
        setIsChecking(false);
      }
      return null;
    }

    if (requestId !== requestIdRef.current) {
      stopStream(mediaStream);
      return null;
    }

    const videoTrack = mediaStream.getVideoTracks()[0];
    const audioTrack = mediaStream.getAudioTracks()[0];
    const hasCamera = Boolean(videoTrack && videoTrack.readyState === 'live');
    const hasMicrophone = Boolean(audioTrack && audioTrack.readyState === 'live');

    setCameraGranted(hasCamera);
    setMicrophoneGranted(hasMicrophone);

    if (!hasCamera || !hasMicrophone) {
      stopStream(mediaStream);
      setError('A live camera and microphone are both required. Check your devices and retry.');
      setIsChecking(false);
      return null;
    }

    videoTrack.enabled = true;
    audioTrack.enabled = true;
    videoTrack.onended = () => {
      setCameraGranted(false);
      setCameraOn(false);
      setError('Camera disconnected. Reconnect it and retry permissions.');
    };
    audioTrack.onended = () => {
      setMicrophoneGranted(false);
      setMicrophoneOn(false);
      setError('Microphone disconnected. Reconnect it and retry permissions.');
    };
    streamRef.current = mediaStream;
    setStream(mediaStream);
    setCameraOn(videoTrack.enabled);
    setMicrophoneOn(audioTrack.enabled);
    setIsChecking(false);
    return mediaStream;
  }, []);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, []);

  const toggleCamera = useCallback(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || track.readyState !== 'live') return;
    track.enabled = !track.enabled;
    setCameraOn(track.enabled);
  }, []);

  const toggleMicrophone = useCallback(() => {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track || track.readyState !== 'live') return;
    track.enabled = !track.enabled;
    setMicrophoneOn(track.enabled);
  }, []);

  const ready = Boolean(
    stream
    && stream.getVideoTracks().some((track) => track.readyState === 'live')
    && stream.getAudioTracks().some((track) => track.readyState === 'live'),
  );
  const canStart = ready && cameraOn && microphoneOn;

  return {
    stream,
    ready,
    canStart,
    cameraGranted,
    microphoneGranted,
    cameraOn,
    microphoneOn,
    isChecking,
    error,
    retry: requestPermissions,
    toggleCamera,
    toggleMicrophone,
  };
}
