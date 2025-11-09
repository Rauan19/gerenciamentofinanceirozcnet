import Transaction from '../models/Transaction.js';

class TransactionController {
  async list(req, res) {
    try {
      const { from, to, type, category_id } = req.query;
      const transactions = await Transaction.findAll({ from, to, type, category_id });
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao listar transações' });
    }
  }

  async create(req, res) {
    try {
      const { date, amount, type, category_id, account_id, description, receipt_url } = req.body;

      if (!date || !amount || !type) {
        return res.status(400).json({ error: 'Data, valor e tipo são obrigatórios' });
      }

      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ error: 'Tipo deve ser income ou expense' });
      }

      // Converter amount para número
      const amountNumber = parseFloat(amount);
      if (isNaN(amountNumber)) {
        return res.status(400).json({ error: 'Valor inválido' });
      }

      // Converter category_id e account_id para número ou null
      const categoryIdNumber = category_id ? parseInt(category_id) : null;
      const accountIdNumber = account_id ? parseInt(account_id) : null;

      const transaction = await Transaction.create({
        date,
        amount: amountNumber,
        type,
        category_id: categoryIdNumber,
        account_id: accountIdNumber,
        description,
        receipt_url
      });

      res.status(201).json(transaction);
    } catch (error) {
      console.error('Erro ao criar transação:', error);
      res.status(500).json({ error: 'Erro ao criar transação' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { date, amount, type, category_id, account_id, description, receipt_url } = req.body;

      // Converter ID de string para número
      const transactionId = parseInt(id);
      if (isNaN(transactionId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      // Converter amount para número
      const amountNumber = amount ? parseFloat(amount) : undefined;
      if (amount !== undefined && isNaN(amountNumber)) {
        return res.status(400).json({ error: 'Valor inválido' });
      }

      // Converter category_id e account_id para número ou null
      const categoryIdNumber = category_id ? parseInt(category_id) : null;
      const accountIdNumber = account_id ? parseInt(account_id) : null;

      const updateData = {};
      if (date !== undefined) updateData.date = date;
      if (amount !== undefined) updateData.amount = amountNumber;
      if (type !== undefined) updateData.type = type;
      if (category_id !== undefined) updateData.category_id = categoryIdNumber;
      if (account_id !== undefined) updateData.account_id = accountIdNumber;
      if (description !== undefined) updateData.description = description;
      if (receipt_url !== undefined) updateData.receipt_url = receipt_url;

      const transaction = await Transaction.update(transactionId, updateData);

      if (!transaction) {
        return res.status(404).json({ error: 'Transação não encontrada' });
      }

      res.json(transaction);
    } catch (error) {
      console.error('Erro ao editar transação:', error);
      res.status(500).json({ error: 'Erro ao editar transação' });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      
      // Converter ID de string para número
      const transactionId = parseInt(id);
      if (isNaN(transactionId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const deleted = await Transaction.delete(transactionId);

      if (!deleted) {
        return res.status(404).json({ error: 'Transação não encontrada' });
      }

      res.json({ message: 'Transação excluída com sucesso' });
    } catch (error) {
      console.error('Erro ao excluir transação:', error);
      res.status(500).json({ error: 'Erro ao excluir transação' });
    }
  }

  async export(req, res) {
    try {
      const { from, to, type, category_id } = req.query;
      const transactions = await Transaction.findAll({ from, to, type, category_id });
      
      // Calcular resumo
      const summary = await Transaction.getSummary({ from, to, type, category_id });
      
      // Calcular estatísticas
      const incomeTransactions = transactions.filter(t => t.type === 'income');
      const expenseTransactions = transactions.filter(t => t.type === 'expense');
      const averageIncome = incomeTransactions.length > 0 
        ? (summary.total_income / incomeTransactions.length).toFixed(2) 
        : '0.00';
      const averageExpense = expenseTransactions.length > 0 
        ? (summary.total_expense / expenseTransactions.length).toFixed(2) 
        : '0.00';

      // Gerar CSV
      const headers = ['Data', 'Valor', 'Tipo', 'Categoria', 'Conta', 'Descrição'];
      const csvRows = [];
      
      // Adicionar resumo no início
      csvRows.push('RESUMO FINANCEIRO');
      csvRows.push(`Período: ${from || 'Início'} até ${to || 'Fim'}`);
      csvRows.push('');
      csvRows.push('Total de Entradas,' + summary.total_income);
      csvRows.push('Quantidade de Entradas,' + incomeTransactions.length + ' transações');
      csvRows.push('Média por Entrada,' + averageIncome);
      csvRows.push('Total de Saídas,' + summary.total_expense);
      csvRows.push('Quantidade de Saídas,' + expenseTransactions.length + ' transações');
      csvRows.push('Média por Saída,' + averageExpense);
      csvRows.push('Saldo Final,' + summary.balance);
      csvRows.push('Total de Transações,' + transactions.length + ' transações');
      csvRows.push('');
      csvRows.push('DETALHES DAS TRANSAÇÕES');
      csvRows.push(headers.join(','));

      transactions.forEach(t => {
        const row = [
          t.date,
          t.amount,
          t.type === 'income' ? 'Entrada' : 'Saída',
          t.category_name || '',
          t.account_name || '',
          (t.description || '').replace(/,/g, ';')
        ];
        csvRows.push(row.join(','));
      });

      const csv = csvRows.join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=transacoes.csv');
      res.send('\ufeff' + csv); // BOM para Excel
    } catch (error) {
      res.status(500).json({ error: 'Erro ao exportar transações' });
    }
  }
}

export default new TransactionController();
