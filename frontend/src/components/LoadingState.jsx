/**
 * @file LoadingState.jsx
 * @description Loading Spinner component featuring a smooth glassmorphic container and pulsing loader.
 * @date 25 July 2025
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState = ({ message = 'Loading inventory data...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 w-full min-h-[300px] glass-panel rounded-2xl animate-pulse">
      <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
      <p className="text-slate-400 text-sm font-medium tracking-wide">{message}</p>
    </div>
  );
};

export default LoadingState;
