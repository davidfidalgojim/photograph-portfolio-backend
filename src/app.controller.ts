import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      application: 'Javier Fidalgo Photography',
      service: 'Portfolio API',
      message: 'Servicio disponible y funcionando correctamente.',
      version: '1.0.0',
      environment: process.env.NODE_ENV ?? 'development',
      status: 'healthy',
      documentation: 'N/A',
      timestamp: new Date().toISOString(),
    };
  }
}
