import { useQuery } from '@tanstack/react-query';

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: ['orders', orderId],
    queryFn: async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
      const res = await fetch(`${apiUrl}/orders/${orderId}`);
      if (!res.ok) {
        throw new Error('Failed to fetch order');
      }
      return res.json();
    },
    enabled: Boolean(orderId),
  });
}
