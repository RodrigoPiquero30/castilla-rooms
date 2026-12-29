import { Router } from 'express';
import * as authController from '../controllers/auth.controller';

const router = Router();

router.post('/cliente/register', authController.registerCliente);
router.post('/agencia/register', authController.registerAgencia);
router.post('/cliente/login', authController.loginCliente);
router.post('/agencia/login', authController.loginAgencia);
router.post('/admin/login', authController.loginAdmin);

export default router;
