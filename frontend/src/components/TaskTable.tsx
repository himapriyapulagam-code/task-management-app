'use client';

import React from 'react';
import { Task, TaskStatus } from '../types';
import { getPriorityBadge, getStatusBadge, formatDueDate } from '../lib/utils';
import WeatherWidget from './WeatherWidget';
import {
  Calendar,
  Paperclip,
  Edit2,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
} from 'lucide-react';

interface TaskTableProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onClick: (task: Task) => void;
}

export default function TaskTable({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onClick,
}: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">No tasks found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5">Task Title</th>
              <th className="px-6 py-3.5">Priority</th>
              <th className="px-6 py-3.5">Location & Weather</th>
              <th className="px-6 py-3.5">Due Date</th>
              <th className="px-6 py-3.5">Attachment</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {tasks.map((task) => {
              const priorityBadge = getPriorityBadge(task.priority);
              const dueInfo = formatDueDate(task.dueDate);

              return (
                <tr
                  key={task.id}
                  onClick={() => onClick(task)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition cursor-pointer"
                >
                  {/* Status Dropdown/Selector */}
                  <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                      className={`text-xs font-semibold rounded-lg px-2.5 py-1 border transition focus:outline-none ${
                        task.status === 'DONE'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                          : task.status === 'IN_PROGRESS'
                          ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Completed</option>
                    </select>
                  </td>

                  {/* Task Title & Description */}
                  <td className="px-6 py-4 max-w-xs">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {task.title}
                    </div>
                    {task.description && (
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {task.description}
                      </div>
                    )}
                  </td>

                  {/* Priority Badge */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityBadge.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${priorityBadge.dot}`} />
                      {priorityBadge.label}
                    </span>
                  </td>

                  {/* Location & Weather */}
                  <td className="px-6 py-4">
                    {task.location ? (
                      <WeatherWidget weather={task.weather} location={task.location} compact />
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Due Date */}
                  <td className="px-6 py-4">
                    {task.dueDate ? (
                      <span
                        className={`text-xs flex items-center gap-1 font-medium ${
                          dueInfo.isOverdue && task.status !== 'DONE'
                            ? 'text-rose-600 dark:text-rose-400'
                            : dueInfo.isDueSoon && task.status !== 'DONE'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {dueInfo.text}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Attachment */}
                  <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                    {task.attachmentUrl ? (
                      <a
                        href={task.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline max-w-[120px] truncate"
                        title={task.attachmentName || 'View attachment'}
                      >
                        <Paperclip className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{task.attachmentName || 'View file'}</span>
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEdit(task)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                        title="Edit Task"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(task.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
