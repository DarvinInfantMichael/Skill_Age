import { useState, useCallback } from "react";

/**
 * Custom hook for handling API calls with loading and error states
 * @param {Function} apiCall - The async API function to call
 * @returns {Object} { data, loading, error, execute }
 */
export const useApi = (apiCall) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiCall(...args);
        setData(result);
        return result;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiCall],
  );

  return { data, loading, error, execute };
};

export default useApi;
