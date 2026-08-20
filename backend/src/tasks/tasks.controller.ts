import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';

@ApiTags('Tasks')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new task (Sends confirmation email & fetches weather if location provided)' })
  @ApiResponse({ status: 201, description: 'Task successfully created.' })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    return this.tasksService.create(
      user.userId,
      user.email,
      user.name,
      createTaskDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks for logged-in user with pagination, filtering, search, and sorting' })
  @ApiResponse({ status: 200, description: 'Paginated list of tasks with live weather context.' })
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryTaskDto,
  ) {
    return this.tasksService.findAll(user.userId, query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get task metrics and analytics for the current user' })
  @ApiResponse({ status: 200, description: 'Dashboard metrics (total, todo, inProgress, done, urgent, overdue).' })
  async getStats(@CurrentUser() user: AuthenticatedUser) {
    return this.tasksService.getStats(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single task details by ID with embedded live weather' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({ status: 200, description: 'Task details and live weather data.' })
  @ApiResponse({ status: 404, description: 'Task not found.' })
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.tasksService.findOne(user.userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing task (Sends congratulations email if marked DONE)' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({ status: 200, description: 'Task successfully updated.' })
  @ApiResponse({ status: 404, description: 'Task not found.' })
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(
      user.userId,
      user.email,
      user.name,
      id,
      updateTaskDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({ status: 200, description: 'Task successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Task not found.' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.tasksService.remove(user.userId, id);
  }
}
