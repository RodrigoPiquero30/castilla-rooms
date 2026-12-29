import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import * as adminController from '../controllers/admin.controller';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/agencias', adminController.getAgencias);
router.patch('/agencias/:id/estado', adminController.updateEstadoAgencia);
router.get('/apartamentos', adminController.getApartamentos);
router.patch('/apartamentos/:id/estrellas', adminController.updateEstrellas);

export default router;
