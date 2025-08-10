import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { CameraFeed } from './components/CameraFeed';
import { ControlPanel } from './components/ControlPanel';
import { CaptionDisplay } from './components/CaptionDisplay';
import { gestureService } from './services/gestureService';
import { Gesture } from './types';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { StatusIndicator } from './components/StatusIndicator';

const App: React.FC = () => {
  const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isTtsMuted, setIsTtsMuted] = useState<boolean>(false);
  const [lastRecognizedGesture, setLastRecognizedGesture] = useState<Gesture | null>(null);
  const [lastSpokenGesture, setLastSpokenGesture] = useState<Gesture | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [confidence, setConfidence] = useState<number>(0);
  const [detectedHand, setDetectedHand] = useState<string | null>(null);

  const { speak, isSpeaking } = useTextToSpeech();
  const recognitionTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const initializeHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12/wasm"
        );
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/latest/hand_landmarker.onnx`,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });
        setHandLandmarker(landmarker);
      } catch (error) {
        console.error("Failed to initialize Hand Landmarker:", error);
        alert("Failed to load AI model. Please check your network connection or browser compatibility and refresh the page.");
      } finally {
        setIsInitializing(false);
      }
    };
    initializeHandLandmarker();
  }, []);
  
  const handleGestureRecognition = useCallback((gesture: Gesture, hand: string, conf: number) => {
    setLastRecognizedGesture(gesture);
    setConfidence(conf);
    setDetectedHand(hand);

    if (gesture === Gesture.Closed_Fist) {
        setIsTtsMuted(prev => !prev);
        // Prevent speaking "Muted" or "Unmuted"
        setLastSpokenGesture(gesture); 
    }
  }, []);

  const clearRecognition = useCallback(() => {
     setLastRecognizedGesture(null);
     setConfidence(0);
     setDetectedHand(null);
  }, []);

  const onLandmarksDetected = useCallback((landmarks: any) => {
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
    }

    if (landmarks.length > 0) {
      const { gesture, hand, confidence } = gestureService.recognizeGesture(landmarks);
      if (gesture) {
        handleGestureRecognition(gesture, hand, confidence);
      } else {
         clearRecognition();
      }
    } else {
        clearRecognition();
    }
    
    recognitionTimeoutRef.current = window.setTimeout(clearRecognition, 1500);

  }, [handleGestureRecognition, clearRecognition]);

  useEffect(() => {
    if (lastRecognizedGesture && lastRecognizedGesture !== lastSpokenGesture && !isTtsMuted) {
      if (lastRecognizedGesture !== Gesture.Closed_Fist) { // Don't speak the mute gesture
        speak(lastRecognizedGesture.replace(/_/g, ' '));
        setLastSpokenGesture(lastRecognizedGesture);
      }
    }
  }, [lastRecognizedGesture, lastSpokenGesture, isTtsMuted, speak]);


  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-900 p-4 gap-4 font-sans">
      <div className="flex-grow flex flex-col gap-4 md:w-3/5">
        <header>
          <h1 className="text-3xl font-bold text-cyan-400">Sign Language to Voice Relay</h1>
          <p className="text-gray-400">Translate American Sign Language gestures into speech in real-time.</p>
        </header>
        <div className="relative aspect-video w-full bg-gray-800 rounded-lg shadow-2xl overflow-hidden border-2 border-gray-700">
          <CameraFeed
            isCameraActive={isCameraActive}
            handLandmarker={handLandmarker}
            onLandmarksDetected={onLandmarksDetected}
          />
           <div className="absolute top-2 right-2">
            <StatusIndicator isInitializing={isInitializing} isCameraActive={isCameraActive} isTtsMuted={isTtsMuted} isSpeaking={isSpeaking}/>
          </div>
        </div>
        <CaptionDisplay 
            gesture={lastRecognizedGesture} 
            confidence={confidence}
            hand={detectedHand}
        />
      </div>

      <div className="w-full md:w-2/5 md:max-w-md flex flex-col gap-4">
         <ControlPanel
          isCameraActive={isCameraActive}
          isInitializing={isInitializing}
          onToggleCamera={() => setIsCameraActive(!isCameraActive)}
        />
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 flex-grow">
          <h2 className="text-xl font-semibold text-cyan-400 mb-4">How to Use</h2>
          <ol className="list-decimal list-inside space-y-3 text-gray-300">
            <li>Click <strong>Start Camera</strong> to begin. You may need to grant camera permissions.</li>
            <li>Position your hand clearly in the frame. The system works best with a plain background.</li>
            <li>Perform one of the supported signs. The detected gesture will appear below the video.</li>
            <li>The app will speak the translated phrase out loud.</li>
            <li>To mute or unmute the voice, make a <strong>Closed Fist</strong> gesture.</li>
          </ol>
           <h3 className="text-lg font-semibold text-cyan-400 mt-6 mb-3">Supported Gestures</h3>
            <div className="grid grid-cols-2 gap-2 text-center">
                {Object.values(Gesture).map(g => (
                    <span key={g as string} className="bg-gray-700 py-2 px-3 rounded-md text-sm">{(g as string).replace(/_/g, ' ')}</span>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;