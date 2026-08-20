import { Module } from '@nestjs/common';
import { WeatherService } from './weather/weather.service';
import { WeatherController } from './weather/weather.controller';
import { EmailService } from './email/email.service';
import { UploadService } from './upload/upload.service';
import { UploadController } from './upload/upload.controller';

@Module({
  controllers: [WeatherController, UploadController],
  providers: [WeatherService, EmailService, UploadService],
  exports: [WeatherService, EmailService, UploadService],
})
export class IntegrationsModule {}
