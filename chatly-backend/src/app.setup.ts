import { INestApplication, ValidationPipe } from '@nestjs/common';

/**
 * Applies shared HTTP configuration (global prefix, CORS, and validation)
 * for both local development and Vercel serverless execution.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');

  const rawOrigins = process.env.FRONTEND_URL ?? 'http://localhost:3000';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
