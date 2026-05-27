/**
 * @file index.js
 * @description Redux store configuration combining all application slices.
 * @date 24 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - A single consolidated store makes state access predictable.
 * - Standard Redux Toolkit setup auto-configures DevTools and thunk middlewares.
 */

import { configureStore } from '@reduxjs/toolkit';
import categoryReducer from './slices/categorySlice';
import itemReducer from './slices/itemSlice';
import supplierReducer from './slices/supplierSlice';
import uiReducer from './slices/uiSlice';

const store = configureStore({
  reducer: {
    categories: categoryReducer,
    items: itemReducer,
    suppliers: supplierReducer,
    ui: uiReducer,
  },
});

export default store;
