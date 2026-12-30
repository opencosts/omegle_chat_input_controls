import { useCallback, useEffect, useRef, useState } from 'react';

function stopStream(stream) {
  stream?.getTracks().forEach((track) => {
    track.onended = null;
    track.stop();
  });
}

function getDeviceErrorMessage(device, error) {
  const name = error?.name;
  const label = device === 'camera' ? 'Camera' : 'Microphone';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return `${label} access was denied. Enable ${device} access in your browser settings, then retry.`;
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return `No ${device} was found. Connect a ${device} and retry.`;
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return `${label} is unavailable or being used by another application. Close other apps using it, then retry.`;
  }
  return `Could not initialize ${device}. Check your device and browser permissions, then retry.`;
}

export function useMediaPermissions(enabled = true) {
  const [stream, setStream] = useState(null);
  const [cameraGranted, setCameraGranted] = useState(false);
  const [microphoneGranted, setMicrophoneGranted] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [microphoneOn, setMicrophoneOn] = useState(false);
  const [isChecking, setIsChecking] = useState(enabled);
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

    let videoStream;
    let audioStream;
    let videoError;
    let audioError;

    try {
      videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
    } catch (requestError) {
      videoError = requestError;
    }

    if (requestId !== requestIdRef.current) {
      stopStream(videoStream);
      return;
    }

    try {
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (requestError) {
      audioError = requestError;
    }

    if (requestId !== requestIdRef.current) {
      stopStream(videoStream);
      stopStream(audioStream);
      return;
    }

    const videoTrack = videoStream?.getVideoTracks()[0];
    const audioTrack = audioStream?.getAudioTracks()[0];
    const hasCamera = Boolean(videoTrack && videoTrack.readyState === 'live');
    const hasMicrophone = Boolean(audioTrack && audioTrack.readyState === 'live');

    setCameraGranted(hasCamera);
    setMicrophoneGranted(hasMicrophone);

    if (!hasCamera || !hasMicrophone) {
      stopStream(videoStream);
      stopStream(audioStream);
      const errors = [];
      if (!hasCamera) errors.push(getDeviceErrorMessage('camera', videoError));
      if (!hasMicrophone) errors.push(getDeviceErrorMessage('microphone', audioError));
      setError(errors.join(' '));
      setIsChecking(false);
      return;
    }

    videoTrack.enabled = true;
    audioTrack.enabled = true;
    const mediaStream = new MediaStream([videoTrack, audioTrack]);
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
  }, []);

  useEffect(() => {
    const requestTimer = enabled ? window.setTimeout(requestPermissions, 0) : null;
    return () => {
      if (requestTimer !== null) window.clearTimeout(requestTimer);
      requestIdRef.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [enabled, requestPermissions]);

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
