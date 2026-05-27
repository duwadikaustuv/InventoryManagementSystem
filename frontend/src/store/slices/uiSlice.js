/**
 * @file uiSlice.js
 * @description Redux Toolkit slice managing UI state notifications, alerts, and sidebar configurations.
 * @date 24 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Decouples transient UI indicators (like toaster alerts and responsive menu states) 
 *   from domain data, enabling global accessibility.
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarOpen: false,
  notification: null, // format: { type: 'success' | 'error' | 'info', message: string, id: number }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    showNotification: (state, action) => {
      const { type, message } = action.payload;
      state.notification = {
        type,
        message,
        id: Date.now()
      };
    },
    clearNotification: (state) => {
      state.notification = null;
    }
  }
});

export const { toggleSidebar, setSidebarOpen, showNotification, clearNotification } = uiSlice.actions;
export default uiSlice.reducer;
