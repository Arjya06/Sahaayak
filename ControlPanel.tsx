
import React from 'react';

interface ControlPanelProps {
  isCameraActive: boolean;
  isInitializing: boolean;
  onToggleCamera: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ isCameraActive, isInitializing, onToggleCamera }) => {
  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-700">
      <h2 className="text-xl font-semibold text-cyan-400 mb-4">Controls</h2>
      <button
        onClick={onToggleCamera}
        disabled={isInitializing}
        className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all duration-300 ease-in-out
          ${isInitializing ? 'bg-gray-600 text-gray-400 cursor-wait' : ''}
          ${!isInitializing && isCameraActive ? 'bg-red-600 hover:bg-red-700 text-white' : ''}
          ${!isInitializing && !isCameraActive ? 'bg-green-600 hover:bg-green-700 text-white' : ''}
          focus:outline-none focus:ring-4 focus:ring-cyan-500`}
      >
        {isInitializing ? 'Initializing AI...' : (isCameraActive ? 'Stop Camera' : 'Start Camera')}
      </button>
    </div>
  );
};
