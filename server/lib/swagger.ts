import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { type Express } from 'express';
import { logger } from './logger';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FinancialCalcPro API',
      version: '1.0.0',
      description: 'FinancialCalcPro - Profesyonel Finansal Hesaplama Platformu API Dokümantasyonu',
      contact: {
        name: 'FinancialCalcPro',
        url: 'https://financialcalcpro.vercel.app',
        email: 'admin@financialcalcpro.com',
      },
    },
    servers: [
      { url: '/', description: 'Current server' },
      { url: 'https://financialcalcpro.vercel.app', description: 'Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
        },
      },
    },
    security: [{ bearerAuth: [], cookieAuth: [] }],
  },
  apis: ['./server/routes/*.ts', './api/index.ts'],
};

export function setupSwagger(app: Express) {
  try {
    const spec = swaggerJsdoc(options);
    app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(spec, {
        explorer: true,
        customSiteTitle: 'FinancialCalcPro API Dokümantasyonu',
        customfavIcon: '/favicon.png',
      }),
    );
    app.get('/api-docs.json', (_req, res) => res.json(spec));
    logger.info('[Swagger] API docs available at /api-docs');
  } catch (error) {
    logger.warn(
      '[Swagger] Failed to initialize:',
      error instanceof Error ? error.message : String(error),
    );
  }
}
