'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';

function StorefrontLandingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrCodeId = searchParams.get('qrCodeId') || '';
  const branchId = searchParams.get('branchId') || '';
  const setBranch = useCartStore((state) => state.setBranch);
  const setQrCode = useCartStore((state) => state.setQrCode);

  useEffect(() => {
    if (branchId) {
      setBranch(branchId);
    }
    if (qrCodeId) {
      setQrCode(qrCodeId);
    }
    router.replace('/menu');
  }, [branchId, qrCodeId, router, setBranch, setQrCode]);

  return null;
}

export default function StorefrontLandingPage() {
  return (
    <Suspense fallback={null}>
      <StorefrontLandingPageContent />
    </Suspense>
  );
}
