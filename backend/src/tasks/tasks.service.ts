import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WeatherService, WeatherData } from '../integrations/weather/weather.service';
import { EmailService } from '../integrations/email/email.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { PaginatedResult } from '../common/dto/pagination.dto';
import { Task, TaskStatus } from '@prisma/client';

export interface TaskWithWeather extends Task {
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

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly weatherService: WeatherService,
    private readonly emailService: EmailService,
  ) {}

  async create(
    userId: string,
    userEmail: string,
    userName: string,
    dto: CreateTaskDto,
  ): Promise<TaskWithWeather> {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description ? dto.description.trim() : null,
        status: dto.status || TaskStatus.TODO,
        priority: dto.priority || 'MEDIUM',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        location: dto.location ? dto.location.trim() : null,
        attachmentUrl: dto.attachmentUrl || null,
        attachmentName: dto.attachmentName || null,
        userId,
      },
    });

    this.logger.log(`Task created [${task.id}] for user ${userId}`);

    // Asynchronously send task creation confirmation email (fire & forget to keep response snappy)
    this.emailService
      .sendTaskCreatedEmail(userEmail, userName, task)
      .catch((err) => this.logger.error(`Failed to send creation email: ${err.message}`));

    // Fetch weather if location is provided
    let weather: WeatherData | null = null;
    if (task.location) {
      try {
        weather = await this.weatherService.getWeatherForLocation(task.location);
      } catch (err: any) {
        this.logger.warn(`Weather fetch failed for task ${task.id}: ${err.message}`);
      }
    }

    return { ...task, weather };
  }

  async findAll(
    userId: string,
    query: QueryTaskDto,
  ): Promise<PaginatedResult<TaskWithWeather>> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const whereClause: any = {
      userId,
    };

    if (query.status) {
      whereClause.status = query.status;
    }

    if (query.priority) {
      whereClause.priority = query.priority;
    }

    if (query.startDate || query.endDate) {
      whereClause.dueDate = {};
      if (query.startDate) {
        whereClause.dueDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        whereClause.dueDate.lte = new Date(query.endDate);
      }
    }

    if (query.search && query.search.trim()) {
      const searchTerm = query.search.trim();
      whereClause.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { location: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    orderBy[sortBy] = sortOrder;

    const [totalCount, tasks] = await Promise.all([
      this.prisma.task.count({ where: whereClause }),
      this.prisma.task.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy,
      }),
    ]);

    // Attach weather concurrently for tasks that have a location
    const tasksWithWeather: TaskWithWeather[] = await Promise.all(
      tasks.map(async (task) => {
        if (!task.location) {
          return { ...task, weather: null };
        }
        try {
          const weather = await this.weatherService.getWeatherForLocation(task.location);
          return { ...task, weather };
        } catch {
          return { ...task, weather: null };
        }
      }),
    );

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      items: tasksWithWeather,
      totalCount,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  async findOne(userId: string, id: string): Promise<TaskWithWeather> {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }

    let weather: WeatherData | null = null;
    if (task.location) {
      weather = await this.weatherService.getWeatherForLocation(task.location);
    }

    return { ...task, weather };
  }

  async update(
    userId: string,
    userEmail: string,
    userName: string,
    id: string,
    dto: UpdateTaskDto,
  ): Promise<TaskWithWeather> {
    const existingTask = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!existingTask) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }

    const wasMarkedDone =
      existingTask.status !== TaskStatus.DONE && dto.status === TaskStatus.DONE;

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.description !== undefined && { description: dto.description?.trim() || null }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        ...(dto.dueDate !== undefined && {
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        }),
        ...(dto.location !== undefined && {
          location: dto.location ? dto.location.trim() : null,
        }),
        ...(dto.attachmentUrl !== undefined && { attachmentUrl: dto.attachmentUrl || null }),
        ...(dto.attachmentName !== undefined && { attachmentName: dto.attachmentName || null }),
      },
    });

    this.logger.log(`Task updated [${id}] by user ${userId}`);

    // If newly completed, trigger congratulations email notification
    if (wasMarkedDone) {
      this.emailService
        .sendTaskCompletedEmail(userEmail, userName, updatedTask)
        .catch((err) => this.logger.error(`Failed to send completion email: ${err.message}`));
    }

    let weather: WeatherData | null = null;
    if (updatedTask.location) {
      weather = await this.weatherService.getWeatherForLocation(updatedTask.location);
    }

    return { ...updatedTask, weather };
  }

  async remove(userId: string, id: string): Promise<{ success: boolean; message: string }> {
    const existingTask = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!existingTask) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }

    await this.prisma.task.delete({
      where: { id },
    });

    this.logger.log(`Task deleted [${id}] by user ${userId}`);

    return {
      success: true,
      message: 'Task successfully deleted',
    };
  }

  async getStats(userId: string): Promise<TaskStats> {
    const now = new Date();

    const [total, todo, inProgress, done, urgent, overdue] = await Promise.all([
      this.prisma.task.count({ where: { userId } }),
      this.prisma.task.count({ where: { userId, status: TaskStatus.TODO } }),
      this.prisma.task.count({ where: { userId, status: TaskStatus.IN_PROGRESS } }),
      this.prisma.task.count({ where: { userId, status: TaskStatus.DONE } }),
      this.prisma.task.count({ where: { userId, priority: 'URGENT', status: { not: TaskStatus.DONE } } }),
      this.prisma.task.count({
        where: {
          userId,
          dueDate: { lt: now },
          status: { not: TaskStatus.DONE },
        },
      }),
    ]);

    return {
      total,
      todo,
      inProgress,
      done,
      urgent,
      overdue,
    };
  }
}
