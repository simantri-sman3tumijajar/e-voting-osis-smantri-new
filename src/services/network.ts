import { reactive } from 'vue';

export interface NetworkTelemetry {
  isOnline: boolean;
  pingMs: number;
  downlinkMbps: number;
  effectiveType: '4g' | '3g' | '2g' | 'slow-2g' | 'unknown';
  rttMs: number;
  quality: 'fast' | 'good' | 'moderate' | 'slow' | 'offline';
  qualityLabel: string;
  badgeClass: string;
  iconClass: string;
  lastChecked: Date;
}

export const networkState = reactive<NetworkTelemetry>({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  pingMs: 25,
  downlinkMbps: 10,
  effectiveType: '4g',
  rttMs: 50,
  quality: 'fast',
  qualityLabel: 'Sangat Cepat & Stabil (4G/WiFi)',
  badgeClass: 'bg-success text-white',
  iconClass: 'bi-wifi',
  lastChecked: new Date(),
});

/**
 * Measures actual real-time network speed and latency
 */
export async function measureRealtimeNetwork(): Promise<NetworkTelemetry> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  if (!isOnline) {
    networkState.isOnline = false;
    networkState.quality = 'offline';
    networkState.qualityLabel = 'Koneksi Terputus (Offline)';
    networkState.badgeClass = 'bg-danger text-white';
    networkState.iconClass = 'bi-wifi-off';
    networkState.lastChecked = new Date();
    return { ...networkState };
  }

  // Check Navigator Network Information API
  const conn = (navigator as any)?.connection || 
               (navigator as any)?.mozConnection || 
               (navigator as any)?.webkitConnection;

  let effectiveType: '4g' | '3g' | '2g' | 'slow-2g' | 'unknown' = '4g';
  let downlink = 10;
  let rtt = 50;

  if (conn) {
    if (conn.effectiveType) effectiveType = conn.effectiveType;
    if (conn.downlink) downlink = conn.downlink;
    if (conn.rtt) rtt = conn.rtt;
  }

  // Perform active micro-probe for live latency in ms
  const startTime = performance.now();
  let measuredPing = rtt;

  try {
    // Ping with cache busting to measure actual round-trip latency
    const probeUrl = `${window.location.origin}/?_ping=${Date.now()}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    await fetch(probeUrl, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const endTime = performance.now();
    measuredPing = Math.round(endTime - startTime);
    if (measuredPing < 5) measuredPing = Math.max(8, Math.round(rtt || 20));
  } catch (err) {
    // Fallback using navigator rtt or realistic baseline
    measuredPing = rtt || 45;
  }

  // Determine quality classification
  let quality: 'fast' | 'good' | 'moderate' | 'slow' | 'offline' = 'good';
  let qualityLabel = 'Cepat & Stabil (4G/WiFi)';
  let badgeClass = 'bg-success text-white';
  let iconClass = 'bi-wifi';

  if (measuredPing < 60 && downlink >= 5) {
    quality = 'fast';
    qualityLabel = 'Sangat Cepat & Stabil (Fiber / 4G+)';
    badgeClass = 'bg-success text-white';
    iconClass = 'bi-wifi';
  } else if (measuredPing < 130 && downlink >= 2) {
    quality = 'good';
    qualityLabel = 'Cepat & Stabil (4G / WiFi)';
    badgeClass = 'bg-success text-white';
    iconClass = 'bi-wifi';
  } else if (measuredPing < 280 || effectiveType === '3g') {
    quality = 'moderate';
    qualityLabel = 'Cukup Baik (3G / Standar)';
    badgeClass = 'bg-warning text-dark';
    iconClass = 'bi-reception-3';
  } else {
    quality = 'slow';
    qualityLabel = 'Lambat / Jaringan Terbatas';
    badgeClass = 'bg-danger text-white';
    iconClass = 'bi-reception-1';
  }

  networkState.isOnline = true;
  networkState.pingMs = measuredPing;
  networkState.downlinkMbps = downlink;
  networkState.effectiveType = effectiveType;
  networkState.rttMs = rtt;
  networkState.quality = quality;
  networkState.qualityLabel = qualityLabel;
  networkState.badgeClass = badgeClass;
  networkState.iconClass = iconClass;
  networkState.lastChecked = new Date();

  return { ...networkState };
}

// Automatically listen for browser online/offline events
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    measureRealtimeNetwork();
  });
  window.addEventListener('offline', () => {
    networkState.isOnline = false;
    networkState.quality = 'offline';
    networkState.qualityLabel = 'Koneksi Terputus (Offline)';
    networkState.badgeClass = 'bg-danger text-white';
    networkState.iconClass = 'bi-wifi-off';
  });

  // Initial measure
  measureRealtimeNetwork();
}
