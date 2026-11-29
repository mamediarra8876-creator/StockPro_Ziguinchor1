import { useQuery } from '@tanstack/react-query';
import { alertesApi } from '../services/api';

export const useAlerts = () => {
  const { data } = useQuery({
    queryKey: ['alertes-count'],
    queryFn: async () => {
      const res = await alertesApi.getAll();
      return Array.isArray(res.data) ? res.data.filter((a) => a.active).length : 0;
    },
    refetchInterval: 60000,
    retry: false,
  });
  return { alertCount: data ?? 0 };
};
