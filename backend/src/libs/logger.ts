import pino from 'pino';
import path from 'path';
import fs from 'fs';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const transport = pino.transport({
  targets: [
    {
      target: 'pino-pretty',
      level: 'info',
      options: { colorize: true, translateTime: 'SYS:HH:MM:ss' },
    },
    {
      target: 'pino-roll',
      level: 'info',
      options: {
        file: path.join(LOG_DIR, 'app.log'),
        frequency: 'daily',
        dateFormat: 'yyyy-MM-dd',
        mkdir: true,
        size: '50m',
      },
    },
  ],
});

export const logger = pino(
  {
    level: 'info',
    base: { service: 'castilla-rooms-api' },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  transport,
);
