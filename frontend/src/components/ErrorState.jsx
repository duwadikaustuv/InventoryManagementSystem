/**
 * @file ErrorState.jsx
 * @description Error State representation component with structured action options to retry.
 * @date 25 July 2025
 */

import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export const ErrorState = ({ 
  message = 'An unexpected error occurred while loading data', 
  onRetry 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 w-full min-h-[300px] glass-panel border border-red-500/20 rounded-2xl text-center">
      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-4 animate-bounce">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">Operation Failed</h3>
      <p className="text-slate-400 text-sm max-w-md mb-6">{message}</p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 active:bg-red-700 text-white text-sm font-medium rounded-lg transition duration-200 shadow-lg shadow-red-600/10"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
