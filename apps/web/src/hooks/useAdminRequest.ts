'use client';

import { useMemo } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { getAdminTenantId } from '@/lib/admin';

/**
 * Resolves the active tenant and authenticated request headers for admin pages.
 */
export function useAdminRequest() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const tenantId = useMemo(() => getAdminTenantId(user?.tenantId), [user?.tenantId]);

  const headers = useMemo(() => {
    return {
      'x-tenant-id': tenantId,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    };
  }, [tenantId, accessToken]);

  return { tenantId, headers, isAuthenticated: Boolean(accessToken) };
}
