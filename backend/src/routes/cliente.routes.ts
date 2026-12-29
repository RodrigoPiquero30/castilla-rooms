import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import * as clienteController from '../controllers/cliente.controller';

const router = Router();

router.use(authenticate, authorize('cliente'));

router.get('/apartamentos', clienteController.getApartamentosPublicos);
router.get('/apartamentos/:id', clienteController.getDetalleApartamento);
router.get('/apartamentos/:id/disponibilidad', clienteController.checkDisponibilidad);
router.get('/reservas', clienteController.getHistoricoReservas);
router.get('/reservas/proxima', clienteController.getProximaReserva);
router.post('/apartamentos/:id/reservar', clienteController.reservarApartamento);
router.post('/reservas/:id/cancelar', clienteController.cancelarReserva);
router.get('/perfil', clienteController.getPerfil);
router.put('/perfil', clienteController.updatePerfil);
router.delete('/perfil', clienteController.deletePerfil);

export default router;
