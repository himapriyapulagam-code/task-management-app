'use client';

import React from 'react';
import { Task, TaskStatus } from '../types';
import { getPriorityBadge, formatDueDate } from '../lib/utils';
import WeatherWidget from './WeatherWidget';
import {
  Calendar,
  Paperclip,
  MoreVertical,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onClick: (task: Task) => void;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onClick,
}: TaskCardProps) {
  const priorityBadge = getPriorityBadge(task.priority);
  const dueInfo = formatDueDate(task.dueDate);

  return (
    <div
      onClick={() => onClick(task)}
      className="group relative rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-4 shadow-sm hover:shadow-md hover:border-indigo-400/50 dark:hover:border-indigo-500/50 transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Top Badges & Actions */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityBadge.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${priorityBadge.dot}`} />
              {priorityBadge.label}
            </span>

            {task.location && (
              <WeatherWidget weather={task.weather} location={task.location} compact />
            )}
          </div>

          <div
            className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              title="Edit Task"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              title="Delete Task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Task Title */}
        <h4
          className={`font-semibold text-sm text-slate-900 dark:text-slate-100 line-clamp-2 ${
            task.status === 'DONE' ? 'line-through text-slate-400 dark:text-slate-500' : ''
          }`}
        >
          {task.title}
        </h4>

        {/* Task Description */}
        {task.description && (
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
        {/* Due Date & Attachment */}
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
          {task.dueDate && (
            <div
              className={`flex items-center gap-1 font-medium ${
                dueInfo.isOverdue && task.status !== 'DONE'
                  ? 'text-rose-600 dark:text-rose-400'
                  : dueInfo.isDueSoon && task.status !== 'DONE'
                  ? 'text-amber-600 dark:text-amber-400'
                  : ''
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{dueInfo.text}</span>
            </div>
          )}

          {task.attachmentUrl && (
            <a
              href={task.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
              title={task.attachmentName || 'View attachment'}
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span className="max-w-[80px] truncate">{task.attachmentName || 'File'}</span>
            </a>
          )}
        </div>

        {/* Status Transition Shortcut */}
        <div onClick={(e) => e.stopPropagation()}>
          {task.status === 'TODO' && (
            <button
              onClick={() => onStatusChange(task.id, 'IN_PROGRESS')}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 text-[11px] font-medium transition"
              title="Start task"
            >
              <span>Start</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
          {task.status === 'IN_PROGRESS' && (
            <button
              onClick={() => onStatusChange(task.id, 'DONE')}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-[11px] font-medium transition"
              title="Mark as completed"
            >
              <CheckCircle className="w-3 h-3" />
              <span>Done</span>
            </button>
          )}
          {task.status === 'DONE' && (
            <button
              onClick={() => onStatusChange(task.id, 'TODO')}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 text-[11px] font-medium transition"
              title="Reopen task"
            >
              <span>Reopen</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
