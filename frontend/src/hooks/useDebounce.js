/**
 * @file useDebounce.js
 * @description Custom hook to delay updating a value until a set delay has elapsed.
 * @date 27 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Extremely useful for search boxes to avoid spamming the backend API on every keystroke, 
 *   greatly optimizing application network traffic and query efficiency.
 */

import { useState, useEffect } from 'react';

export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
