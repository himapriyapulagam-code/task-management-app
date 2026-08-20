'use client';

import React from 'react';
import { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';
import { Plus, Circle, Clock, CheckCircle2 } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onClick: (task: Task) => void;
  onNewTask: (initialStatus?: TaskStatus) => void;
}

export default function KanbanBoard({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onClick,
  onNewTask,
}: KanbanBoardProps) {
  const columns: {
    status: TaskStatus;
    title: string;
    icon: any;
    color: string;
    bg: string;
    border: string;
  }[] = [
    {
      status: 'TODO',
      title: 'To Do',
      icon: Circle,
      color: 'text-slate-600 dark:text-slate-400',
      bg: 'bg-slate-100/70 dark:bg-slate-900/60',
      border: 'border-slate-200 dark:border-slate-800',
    },
    {
      status: 'IN_PROGRESS',
      title: 'In Progress',
      icon: Clock,
      color: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-50/50 dark:bg-sky-950/20',
      border: 'border-sky-200 dark:border-sky-900/50',
    },
    {
      status: 'DONE',
      title: 'Completed',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      border: 'border-emerald-200 dark:border-emerald-900/50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {columns.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.status);
        const Icon = col.icon;

        return (
          <div
            key={col.status}
            className={`flex flex-col rounded-2xl p-4 border ${col.border} ${col.bg} min-h-[500px] shadow-sm`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${col.color}`} />
                <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                  {col.title}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {columnTasks.length}
                </span>
              </div>

              <button
                onClick={() => onNewTask(col.status)}
                className="p-1 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition"
                title={`Add task to ${col.title}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task list in column */}
            <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
              {columnTasks.length === 0 ? (
                <div className="h-40 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center text-xs text-slate-400">
                  <span>No tasks in {col.title}</span>
                  <button
                    onClick={() => onNewTask(col.status)}
                    className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    + Create One
                  </button>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    onClick={onClick}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
