import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { WeatherService } from './weather.service';

@ApiTags('Integrations')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get()
  @ApiOperation({ summary: 'Get current live weather for any city/location' })
  @ApiQuery({ name: 'city', required: true, description: 'City or place name' })
  @ApiResponse({ status: 200, description: 'Weather details including temperature, condition, icon, and outdoor suitability.' })
  async getWeather(@Query('city') city: string) {
    if (!city || !city.trim()) {
      throw new BadRequestException('City query parameter is required');
    }
    const weather = await this.weatherService.getWeatherForLocation(city);
    return weather || { message: 'Weather data could not be fetched for the specified location' };
  }
}
