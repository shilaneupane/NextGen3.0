import { env } from '@/config/env.config';
import pino from 'pino';

export const logger = pino({
  level: env.LOG_LEVEL,
  ...(env.isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'HH:MM:ss', ignore: 'pid,hostname' }
        }
      })
});

export type Logger = typeof logger;
