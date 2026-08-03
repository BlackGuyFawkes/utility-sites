// Open-Meteo clients — keyless, CC-BY 4.0 (attribution required)
const GEO = 'https://geocoding-api.open-meteo.com/v1';
const FC = 'https://api.open-meteo.com/v1';
const ARCHIVE = 'https://archive-api.open-meteo.com/v1';

export interface GeoPlace {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  country_code?: string;
  population?: number;
}

export interface Forecast {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    pressure_msl: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max?: number[];
    sunrise: string[];
    sunset: string[];
    wind_speed_10m_max: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
  };
}

export interface ArchiveDay {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  temperature_2m_mean: number[];
  precipitation_sum: number[];
  snowfall_sum?: number[];
}

export interface MonthNorm {
  month: number;
  avgHigh: number;
  avgLow: number;
  rainDays: number;
  precip: number;
  snow: number;
}

async function getJSON(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function geocode(name: string, count = 8): Promise<GeoPlace[]> {
  const data = await getJSON(`${GEO}/search?name=${encodeURIComponent(name)}&count=${count}&language=en&format=json`);
  return data.results ?? [];
}

export async function geocodeById(id: number): Promise<GeoPlace | null> {
  const data = await getJSON(`${GEO}/get?id=${id}`);
  return data?.id ? data : null;
}

export async function fetchForecast(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<Forecast> {
  const t = units === 'imperial' ? '&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch' : '';
  return getJSON(
    `${FC}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,pressure_msl,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max&hourly=temperature_2m,precipitation_probability&forecast_days=7&timezone=auto${t}`
  );
}

// One archive call: full past year of daily data → aggregated client-side into monthly normals
export async function fetchYearArchive(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<ArchiveDay> {
  const t = units === 'imperial' ? '&temperature_unit=fahrenheit&precipitation_unit=inch' : '';
  const end = new Date(Date.now() - 5 * 864e5).toISOString().slice(0, 10);
  const start = new Date(Date.now() - 370 * 864e5).toISOString().slice(0, 10);
  const data = await getJSON(
    `${ARCHIVE}/archive?latitude=${lat}&longitude=${lon}&start_date=${start}&end_date=${end}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,snowfall_sum&timezone=auto${t}`
  );
  return data.daily;
}

export async function fetchDateHistory(lat: number, lon: number, date: string, units: 'metric' | 'imperial'): Promise<ArchiveDay> {
  const t = units === 'imperial' ? '&temperature_unit=fahrenheit&precipitation_unit=inch' : '';
  const data = await getJSON(
    `${ARCHIVE}/archive?latitude=${lat}&longitude=${lon}&start_date=${date}&end_date=${date}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,snowfall_sum&timezone=auto${t}`
  );
  return data.daily;
}

export function monthlyNorms(a: ArchiveDay): MonthNorm[] {
  const buckets = new Map<number, { hi: number[]; lo: number[]; rain: number; precip: number; snow: number; days: number }>();
  a.time.forEach((t, i) => {
    const m = new Date(t).getMonth();
    if (!buckets.has(m)) buckets.set(m, { hi: [], lo: [], rain: 0, precip: 0, snow: 0, days: 0 });
    const b = buckets.get(m)!;
    if (typeof a.temperature_2m_max[i] === 'number') b.hi.push(a.temperature_2m_max[i]);
    if (typeof a.temperature_2m_min[i] === 'number') b.lo.push(a.temperature_2m_min[i]);
    const p = a.precipitation_sum[i] ?? 0;
    b.precip += p;
    if (p >= 1) b.rain++;
    b.snow += a.snowfall_sum?.[i] ?? 0;
    b.days++;
  });
  return Array.from({ length: 12 }, (_, m) => {
    const b = buckets.get(m);
    if (!b || b.days < 5) return { month: m, avgHigh: NaN, avgLow: NaN, rainDays: 0, precip: 0, snow: 0 };
    return {
      month: m,
      avgHigh: b.hi.reduce((s, v) => s + v, 0) / b.hi.length,
      avgLow: b.lo.reduce((s, v) => s + v, 0) / b.lo.length,
      rainDays: b.rain,
      precip: b.precip,
      snow: b.snow,
    };
  });
}

export const WMO: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mainly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Fog', icon: '🌫️' },
  48: { label: 'Icy fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy drizzle', icon: '🌧️' },
  61: { label: 'Light rain', icon: '🌦️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  66: { label: 'Freezing rain', icon: '🌧️' },
  67: { label: 'Heavy freezing rain', icon: '🌧️' },
  71: { label: 'Light snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '❄️' },
  75: { label: 'Heavy snow', icon: '❄️' },
  77: { label: 'Snow grains', icon: '❄️' },
  80: { label: 'Light showers', icon: '🌦️' },
  81: { label: 'Showers', icon: '🌧️' },
  82: { label: 'Violent showers', icon: '⛈️' },
  85: { label: 'Snow showers', icon: '🌨️' },
  86: { label: 'Heavy snow showers', icon: '🌨️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️' },
  99: { label: 'Thunderstorm with heavy hail', icon: '⛈️' },
};

export function wmo(code: number) {
  return WMO[code] ?? { label: 'Unknown', icon: '🌡️' };
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const FEATURED_CITIES = [
  { name: 'Toronto', lat: 43.65, lon: -79.38 },
  { name: 'Vancouver', lat: 49.28, lon: -123.12 },
  { name: 'Montreal', lat: 45.5, lon: -73.57 },
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.24 },
  { name: 'Chicago', lat: 41.88, lon: -87.63 },
  { name: 'Miami', lat: 25.76, lon: -80.19 },
  { name: 'Seattle', lat: 47.61, lon: -122.33 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Paris', lat: 48.86, lon: 2.35 },
];
