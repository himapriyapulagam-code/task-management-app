'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../lib/api';
import { useAuthStore } from '../../../lib/auth-store';
import {
  Task,
  TaskFilterParams,
  TaskPriority,
  TaskStatus,
  TaskStats,
  PaginatedResponse,
} from '../../../types';
import StatsCards from '../../../components/StatsCards';
import FilterBar from '../../../components/FilterBar';
import KanbanBoard from '../../../components/KanbanBoard';
import TaskTable from '../../../components/TaskTable';
import TaskModal from '../../../components/TaskModal';
import TaskDetailModal from '../../../components/TaskDetailModal';
import toast from 'react-hot-toast';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
  ListTodo,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Filters and View Mode State
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [filters, setFilters] = useState<TaskFilterParams>({
    page: 1,
    limit: 12,
    status: '',
    priority: '',
    startDate: '',
    endDate: '',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialStatus, setModalInitialStatus] = useState<TaskStatus>('TODO');
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Fetch Tasks with TanStack Query
  const { data: taskResponse, isLoading, isError, error } = useQuery<
    PaginatedResponse<Task>
  >({
    queryKey: ['tasks', filters],
    queryFn: async () => {
      const params: any = {
        page: filters.page,
        limit: filters.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.search) params.search = filters.search;

      const res = await api.get('/tasks', { params });
      return res.data;
    },
  });

  // Fetch Dashboard Stats
  const { data: stats, isLoading: isStatsLoading } = useQuery<TaskStats>({
    queryKey: ['task-stats'],
    queryFn: async () => {
      const res = await api.get('/tasks/stats');
      return res.data;
    },
  });

  // Create or Update Task Mutation
  const saveTaskMutation = useMutation({
    mutationFn: async (taskData: Partial<Task>) => {
      if (editingTask) {
        const res = await api.patch(`/tasks/${editingTask.id}`, taskData);
        return res.data;
      } else {
        const res = await api.post('/tasks', taskData);
        return res.data;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
      if (editingTask) {
        toast.success('Task updated successfully!');
      } else {
        toast.success('Task created! Confirmation email dispatched.');
      }
      setIsModalOpen(false);
      setEditingTask(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to save task');
    },
  });

  // Quick Status Update Mutation
  const statusMutation = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: TaskStatus }) => {
      const res = await api.patch(`/tasks/${taskId}`, { status });
      return res.data;
    },
    onSuccess: (updatedTask, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
      if (variables.status === 'DONE') {
        toast.success('Task completed! Notification email dispatched.');
      } else {
        toast.success(`Task moved to ${variables.status.replace('_', ' ')}`);
      }
      if (detailTask && detailTask.id === variables.taskId) {
        setDetailTask(updatedTask);
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update task status');
    },
  });

  // Delete Task Mutation
  const deleteMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await api.delete(`/tasks/${taskId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
      toast.success('Task deleted successfully');
      setDeletingTaskId(null);
      if (isDetailOpen) setIsDetailOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete task');
    },
  });

  // Handlers
  const handleOpenCreateModal = (initialStatus: TaskStatus = 'TODO') => {
    setEditingTask(null);
    setModalInitialStatus(initialStatus);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleOpenDetail = (task: Task) => {
    setDetailTask(task);
    setIsDetailOpen(true);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    statusMutation.mutate({ taskId, status: newStatus });
  };

  const handleDeleteConfirm = (taskId: string) => {
    setDeletingTaskId(taskId);
  };

  const tasks = taskResponse?.items || [];
  const totalPages = taskResponse?.totalPages || 1;
  const currentPage = taskResponse?.page || 1;

  return (
    <div>
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Welcome, {user?.name || 'User'}</span>
            <span className="text-xl">👋</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage your personal tasks, monitor field weather, and track deliverables.
          </p>
        </div>

        <button
          onClick={() => handleOpenCreateModal('TODO')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Metrics / KPI Summary */}
      <StatsCards stats={stats} isLoading={isStatsLoading} />

      {/* Filter and View Selector */}
      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Main Task View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-500">Loading your tasks...</p>
        </div>
      ) : isError ? (
        <div className="p-8 text-center rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="font-semibold text-sm">Failed to load tasks</p>
          <p className="text-xs mt-1">{(error as any)?.message || 'Please verify your backend connection'}</p>
        </div>
      ) : tasks.length === 0 && !filters.search && !filters.status && !filters.priority ? (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <ListTodo className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No tasks created yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 mb-6">
            Get started by creating your first task. Add deadlines, locations for live weather updates, and attachments!
          </p>
          <button
            onClick={() => handleOpenCreateModal('TODO')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Task</span>
          </button>
        </div>
      ) : viewMode === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteConfirm}
          onStatusChange={handleStatusChange}
          onClick={handleOpenDetail}
          onNewTask={handleOpenCreateModal}
        />
      ) : (
        <div>
          <TaskTable
            tasks={tasks}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteConfirm}
            onStatusChange={handleStatusChange}
            onClick={handleOpenDetail}
          />

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                Showing page <span className="font-semibold text-slate-900 dark:text-slate-100">{currentPage}</span> of{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{totalPages}</span> ({taskResponse?.totalCount} total tasks)
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={!taskResponse?.hasPreviousPage}
                  onClick={() => setFilters({ ...filters, page: currentPage - 1 })}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setFilters({ ...filters, page: p })}
                      className={`w-7 h-7 rounded-lg font-medium transition ${
                        p === currentPage
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <button
                  disabled={!taskResponse?.hasNextPage}
                  onClick={() => setFilters({ ...filters, page: currentPage + 1 })}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={async (data) => {
          await saveTaskMutation.mutateAsync(data);
        }}
        task={editingTask}
        initialStatus={modalInitialStatus}
      />

      {/* Task Details Modal */}
      <TaskDetailModal
        isOpen={isDetailOpen}
        task={detailTask}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailTask(null);
        }}
        onEdit={(task) => {
          setIsDetailOpen(false);
          handleOpenEditModal(task);
        }}
        onDelete={(taskId) => {
          setIsDetailOpen(false);
          handleDeleteConfirm(taskId);
        }}
        onStatusChange={handleStatusChange}
      />

      {/* Delete Confirmation Dialog */}
      {deletingTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-center text-slate-900 dark:text-slate-100">
              Delete Task Confirmation
            </h3>
            <p className="text-xs text-center text-slate-500 mt-2 mb-6">
              Are you sure you want to permanently delete this task? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingTaskId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(deletingTaskId)}
                disabled={deleteMutation.isPending}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md transition disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
