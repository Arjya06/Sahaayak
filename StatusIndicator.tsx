
import React from 'react';

interface StatusIndicatorProps {
  isInitializing: boolean;
  isCameraActive: boolean;
  isTtsMuted: boolean;
  isSpeaking: boolean;
}

const Indicator: React.FC<{ color: string; label: string; pulsate?: boolean }> = ({ color, label, pulsate = false }) => (
  <div className="flex items-center gap-2">
    <span className={`w-3 h-3 rounded-full ${color} ${pulsate ? 'animate-pulse' : ''}`}></span>
    <span className="text-sm">{label}</span>
  </div>
);

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ isInitializing, isCameraActive, isTtsMuted, isSpeaking }) => {
  return (
    <div className="flex flex-col gap-2 bg-black bg-opacity-60 p-3 rounded-lg backdrop-blur-sm">
      {isInitializing && <Indicator color="bg-yellow-500" label="Initializing..." pulsate />}
      {!isInitializing && (
        <>
          <Indicator color={isCameraActive ? 'bg-green-500' : 'bg-red-500'} label="Camera" />
          <Indicator color={isTtsMuted ? 'bg-gray-500' : 'bg-green-500'} label="Voice" />
          {isSpeaking && <Indicator color="bg-cyan-400" label="Speaking" pulsate />}
        </>
      )}
    </div>
  );
};
