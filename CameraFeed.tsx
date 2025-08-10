
import React, { useRef, useEffect, useCallback } from 'react';
import { HandLandmarker, HandLandmarkerResult, DrawingUtils } from '@mediapipe/tasks-vision';

interface CameraFeedProps {
  isCameraActive: boolean;
  handLandmarker: HandLandmarker | null;
  onLandmarksDetected: (landmarks: any) => void;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ isCameraActive, handLandmarker, onLandmarksDetected }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();

  const predictWebcam = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas || !handLandmarker) {
      return;
    }
    
    // Set canvas dimensions to match video to ensure overlay is accurate
    if (video.videoWidth > 0 && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
    }

    const startTimeMs = performance.now();
    const results: HandLandmarkerResult = handLandmarker.detectForVideo(video, startTimeMs);
    
    const canvasCtx = canvas.getContext('2d');
    if (canvasCtx) {
      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      const drawingUtils = new DrawingUtils(canvasCtx);
      
      if (results.landmarks) {
        onLandmarksDetected(results.landmarks);
        for (const landmark of results.landmarks) {
          drawingUtils.drawConnectors(landmark, HandLandmarker.HAND_CONNECTIONS, { color: '#06B6D4', lineWidth: 3 });
          drawingUtils.drawLandmarks(landmark, { color: '#FFFFFF', lineWidth: 1, radius: 4 });
        }
      } else {
        onLandmarksDetected([]);
      }
      canvasCtx.restore();
    }
    
    if (isCameraActive) {
      animationFrameId.current = requestAnimationFrame(predictWebcam);
    }
  }, [handLandmarker, isCameraActive, onLandmarksDetected]);

  useEffect(() => {
    if (isCameraActive && handLandmarker) {
      navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener('loadeddata', predictWebcam);
          }
        })
        .catch((err) => {
          console.error("Error accessing webcam:", err);
          alert("Could not access the camera. Please ensure permissions are granted and try again.");
        });
    } else {
      // Stop the animation frame and turn off the camera
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraActive, handLandmarker, predictWebcam]);
  
  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute w-full h-full object-cover transform -scale-x-100" // Flip for mirror effect
      ></video>
      <canvas
        ref={canvasRef}
        className="absolute w-full h-full object-cover transform -scale-x-100" // Flip canvas to match video
      ></canvas>
      {!isCameraActive && (
         <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <p className="text-xl text-gray-300">Camera is off</p>
         </div>
      )}
    </>
  );
};
