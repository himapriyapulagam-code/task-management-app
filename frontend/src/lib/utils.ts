import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDueDate(dateString?: string | null): { text: string; isOverdue: boolean; isDueSoon: boolean } {
  if (!dateString) {
    return { text: 'No due date', isOverdue: false, isDueSoon: false };
  }

  try {
    const date = parseISO(dateString);
    const overdue = isPast(date) && !isToday(date);
    const dueSoon = isToday(date) || isTomorrow(date);

    if (isToday(date)) {
      return { text: `Today at ${format(date, 'h:mm a')}`, isOverdue: false, isDueSoon: true };
    }
    if (isTomorrow(date)) {
      return { text: `Tomorrow at ${format(date, 'h:mm a')}`, isOverdue: false, isDueSoon: true };
    }

    return {
      text: format(date, 'MMM d, yyyy'),
      isOverdue: overdue,
      isDueSoon: dueSoon,
    };
  } catch {
    return { text: dateString, isOverdue: false, isDueSoon: false };
  }
}

export function getPriorityBadge(priority: string) {
  switch (priority) {
    case 'URGENT':
      return {
        label: 'Urgent',
        bg: 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
        dot: 'bg-red-500',
      };
    case 'HIGH':
      return {
        label: 'High',
        bg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
        dot: 'bg-amber-500',
      };
    case 'MEDIUM':
      return {
        label: 'Medium',
        bg: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
        dot: 'bg-blue-500',
      };
    case 'LOW':
    default:
      return {
        label: 'Low',
        bg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
        dot: 'bg-emerald-500',
      };
  }
}

export function getStatusBadge(status: string) {
  switch (status) {
    case 'DONE':
      return {
        label: 'Completed',
        bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      };
    case 'IN_PROGRESS':
      return {
        label: 'In Progress',
        bg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
      };
    case 'TODO':
    default:
      return {
        label: 'To Do',
        bg: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
      };
  }
}
