/**
 * @file EmptyState.jsx
 * @description Graphic indicator shown when collections or filter operations return no results.
 * @date 25 July 2025
 */

import React from 'react';
import { PackageOpen, Plus } from 'lucide-react';

export const EmptyState = ({ 
  title = 'No records found', 
  description = 'Add new stock items, categories, or suppliers to get started.',
  actionLabel,
  onAction 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 w-full min-h-[300px] glass-panel border border-slate-800 rounded-2xl text-center">
      <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
        <PackageOpen className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-300 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm max-w-sm mb-6">{description}</p>
      
      {onAction && actionLabel && (
        <button
          onClick={onAction}
          className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium rounded-lg transition duration-200"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
