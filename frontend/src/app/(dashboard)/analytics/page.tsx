'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../../lib/api';
import { TaskStats, PaginatedResponse, Task } from '../../../types';
import StatsCards from '../../../components/StatsCards';
import {
  BarChart2,
  PieChart,
  CheckCircle2,
  TrendingUp,
  Award,
  Calendar,
  Layers,
  ArrowUpRight,
} from 'lucide-react';

export default function AnalyticsPage() {
  // Fetch Stats
  const { data: stats, isLoading: isStatsLoading } = useQuery<TaskStats>({
    queryKey: ['task-stats'],
    queryFn: async () => {
      const res = await api.get('/tasks/stats');
      return res.data;
    },
  });

  // Fetch recent tasks for analysis
  const { data: recentTasksRes } = useQuery<PaginatedResponse<Task>>({
    queryKey: ['tasks', 'analytics-recent'],
    queryFn: async () => {
      const res = await api.get('/tasks', { params: { limit: 50, sortBy: 'createdAt', sortOrder: 'desc' } });
      return res.data;
    },
  });

  const total = stats?.total || 0;
  const done = stats?.done || 0;
  const inProgress = stats?.inProgress || 0;
  const todo = stats?.todo || 0;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const recentTasks = recentTasksRes?.items || [];
  const urgentCount = recentTasks.filter((t) => t.priority === 'URGENT').length;
  const highCount = recentTasks.filter((t) => t.priority === 'HIGH').length;
  const mediumCount = recentTasks.filter((t) => t.priority === 'MEDIUM').length;
  const lowCount = recentTasks.filter((t) => t.priority === 'LOW').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <span>Productivity & Analytics</span>
          <TrendingUp className="w-6 h-6 text-indigo-500" />
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Detailed breakdown of your execution velocity, priority matrix, and completion efficiency.
        </p>
      </div>

      {/* Top Metric Cards */}
      <StatsCards stats={stats} isLoading={isStatsLoading} />

      {/* Grid: Completion Velocity & Priority Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completion Progress Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-500" />
                <span>Overall Completion Rate</span>
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                {completionRate}% Done
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Percentage of tasks successfully marked completed across your account.
            </p>

            {/* Visual Progress Bar */}
            <div className="mt-6 space-y-2">
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${completionRate}%` }}
                  className="bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 rounded-full"
                />
              </div>
              <div className="flex justify-between text-xs font-medium text-slate-400">
                <span>0%</span>
                <span>50%</span>
                <span>100% Target</span>
              </div>
            </div>

            {/* Status Breakdown Pills */}
            <div className="grid grid-cols-3 gap-3 mt-6">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 text-center">
                <span className="text-xs text-slate-400">To Do</span>
                <p className="text-lg font-bold text-slate-700 dark:text-slate-200 mt-1">{todo}</p>
              </div>
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/50 text-center">
                <span className="text-xs text-sky-600 dark:text-sky-400">In Progress</span>
                <p className="text-lg font-bold text-sky-700 dark:text-sky-300 mt-1">{inProgress}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-center">
                <span className="text-xs text-emerald-600 dark:text-emerald-400">Completed</span>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-1">{done}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
            <span>Automated emails triggered on completion</span>
            <span className="font-semibold text-emerald-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Active
            </span>
          </div>
        </div>

        {/* Priority Matrix Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-500" />
                <span>Priority Distribution</span>
              </h2>
              <span className="text-xs text-slate-400">Recent {recentTasks.length} Tasks</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Breakdown of pending work by urgency and impact level.
            </p>

            <div className="mt-6 space-y-3.5">
              {/* Urgent */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-rose-600 dark:text-rose-400">🔴 Urgent</span>
                  <span className="text-slate-400">{urgentCount} tasks</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${total ? (urgentCount / total) * 100 : 0}%` }}
                    className="h-full bg-rose-500 rounded-full"
                  />
                </div>
              </div>

              {/* High */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-amber-600 dark:text-amber-400">🟡 High</span>
                  <span className="text-slate-400">{highCount} tasks</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${total ? (highCount / total) * 100 : 0}%` }}
                    className="h-full bg-amber-500 rounded-full"
                  />
                </div>
              </div>

              {/* Medium */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-blue-600 dark:text-blue-400">🔵 Medium</span>
                  <span className="text-slate-400">{mediumCount} tasks</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${total ? (mediumCount / total) * 100 : 0}%` }}
                    className="h-full bg-blue-500 rounded-full"
                  />
                </div>
              </div>

              {/* Low */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-600 dark:text-emerald-400">🟢 Low</span>
                  <span className="text-slate-400">{lowCount} tasks</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${total ? (lowCount / total) * 100 : 0}%` }}
                    className="h-full bg-emerald-500 rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            Tip: Prioritize resolving <span className="font-semibold text-rose-500">Urgent</span> items first to prevent overdue bottlenecks.
          </div>
        </div>
      </div>
    </div>
  );
}
