import 'reflect-metadata';
import express, { Request, Response } from 'express';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

let cachedServerPromise: Promise<express.Express> | null = null;

async function createExpressServer(): Promise<express.Express> {
  const expressApp = express();
  const nestApp = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );
  configureApp(nestApp);
  await nestApp.init();
  return expressApp;
}

/**
 * Vercel Serverless entry point. Caches the initialized Express/NestJS
 * instance across warm invocations and deduplicates concurrent cold starts.
 */
export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  if (!cachedServerPromise) {
    cachedServerPromise = createExpressServer();
  }

  const server = await cachedServerPromise;
  server(req, res);
}
