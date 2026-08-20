import React from 'react';
import { WeatherData } from '../types';
import { Cloud, Droplets, Wind, CheckCircle2, AlertTriangle, MapPin } from 'lucide-react';

interface WeatherWidgetProps {
  weather?: WeatherData | null;
  location?: string | null;
  compact?: boolean;
}

export default function WeatherWidget({ weather, location, compact = false }: WeatherWidgetProps) {
  if (!location) {
    return null;
  }

  if (!weather) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs text-slate-500">
        <MapPin className="w-3.5 h-3.5" />
        <span>{location}</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/60 text-xs font-medium text-indigo-700 dark:text-indigo-300"
        title={`${weather.city}: ${weather.condition}, ${weather.temperature}°C, Humidity: ${weather.humidity}%`}
      >
        {weather.icon && weather.icon.startsWith('http') ? (
          <img src={weather.icon} alt={weather.condition} className="w-4 h-4 object-contain inline" />
        ) : (
          <span>{weather.icon || '☀️'}</span>
        )}
        <span>{weather.city}</span>
        <span className="font-bold">{weather.temperature}°C</span>
        {weather.isOutdoorFriendly ? (
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">(Outdoor OK)</span>
        ) : (
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">(Weather Alert)</span>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl p-4 bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-indigo-500/20 shadow-sm backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-sm text-slate-200">{weather.city}{weather.country ? `, ${weather.country}` : ''}</span>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 uppercase font-mono tracking-wider">
          Live Weather
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {weather.icon && weather.icon.startsWith('http') ? (
            <img src={weather.icon} alt={weather.condition} className="w-12 h-12 -my-2" />
          ) : (
            <span className="text-3xl">{weather.icon || '☀️'}</span>
          )}
          <div>
            <div className="text-2xl font-bold text-slate-100">{weather.temperature}°C</div>
            <div className="text-xs capitalize text-slate-400">{weather.description}</div>
          </div>
        </div>

        <div className="text-right text-xs text-slate-400 space-y-1">
          <div className="flex items-center justify-end gap-1">
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span>{weather.humidity}% humidity</span>
          </div>
          <div className="flex items-center justify-end gap-1">
            <Wind className="w-3.5 h-3.5 text-teal-400" />
            <span>{weather.windSpeed} km/h wind</span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-700/50 flex items-center justify-between text-xs">
        <span className="text-slate-400">Contextual Field Suitability:</span>
        {weather.isOutdoorFriendly ? (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ideal for outdoor tasks
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-medium text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" /> Caution: Adverse conditions
          </span>
        )}
      </div>
    </div>
  );
}
