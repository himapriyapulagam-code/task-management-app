'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  CloudSun,
  BookOpen,
  Plus,
  Layers,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  onNewTaskClick?: () => void;
}

export default function Sidebar({ onNewTaskClick }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/dashboard',
      label: 'Tasks & Board',
      icon: LayoutDashboard,
    },
    {
      href: '/analytics',
      label: 'Analytics & Trends',
      icon: BarChart3,
    },
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden md:flex flex-col justify-between p-4 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-[calc(100vh-61px)]">
      <div className="space-y-6">
        {/* New Task CTA */}
        {onNewTaskClick && (
          <button
            onClick={onNewTaskClick}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            <span>Create New Task</span>
          </button>
        )}

        {/* Navigation links */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Integration Badges */}
        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Active Integrations
          </p>
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CloudSun className="w-3.5 h-3.5 text-amber-500" /> OpenWeather
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" title="Connected" />
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-500" /> Cloudinary / S3
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" title="Connected" />
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Resend / Email
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" title="Connected" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Swagger link */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
        <a
          href="http://localhost:4000/api/docs"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition"
        >
          <BookOpen className="w-4 h-4" />
          <span>Swagger API Docs</span>
        </a>
      </div>
    </aside>
  );
}
