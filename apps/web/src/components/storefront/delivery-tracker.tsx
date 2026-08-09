'use client';

import React, { useState, useEffect } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { cn } from '@/lib/utils';
import {
  MapPin,
  Navigation,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Car,
  Package,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

import { KeyRound, ShieldCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';

interface DeliveryTrackerProps {
  orderId?: string;
  orderStatus: string;
  branchName?: string;
  estimatedMinutes?: number;
  /** Delivery address from the order */
  deliveryAddress?: string;
}

const DELIVERY_STAGES = [
  {
    status: 'CONFIRMED',
    label: 'Order Confirmed',
    icon: CheckCircle2,
    color: 'text-amber-500 bg-amber-50',
  },
  { status: 'PREPARING', label: 'Preparing', icon: Package, color: 'text-blue-500 bg-blue-50' },
  {
    status: 'READY',
    label: 'Ready for Pickup',
    icon: Package,
    color: 'text-violet-500 bg-violet-50',
  },
  {
    status: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    icon: Car,
    color: 'text-emerald-500 bg-emerald-50',
  },
  {
    status: 'DELIVERED',
    label: 'Delivered',
    icon: CheckCircle2,
    color: 'text-emerald-600 bg-emerald-50',
  },
];

const STATUS_STAGE_MAP: Record<string, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5,
};

/** Mock driver GPS positions that animate as if moving toward customer */
function useMockDriverPosition(isActive: boolean) {
  const [driverLat, setDriverLat] = useState(40.7589);
  const [driverLng, setDriverLng] = useState(-73.9851);

  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      setDriverLat((lat) => lat + (Math.random() - 0.4) * 0.001);
      setDriverLng((lng) => lng + (Math.random() - 0.4) * 0.001);
    }, 3000);
    return () => clearInterval(timer);
  }, [isActive]);

  return { driverLat, driverLng };
}

export function DeliveryTracker({
  orderId,
  orderStatus,
  branchName = 'Kitchen',
  estimatedMinutes = 25,
  deliveryAddress,
}: DeliveryTrackerProps) {
  const { position, error, loading, supported, requestLocation } = useGeolocation();
  const [locationRequested, setLocationRequested] = useState(false);

  const tenantId = 'demo-gourmet';

  // Fetch Delivery OTP for active delivery
  const { data: otpData } = useQuery({
    queryKey: ['delivery-otp', tenantId, orderId],
    queryFn: async () => api.get<any>(`/delivery/${orderId}/otp`, { 'x-tenant-id': tenantId }),
    enabled: !!orderId && orderStatus === 'OUT_FOR_DELIVERY',
  });

  const otpInfo: any = unwrapApiResponse(otpData) || otpData;
  const deliveryOtp = otpInfo?.otp;

  const currentStage = STATUS_STAGE_MAP[orderStatus] ?? 0;
  const isDelivery = orderStatus === 'OUT_FOR_DELIVERY';
  const isDelivered = orderStatus === 'DELIVERED';

  const { driverLat, driverLng } = useMockDriverPosition(isDelivery);

  const handleRequestLocation = () => {
    setLocationRequested(true);
    requestLocation();
  };

  const distanceFromDriver =
    position && isDelivery
      ? (Math.abs(position.latitude - driverLat) + Math.abs(position.longitude - driverLng)) * 100
      : null;

  return (
    <div className="space-y-5">
      {/* Status Pipeline */}
      <div className="flex items-center gap-0 overflow-x-auto pb-2">
        {DELIVERY_STAGES.map((stage, idx) => {
          const isCompleted = currentStage > idx;
          const isCurrent = currentStage === idx + 1;
          const StageIcon = stage.icon;
          return (
            <React.Fragment key={stage.status}>
              <div className="flex flex-col items-center min-w-[60px]">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-all',
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-600 ring-2 ring-emerald-300'
                      : isCurrent
                        ? `${stage.color} ring-2 ring-current/30`
                        : 'bg-slate-100 text-slate-400',
                  )}
                >
                  <StageIcon className="h-5 w-5" />
                </div>
                <p
                  className={cn(
                    'text-[9px] font-bold mt-1.5 text-center leading-tight',
                    isCurrent ? 'text-slate-900' : 'text-slate-400',
                  )}
                >
                  {stage.label}
                </p>
              </div>
              {idx < DELIVERY_STAGES.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-1 min-w-[16px] transition-all',
                    currentStage > idx + 1 ? 'bg-emerald-400' : 'bg-slate-200',
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Delivery Verification OTP Box */}
      {isDelivery && (
        <div className="bg-emerald-950 text-white rounded-2xl p-4 shadow-xl border border-emerald-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                Delivery Verification OTP
              </p>
              <p className="text-xs text-slate-300">
                Provide this 6-digit code to your driver upon arrival
              </p>
            </div>
          </div>
          <div className="bg-emerald-400 text-emerald-950 px-4 py-2 rounded-xl font-mono text-xl font-black tracking-widest shadow-inner">
            {deliveryOtp ? (
              deliveryOtp
            ) : (
              'OTP will appear when your delivery is dispatched'
            )}
          </div>
        </div>
      )}

      {/* Estimated time */}
      {!isDelivered && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <Clock className="h-5 w-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-xs font-bold text-slate-900">Estimated delivery time</p>
            <p className="text-xs text-slate-600 mt-0.5">
              ~{estimatedMinutes} minutes · From {branchName}
            </p>
          </div>
        </div>
      )}

      {/* Live Location Section */}
      {!isDelivered && (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-bold text-slate-700">Live Delivery Location</span>
            </div>
            {isDelivery && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Live
              </span>
            )}
          </div>

          <div className="p-4">
            {!locationRequested ? (
              <div className="text-center py-4">
                <MapPin className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-500 mb-3">
                  Share your location to see real-time delivery tracking
                </p>
                {supported ? (
                  <Button
                    size="sm"
                    onClick={handleRequestLocation}
                    className="h-8 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl border-0 text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5 mr-1.5" />
                    Enable Live Tracking
                  </Button>
                ) : (
                  <p className="text-xs text-rose-500">Geolocation not supported in this browser</p>
                )}
              </div>
            ) : loading ? (
              <div className="text-center py-4">
                <Loader2 className="h-6 w-6 text-amber-500 animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-500">Getting your location…</p>
              </div>
            ) : error ? (
              <div className="flex items-start gap-2 text-rose-600">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <p className="text-xs">{error}</p>
              </div>
            ) : position ? (
              <div className="space-y-3">
                {/* Mock map with delivery animation */}
                <div className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 opacity-20">
                    <svg viewBox="0 0 400 160" className="w-full h-full">
                      <line
                        x1="0"
                        y1="80"
                        x2="400"
                        y2="80"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                        strokeDasharray="8,4"
                      />
                      <line
                        x1="200"
                        y1="0"
                        x2="200"
                        y2="160"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                        strokeDasharray="8,4"
                      />
                      <circle cx="50" cy="50" r="20" fill="#f1f5f9" />
                      <circle cx="350" cy="50" r="20" fill="#f1f5f9" />
                      <circle cx="50" cy="130" r="20" fill="#f1f5f9" />
                      <circle cx="350" cy="130" r="20" fill="#f1f5f9" />
                    </svg>
                  </div>
                  <div className="relative z-10 flex flex-col items-center">
                    {isDelivery ? (
                      <>
                        <div className="relative">
                          <Car className="h-8 w-8 text-emerald-600 animate-bounce" />
                          <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                        </div>
                        <p className="text-xs font-bold text-slate-700 mt-2">
                          Driver is on the way!
                        </p>
                        {distanceFromDriver && (
                          <p className="text-[10px] text-slate-500">
                            ~{distanceFromDriver.toFixed(1)} km away
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <Package className="h-8 w-8 text-amber-500" />
                        <p className="text-xs font-bold text-slate-700 mt-2">
                          Preparing your order
                        </p>
                        <p className="text-[10px] text-slate-500">Driver will be assigned soon</p>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-slate-900">Your location: </span>
                    {position.latitude.toFixed(4)}°N, {position.longitude.toFixed(4)}°W
                  </div>
                </div>
                {deliveryAddress && (
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                    <span>{deliveryAddress}</span>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Delivered state */}
      {isDelivered && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <CheckCircle2 className="h-8 w-8 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-emerald-800">Your order has been delivered!</p>
            <p className="text-xs text-emerald-600 mt-0.5">
              Thank you for your order. We hope you enjoy your meal!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
