import express from 'express';
import reportController from '../controllers/reportController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/summary', authenticateToken, reportController.summary.bind(reportController));
router.get('/top-day-expense', authenticateToken, reportController.topDayExpense.bind(reportController));
router.get('/top-month-expense', authenticateToken, reportController.topMonthExpense.bind(reportController));
router.get('/top-month-income', authenticateToken, reportController.topMonthIncome.bind(reportController));
router.get('/expenses-by-category', authenticateToken, reportController.expensesByCategory.bind(reportController));
router.get('/cashflow', authenticateToken, reportController.cashflow.bind(reportController));

export default router;
