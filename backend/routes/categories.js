import express from 'express';
import categoryController from '../controllers/categoryController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, categoryController.list.bind(categoryController));
router.post('/', authenticateToken, categoryController.create.bind(categoryController));
router.put('/:id', authenticateToken, categoryController.update.bind(categoryController));
router.delete('/:id', authenticateToken, categoryController.delete.bind(categoryController));

export default router;
