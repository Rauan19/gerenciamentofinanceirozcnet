import express from 'express';
import transactionController from '../controllers/transactionController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, transactionController.list.bind(transactionController));
router.post('/', authenticateToken, transactionController.create.bind(transactionController));
router.put('/:id', authenticateToken, transactionController.update.bind(transactionController));
router.delete('/:id', authenticateToken, transactionController.delete.bind(transactionController));
router.get('/export', authenticateToken, transactionController.export.bind(transactionController));

export default router;
