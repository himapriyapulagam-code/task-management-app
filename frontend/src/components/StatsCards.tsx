import React from 'react';
import { TaskStats } from '../types';
import { CheckCircle2, Clock, AlertCircle, ListTodo } from 'lucide-react';

interface StatsCardsProps {
  stats?: TaskStats | null;
  isLoading?: boolean;
}

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total Tasks',
      value: stats?.total ?? 0,
      icon: ListTodo,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/40',
      borderColor: 'border-indigo-200 dark:border-indigo-900/50',
    },
    {
      title: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: Clock,
      color: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-50 dark:bg-sky-950/40',
      borderColor: 'border-sky-200 dark:border-sky-900/50',
    },
    {
      title: 'Completed',
      value: stats?.done ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      borderColor: 'border-emerald-200 dark:border-emerald-900/50',
    },
    {
      title: 'Overdue / Urgent',
      value: (stats?.overdue ?? 0) + (stats?.urgent ?? 0),
      subtext: `${stats?.overdue ?? 0} overdue, ${stats?.urgent ?? 0} urgent`,
      icon: AlertCircle,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/40',
      borderColor: 'border-rose-200 dark:border-rose-900/50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-4 rounded-xl bg-white dark:bg-slate-900 border ${card.borderColor} shadow-sm transition-all hover:shadow-md`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.title}
              </span>
              <div className={`p-2 rounded-lg ${card.bg} ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              {isLoading ? (
                <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
              ) : (
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {card.value}
                </span>
              )}
            </div>
            {card.subtext && (
              <p className="mt-1 text-xs text-slate-400">
                {isLoading ? '...' : card.subtext}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
