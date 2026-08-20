export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface WeatherData {
  city: string;
  country?: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  condition: string;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  isOutdoorFriendly: boolean;
  source: 'openweathermap' | 'open-meteo' | 'fallback';
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  location: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
  weather?: WeatherData | null;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  urgent: number;
  overdue: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface TaskFilterParams {
  page?: number;
  limit?: number;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: 'dueDate' | 'createdAt' | 'priority' | 'title' | 'status';
  sortOrder?: 'asc' | 'desc';
}
