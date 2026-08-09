'use client';

import { useState, useEffect, useCallback } from 'react';

export interface GeoPosition {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
}

export interface GeolocationState {
  position: GeoPosition | null;
  error: string | null;
  loading: boolean;
  supported: boolean;
}

export function useGeolocation(options?: PositionOptions) {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: false,
    supported: typeof navigator !== 'undefined' && !!navigator.geolocation,
  });

  const requestLocation = useCallback(() => {
    if (!state.supported) {
      setState((s) => ({ ...s, error: 'Geolocation is not supported by your browser' }));
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          position: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: pos.timestamp,
          },
          error: null,
          loading: false,
          supported: true,
        });
      },
      (err) => {
        setState((s) => ({
          ...s,
          loading: false,
          error:
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied. Please allow access in browser settings.'
              : err.code === err.POSITION_UNAVAILABLE
                ? 'Location information is unavailable.'
                : err.code === err.TIMEOUT
                  ? 'Location request timed out. Please try again.'
                  : 'An unknown error occurred retrieving location.',
        }));
      },
      {
        enableHighAccuracy: options?.enableHighAccuracy ?? true,
        timeout: options?.timeout ?? 10000,
        maximumAge: options?.maximumAge ?? 30000,
      },
    );
  }, [state.supported, options?.enableHighAccuracy, options?.timeout, options?.maximumAge]);

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = useCallback(
    (lat2: number, lon2: number): number | null => {
      if (!state.position) return null;
      const { latitude: lat1, longitude: lon1 } = state.position;
      const R = 6371; // Earth radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    },
    [state.position],
  );

  return { ...state, requestLocation, calculateDistance };
}
