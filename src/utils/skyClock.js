/**
 * Privacy-First Solar Sky Clock for Aetheria.
 * - Zero GPS, zero geolocation permission prompt, zero external API requests.
 * - Detects approximate visitor city & latitude via IANA timezone (Intl API).
 * - Calculates approximate sunrise/sunset by day-of-year and latitude.
 * - Supports 3 modes:
 *     'live'   : follows visitor's real local wall-clock time (default)
 *     'cycle'  : smooth 2-minute (120s) loop through a full 24-hour day
 *     'manual' : visitor-scrubbed hour (0..24)
 */

const TZ_MAP = {
  'Asia/Kuala_Lumpur': { city: 'Kuala Lumpur', lat: 3.14 },
  'Asia/Kuching': { city: 'Kuching', lat: 1.55 },
  'Asia/Singapore': { city: 'Singapore', lat: 1.35 },
  'Asia/Brunei': { city: 'Bandar Seri Begawan', lat: 4.90 },
  'Asia/Jakarta': { city: 'Jakarta', lat: -6.21 },
  'Asia/Makassar': { city: 'Makassar', lat: -5.14 },
  'Asia/Jayapura': { city: 'Jayapura', lat: -2.53 },
  'Asia/Taipei': { city: 'Taipei', lat: 25.03 },
  'Asia/Hong_Kong': { city: 'Hong Kong', lat: 22.32 },
  'Asia/Macau': { city: 'Macau', lat: 22.20 },
  'Asia/Shanghai': { city: 'Shanghai', lat: 31.23 },
  'Asia/Chongqing': { city: 'Chongqing', lat: 29.56 },
  'Asia/Urumqi': { city: 'Urumqi', lat: 43.83 },
  'Asia/Tokyo': { city: 'Tokyo', lat: 35.68 },
  'Asia/Seoul': { city: 'Seoul', lat: 37.57 },
  'Asia/Bangkok': { city: 'Bangkok', lat: 13.76 },
  'Asia/Ho_Chi_Minh': { city: 'Ho Chi Minh City', lat: 10.82 },
  'Asia/Manila': { city: 'Manila', lat: 14.60 },
  'Asia/Phnom_Penh': { city: 'Phnom Penh', lat: 11.56 },
  'Asia/Yangon': { city: 'Yangon', lat: 16.84 },
  'Asia/Kolkata': { city: 'Kolkata', lat: 22.57 },
  'Asia/Dubai': { city: 'Dubai', lat: 25.20 },
  'Europe/London': { city: 'London', lat: 51.51 },
  'Europe/Paris': { city: 'Paris', lat: 48.86 },
  'Europe/Berlin': { city: 'Berlin', lat: 52.52 },
  'Europe/Amsterdam': { city: 'Amsterdam', lat: 52.37 },
  'Europe/Zurich': { city: 'Zurich', lat: 47.37 },
  'Europe/Rome': { city: 'Rome', lat: 41.90 },
  'Europe/Madrid': { city: 'Madrid', lat: 40.42 },
  'Europe/Stockholm': { city: 'Stockholm', lat: 59.33 },
  'Europe/Warsaw': { city: 'Warsaw', lat: 52.23 },
  'Europe/Vienna': { city: 'Vienna', lat: 48.21 },
  'Europe/Brussels': { city: 'Brussels', lat: 50.85 },
  'Europe/Prague': { city: 'Prague', lat: 50.08 },
  'Europe/Istanbul': { city: 'Istanbul', lat: 41.01 },
  'Europe/Moscow': { city: 'Moscow', lat: 55.76 },
  'America/New_York': { city: 'New York', lat: 40.71 },
  'America/Toronto': { city: 'Toronto', lat: 43.65 },
  'America/Chicago': { city: 'Chicago', lat: 41.88 },
  'America/Denver': { city: 'Denver', lat: 39.74 },
  'America/Los_Angeles': { city: 'Los Angeles', lat: 34.05 },
  'America/Vancouver': { city: 'Vancouver', lat: 49.28 },
  'America/Mexico_City': { city: 'Mexico City', lat: 19.43 },
  'America/Sao_Paulo': { city: 'São Paulo', lat: -23.55 },
  'America/Argentina/Buenos_Aires': { city: 'Buenos Aires', lat: -34.60 },
  'Australia/Sydney': { city: 'Sydney', lat: -33.87 },
  'Australia/Melbourne': { city: 'Melbourne', lat: -37.81 },
  'Australia/Perth': { city: 'Perth', lat: -31.95 },
  'Australia/Brisbane': { city: 'Brisbane', lat: -27.47 },
  'Pacific/Auckland': { city: 'Auckland', lat: -36.85 },
  'Pacific/Honolulu': { city: 'Honolulu', lat: 21.31 },
  'Africa/Johannesburg': { city: 'Johannesburg', lat: -26.20 },
  'Africa/Cairo': { city: 'Cairo', lat: 30.04 },
};

function detectLocation() {
  let tz = 'Asia/Kuala_Lumpur';
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved) tz = resolved;
  } catch {}
  if (TZ_MAP[tz]) return { tz, ...TZ_MAP[tz] };
  const rawCity = tz.split('/').pop()?.replace(/_/g, ' ') || 'Aetheria';
  return { tz, city: rawCity, lat: 20 };
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.floor(diff / 86400000);
}

/**
 * Returns approximate sunrise & sunset (0..24 local solar hour) from latitude & day of year.
 */
function calcSunTimes(latDeg, date = new Date()) {
  const doy = getDayOfYear(date);
  const lat = (latDeg * Math.PI) / 180;
  const decl = 0.409 * Math.sin(((2 * Math.PI) / 365) * (doy - 81));
  const rawCos = -Math.tan(lat) * Math.tan(decl);
  const cosH = Math.max(-0.92, Math.min(0.92, rawCos));
  const halfDayHours = (Math.acos(cosH) * 180) / Math.PI / 15;
  const sunrise = Math.max(4.0, Math.min(8.5, 12.2 - halfDayHours));
  const sunset = Math.max(15.5, Math.min(20.5, 12.2 + halfDayHours));
  return { sunrise, sunset };
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function formatHour(h) {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function createSkyClock() {
  const loc = detectLocation();
  const { sunrise, sunset } = calcSunTimes(loc.lat);

  let mode = 'live'; // 'live' | 'cycle' | 'manual'
  let hour = getLiveHour();
  let lastPerf = performance.now();
  const listeners = new Set();

  function getLiveHour() {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  function computeState() {
    const h = ((hour % 24) + 24) % 24;
    const noon = (sunrise + sunset) / 2;
    const halfDay = Math.max(3.5, (sunset - sunrise) / 2);

    // Smooth solar elevation: +1 at solar noon, 0 at sunrise/sunset, -1 at midnight
    let sunElev;
    if (h >= sunrise && h <= sunset) {
      sunElev = Math.sin(((h - sunrise) / (sunset - sunrise)) * Math.PI);
    } else {
      const distNight = h > sunset ? h - sunset : h + (24 - sunset);
      const nightLen = 24 - (sunset - sunrise);
      sunElev = -Math.sin((distNight / Math.max(3, nightLen)) * Math.PI);
    }

    const night = clamp01((-sunElev + 0.08) / 0.55);
    const dawn = Math.exp(-Math.pow((h - (sunrise + 0.15)) / 1.25, 2));
    const dusk = Math.exp(-Math.pow((h - (sunset - 0.15)) / 1.35, 2));
    const day = clamp01(1 - night - (dawn + dusk) * 0.45);

    let periodIdx = 1; // Day
    if (night > 0.58) periodIdx = 3; // Starry Night
    else if (dusk > 0.34 && h >= noon) periodIdx = 2; // Dusk
    else if (dawn > 0.32 || h < sunrise + 2.0) periodIdx = 0; // Dawn

    return {
      mode,
      hour: h,
      formattedTime: formatHour(h),
      city: loc.city,
      tz: loc.tz,
      sunrise,
      sunset,
      halfDay,
      sunElev,
      night,
      dawn,
      dusk,
      day,
      periodIdx,
    };
  }

  function emit() {
    const state = computeState();
    listeners.forEach((fn) => fn(state));
  }

  function setMode(nextMode) {
    mode = nextMode === 'cycle' || nextMode === 'manual' ? nextMode : 'live';
    lastPerf = performance.now();
    if (mode === 'live') {
      hour = getLiveHour();
    }
    emit();
  }

  function setManualHour(h) {
    hour = ((Number(h) || 0) % 24 + 24) % 24;
    if (mode !== 'manual') mode = 'manual';
    lastPerf = performance.now();
    emit();
  }

  function tick(nowMs = performance.now()) {
    const dt = Math.min(0.25, Math.max(0, (nowMs - lastPerf) / 1000));
    lastPerf = nowMs;
    if (mode === 'live') {
      const next = getLiveHour();
      if (Math.abs(next - hour) > 0.0005) {
        hour = next;
        emit();
      }
    } else if (mode === 'cycle') {
      // Full 24h cycle in exactly 120 seconds (2 minutes) -> 0.2 hours / sec
      hour = (hour + dt * (24 / 120)) % 24;
      emit();
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(computeState());
    return () => listeners.delete(fn);
  }

  return {
    getState: computeState,
    setMode,
    setManualHour,
    tick,
    subscribe,
  };
}
