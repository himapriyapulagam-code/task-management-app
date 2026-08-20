import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsDateString,
  MaxLength,
  IsUrl,
} from 'class-validator';
import { TaskPriority, TaskStatus } from '@prisma/client';

export class CreateTaskDto {
  @ApiProperty({ example: 'Deploy new release', description: 'Title of the task' })
  @IsString()
  @IsNotEmpty({ message: 'Task title is required' })
  @MaxLength(150, { message: 'Title cannot exceed 150 characters' })
  title: string;

  @ApiPropertyOptional({ example: 'Complete regression testing and push build to staging', description: 'Detailed description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: TaskStatus, default: TaskStatus.TODO, description: 'Current status of the task' })
  @IsOptional()
  @IsEnum(TaskStatus, { message: 'Status must be TODO, IN_PROGRESS, or DONE' })
  status?: TaskStatus = TaskStatus.TODO;

  @ApiPropertyOptional({ enum: TaskPriority, default: TaskPriority.MEDIUM, description: 'Priority level of the task' })
  @IsOptional()
  @IsEnum(TaskPriority, { message: 'Priority must be LOW, MEDIUM, HIGH, or URGENT' })
  priority?: TaskPriority = TaskPriority.MEDIUM;

  @ApiPropertyOptional({ example: '2026-08-25T18:00:00.000Z', description: 'Due date in ISO format' })
  @IsOptional()
  @IsDateString({}, { message: 'Due date must be a valid ISO-8601 date string' })
  dueDate?: string;

  @ApiPropertyOptional({ example: 'San Francisco', description: 'City or place name for weather context' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg', description: 'Attachment URL' })
  @IsOptional()
  @IsString()
  attachmentUrl?: string;

  @ApiPropertyOptional({ example: 'specification.pdf', description: 'Original file name of the attachment' })
  @IsOptional()
  @IsString()
  attachmentName?: string;
}
