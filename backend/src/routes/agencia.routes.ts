import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import * as agenciaController from '../controllers/agencia.controller';

const router = Router();

router.use(authenticate, authorize('agencia'));

router.get('/apartamentos', agenciaController.getApartamentos);
router.post('/apartamentos', agenciaController.createApartamento);
router.put('/apartamentos/:id', agenciaController.updateApartamento);
router.delete('/apartamentos/:id', agenciaController.deleteApartamento);
router.get('/ventas', agenciaController.getVentas);
router.get('/perfil', agenciaController.getPerfil);
router.put('/perfil', agenciaController.updatePerfil);
router.delete('/perfil', agenciaController.deletePerfil);

export default router;
