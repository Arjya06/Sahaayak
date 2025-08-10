
import React from 'react';
import { Gesture } from '../types';

interface CaptionDisplayProps {
  gesture: Gesture | null;
  confidence: number;
  hand: string | null;
}

export const CaptionDisplay: React.FC<CaptionDisplayProps> = ({ gesture, confidence, hand }) => {
  const displayGesture = gesture === Gesture.Closed_Fist ? "Mute Toggled" : gesture?.replace(/_/g, ' ');

  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-700 min-h-[100px] flex items-center justify-center text-center">
      {gesture ? (
        <div>
          <p className="text-3xl md:text-4xl font-bold text-cyan-300">{displayGesture}</p>
          <p className="text-sm text-gray-400">
            Detected on {hand} Hand with {(confidence * 100).toFixed(1)}% confidence
          </p>
        </div>
      ) : (
        <p className="text-gray-500 text-lg">Show a sign to begin translation</p>
      )}
    </div>
  );
};
