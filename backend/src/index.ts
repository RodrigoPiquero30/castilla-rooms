import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import passport from 'passport';
import swaggerUi from 'swagger-ui-express';
import { logger } from './libs/logger';

import './middleware/auth';

import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import agenciaRoutes from './routes/agencia.routes';
import clienteRoutes from './routes/cliente.routes';
import { swaggerSpec } from './libs/swagger';
import { httpLogger } from './middleware/httpLogger';

const app = express();
const PORT = process.env.PORT ?? 3007;

app.use(cors());
app.use(express.json());
app.use(passport.initialize());
app.use(httpLogger);

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/agencia', agenciaRoutes);
app.use('/api/cliente', clienteRoutes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error({ err: err.message }, 'Unhandled server error');
  res.status(500).json({ success: false, error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'castilla.rooms backend en funcionamiento');
});

export default app;
