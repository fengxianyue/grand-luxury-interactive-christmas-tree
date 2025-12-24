
import React, { useEffect, useRef } from 'react';
import { HandData } from '../types';

interface HandTrackerProps {
  onHandData: (data: HandData) => void;
}

declare const Hands: any;
declare const Camera: any;

const HandTracker: React.FC<HandTrackerProps> = ({ onHandData }) => {
  const videoRef = useRef<HTMLVideoElement>(null!);
  const canvasRef = useRef<HTMLCanvasElement>(null!);

  useEffect(() => {
    if (typeof Hands === 'undefined') return;

    const hands = new Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6
    });

    hands.onResults((results: any) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Detect if hand is open
        // Simplified: check distance between thumb tip (4) and pinky tip (20)
        // Or check if fingers are extended (y of tip < y of knuckle)
        const tipIndices = [8, 12, 16, 20];
        const baseIndices = [6, 10, 14, 18];
        let extendedFingers = 0;
        
        for (let i = 0; i < tipIndices.length; i++) {
          if (landmarks[tipIndices[i]].y < landmarks[baseIndices[i]].y) {
            extendedFingers++;
          }
        }

        const wrist = landmarks[0];
        onHandData({
          isOpen: extendedFingers >= 2,
          x: wrist.x,
          y: wrist.y,
          detected: true
        });

        // Draw for debug
        const canvasCtx = canvasRef.current.getContext('2d');
        if (canvasCtx) {
          canvasCtx.save();
          canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);
          canvasCtx.fillStyle = extendedFingers >= 2 ? '#FFD700' : '#8B0000';
          canvasCtx.beginPath();
          canvasCtx.arc(wrist.x * canvasRef.current.width, wrist.y * canvasRef.current.height, 10, 0, Math.PI * 2);
          canvasCtx.fill();
          canvasCtx.restore();
        }
      } else {
        onHandData({ isOpen: false, x: 0.5, y: 0.5, detected: false });
      }
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        await hands.send({ image: videoRef.current });
      },
      width: 640,
      height: 480
    });
    camera.start();

    return () => {
      camera.stop();
      hands.close();
    };
  }, [onHandData]);

  return (
    <div className="relative w-full h-full">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} className="w-full h-full object-cover grayscale opacity-50" width={640} height={480} />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="border-2 border-[#D4AF37]/50 w-32 h-32 rounded-lg" />
      </div>
    </div>
  );
};

export default HandTracker;
