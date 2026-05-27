/**
 * @file useApiCall.js
 * @description Custom React hook to wrap and execute async actions (like Redux Thunks) with loading, success, and error tracking.
 * @date 27 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Simplifies UI components by keeping loading/error local variables encapsulated.
 * - Centralizes error toast triggering via the Redux UI notification slice.
 */

import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { showNotification } from '../store/slices/uiSlice';

export const useApiCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  const execute = useCallback(async (asyncThunkAction, successMessage = null) => {
    setLoading(true);
    setError(null);
    try {
      // Unwrap the thunk to handle resolve vs reject cleanly
      const result = await dispatch(asyncThunkAction).unwrap();
      
      if (successMessage) {
        dispatch(showNotification({
          type: 'success',
          message: successMessage
        }));
      }
      return { success: true, data: result };
    } catch (err) {
      const errMsg = err || 'An unexpected error occurred';
      setError(errMsg);
      dispatch(showNotification({
        type: 'error',
        message: errMsg
      }));
      return { success: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  const clearError = useCallback(() => setError(null), []);

  return { execute, loading, error, clearError };
};

export default useApiCall;
