import jsQR from 'jsqr';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

const SCAN_EVERY_MS = 200;
/** The same ticket stays in view for a while, so it is read once and then ignored for this long. */
const REPEAT_AFTER_MS = 5_000;
const SCAN_WIDTH = 480;

/** Reads QR codes from the back camera while it is switched on. */
export const useQrCamera = (active: boolean, onCode: (code: string) => void) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const handleCode = useEffectEvent(onCode);

  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    let stopped = false;
    let last = { code: '', at: 0 };

    const scan = () => {
      if (!video?.videoWidth || !context) return;
      canvas.width = SCAN_WIDTH;
      canvas.height = Math.round((video.videoHeight / video.videoWidth) * SCAN_WIDTH);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(frame.data, frame.width, frame.height)?.data;
      if (!code || (code === last.code && Date.now() - last.at < REPEAT_AFTER_MS)) return;
      last = { code, at: Date.now() };
      handleCode(code);
    };

    const start = async () => {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (stopped || !video) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        video.srcObject = opened;
        await video.play();
        setError(null);
        timer = setInterval(scan, SCAN_EVERY_MS);
      } catch {
        if (!stopped)
          setError('The camera did not open. Allow it in your browser, or type the code instead.');
      }
    };
    void start();

    return () => {
      stopped = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [active]);

  return { videoRef, error };
};
