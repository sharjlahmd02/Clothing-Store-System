import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export const useApi = () => {
  const queryClient = useQueryClient();

  // Generic GET request
  const get = (key, url, options = {}) => {
    return useQuery({
      queryKey: Array.isArray(key) ? key : [key],
      queryFn: async () => {
        const response = await api.get(url);
        return response.data;
      },
      ...options,
    });
  };

  // Generic POST request
  const post = (mutationFn, invalidateKeys = []) => {
    return useMutation({
      mutationFn,
      onSuccess: () => {
        invalidateKeys.forEach(key => queryClient.invalidateQueries({ queryKey: key }));
      },
    });
  };

  // Generic PUT request
  const put = (mutationFn, invalidateKeys = []) => {
    return useMutation({
      mutationFn,
      onSuccess: () => {
        invalidateKeys.forEach(key => queryClient.invalidateQueries({ queryKey: key }));
      },
    });
  };

  // Generic DELETE request
  const remove = (mutationFn, invalidateKeys = []) => {
    return useMutation({
      mutationFn,
      onSuccess: () => {
        invalidateKeys.forEach(key => queryClient.invalidateQueries({ queryKey: key }));
      },
    });
  };

  return { get, post, put, remove };
};