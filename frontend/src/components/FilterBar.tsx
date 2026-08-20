'use client';

import React from 'react';
import { TaskFilterParams, TaskPriority, TaskStatus } from '../types';
import { Search, SlidersHorizontal, RotateCcw, LayoutGrid, List } from 'lucide-react';

interface FilterBarProps {
  filters: TaskFilterParams;
  onFilterChange: (filters: TaskFilterParams) => void;
  viewMode: 'board' | 'table';
  onViewModeChange: (mode: 'board' | 'table') => void;
}

export default function FilterBar({
  filters,
  onFilterChange,
  viewMode,
  onViewModeChange,
}: FilterBarProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search: e.target.value, page: 1 });
  };

  const handleStatusChange = (status: TaskStatus | '') => {
    onFilterChange({ ...filters, status, page: 1 });
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, priority: (e.target.value as TaskPriority) || '', page: 1 });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split(':');
    onFilterChange({
      ...filters,
      sortBy: sortBy as any,
      sortOrder: sortOrder as any,
      page: 1,
    });
  };

  const handleReset = () => {
    onFilterChange({
      page: 1,
      limit: 10,
      status: '',
      priority: '',
      startDate: '',
      endDate: '',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  };

  const hasActiveFilters =
    Boolean(filters.status) ||
    Boolean(filters.priority) ||
    Boolean(filters.search) ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  return (
    <div className="space-y-3 mb-6">
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={handleSearchChange}
            placeholder="Search tasks by title, description, or city..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-sm"
          />
        </div>

        {/* View mode toggle & Reset */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <div className="flex items-center p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <button
              onClick={() => onViewModeChange('board')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                viewMode === 'board'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
              title="Kanban Board View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Board</span>
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
              title="Table List View"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm transition"
              title="Clear all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Chips & Selectors */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {/* Status filters */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
          {(
            [
              { label: 'All Status', value: '' },
              { label: 'To Do', value: 'TODO' },
              { label: 'In Progress', value: 'IN_PROGRESS' },
              { label: 'Completed', value: 'DONE' },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              onClick={() => handleStatusChange(item.value as any)}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                (filters.status || '') === item.value
                  ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Priority Dropdown */}
        <select
          value={filters.priority || ''}
          onChange={handlePriorityChange}
          className="px-3 py-1.5 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm"
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="HIGH">High Priority</option>
          <option value="URGENT">Urgent Priority</option>
        </select>

        {/* Due Date Range Inputs */}
        <div className="flex items-center gap-1.5 text-xs bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-slate-500">
          <span>Due:</span>
          <input
            type="date"
            value={filters.startDate ? filters.startDate.slice(0, 10) : ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                startDate: e.target.value ? new Date(e.target.value).toISOString() : '',
                page: 1,
              })
            }
            className="bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none"
            title="Start Due Date"
          />
          <span>to</span>
          <input
            type="date"
            value={filters.endDate ? filters.endDate.slice(0, 10) : ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                endDate: e.target.value
                  ? new Date(e.target.value + 'T23:59:59.999Z').toISOString()
                  : '',
                page: 1,
              })
            }
            className="bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none"
            title="End Due Date"
          />
        </div>

        {/* Sort selector */}
        <div className="ml-auto flex items-center gap-2">
          <select
            value={`${filters.sortBy || 'createdAt'}:${filters.sortOrder || 'desc'}`}
            onChange={handleSortChange}
            className="px-3 py-1.5 text-xs font-medium rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="dueDate:asc">Due Date (Earliest)</option>
            <option value="dueDate:desc">Due Date (Latest)</option>
            <option value="priority:desc">Priority (High to Low)</option>
            <option value="title:asc">Title (A-Z)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
