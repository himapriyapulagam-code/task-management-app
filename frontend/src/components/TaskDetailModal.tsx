'use client';

import React from 'react';
import { Task, TaskStatus } from '../types';
import WeatherWidget from './WeatherWidget';
import { getPriorityBadge, getStatusBadge, formatDueDate } from '../lib/utils';
import {
  X,
  Calendar,
  MapPin,
  Paperclip,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Circle,
  ExternalLink,
  Download,
} from 'lucide-react';

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
}

export default function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskDetailModalProps) {
  if (!isOpen || !task) return null;

  const priorityBadge = getPriorityBadge(task.priority);
  const statusBadge = getStatusBadge(task.status);
  const dueInfo = formatDueDate(task.dueDate);

  const isImage = (url?: string | null) => {
    if (!url) return false;
    return /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url) || url.includes('/image/upload/');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${priorityBadge.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${priorityBadge.dot}`} />
              {priorityBadge.label} Priority
            </span>

            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.bg}`}
            >
              {task.status === 'DONE' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              ) : task.status === 'IN_PROGRESS' ? (
                <Clock className="w-3.5 h-3.5 text-sky-500" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-slate-500" />
              )}
              {statusBadge.label}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              title="Edit Task"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onClose();
                onDelete(task.id);
              }}
              className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Title & Description */}
          <div>
            <h1
              className={`text-xl font-bold text-slate-900 dark:text-slate-100 ${
                task.status === 'DONE' ? 'line-through text-slate-400 dark:text-slate-500' : ''
              }`}
            >
              {task.title}
            </h1>
            {task.description ? (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {task.description}
              </p>
            ) : (
              <p className="mt-2 text-xs italic text-slate-400">No additional description provided.</p>
            )}
          </div>

          {/* Quick Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400">Due Date</span>
              <div
                className={`mt-1 text-sm font-medium flex items-center gap-1.5 ${
                  dueInfo.isOverdue && task.status !== 'DONE'
                    ? 'text-rose-600 dark:text-rose-400'
                    : dueInfo.isDueSoon && task.status !== 'DONE'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{dueInfo.text}</span>
              </div>
            </div>

            <div>
              <span className="text-xs uppercase font-semibold text-slate-400">Status Control</span>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  onClick={() => onStatusChange(task.id, 'TODO')}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                    task.status === 'TODO'
                      ? 'bg-slate-700 text-white font-bold'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                  }`}
                >
                  To Do
                </button>
                <button
                  onClick={() => onStatusChange(task.id, 'IN_PROGRESS')}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                    task.status === 'IN_PROGRESS'
                      ? 'bg-sky-600 text-white font-bold'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                  }`}
                >
                  In Progress
                </button>
                <button
                  onClick={() => onStatusChange(task.id, 'DONE')}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                    task.status === 'DONE'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                  }`}
                >
                  Done
                </button>
              </div>
            </div>
          </div>

          {/* Live Weather Card */}
          {task.location && (
            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">
                Field Location & Live Weather
              </h3>
              <WeatherWidget weather={task.weather} location={task.location} />
            </div>
          )}

          {/* Attachment Preview Section */}
          {task.attachmentUrl && (
            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">
                Attachment / Reference Material
              </h3>
              {isImage(task.attachmentUrl) ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 p-2">
                  <div className="relative max-h-72 flex justify-center items-center overflow-hidden rounded-lg">
                    <img
                      src={task.attachmentUrl}
                      alt={task.attachmentName || 'Attachment'}
                      className="max-h-72 object-contain rounded-lg shadow-sm"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between px-2 py-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-sm">
                      {task.attachmentName || 'Image Attachment'}
                    </span>
                    <a
                      href={task.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View Full Image
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                      <Paperclip className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">
                        {task.attachmentName || 'Document Attachment'}
                      </h4>
                      <span className="text-xs text-slate-400">Attached reference document</span>
                    </div>
                  </div>

                  <a
                    href={task.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Open / Download
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
