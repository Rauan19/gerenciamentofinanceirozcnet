import Transaction from '../models/Transaction.js';

class ReportController {
  async summary(req, res) {
    try {
      const { from, to } = req.query;
      const summary = await Transaction.getSummary({ from, to });
      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar resumo' });
    }
  }

  async topDayExpense(req, res) {
    try {
      const result = await Transaction.getTopDayExpense();
      res.json(result || { day: null, total: 0 });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar dia com maior gasto' });
    }
  }

  async topMonthExpense(req, res) {
    try {
      const result = await Transaction.getTopMonthExpense();
      res.json(result || { month: null, total: 0 });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mês com maior gasto' });
    }
  }

  async topMonthIncome(req, res) {
    try {
      const result = await Transaction.getTopMonthIncome();
      res.json(result || { month: null, total: 0 });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mês com maior entrada' });
    }
  }

  async expensesByCategory(req, res) {
    try {
      const { from, to } = req.query;
      const results = await Transaction.getExpensesByCategory({ from, to });
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar despesas por categoria' });
    }
  }

  async cashflow(req, res) {
    try {
      const { from, to, group_by = 'day' } = req.query;
      const results = await Transaction.getCashflow({ from, to, group_by });
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar fluxo financeiro' });
    }
  }
}

export default new ReportController();
