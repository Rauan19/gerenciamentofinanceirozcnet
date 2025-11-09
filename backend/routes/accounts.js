import express from 'express';
import accountController from '../controllers/accountController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, accountController.list.bind(accountController));
router.post('/', authenticateToken, accountController.create.bind(accountController));
router.put('/:id', authenticateToken, accountController.update.bind(accountController));
router.delete('/:id', authenticateToken, accountController.delete.bind(accountController));

export default router;
