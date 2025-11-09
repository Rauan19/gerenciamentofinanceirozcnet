import prisma from '../prisma.js';

class Transaction {
  static async findAll(filters = {}) {
    const { from, to, type, category_id } = filters;
    
    const where = {};
    
    if (from) {
      where.date = { ...where.date, gte: from };
    }
    
    if (to) {
      where.date = { ...where.date, lte: to };
    }
    
    if (type) {
      where.type = type;
    }
    
    if (category_id) {
      // Converter category_id de string para número se necessário
      where.category_id = typeof category_id === 'string' ? parseInt(category_id) : category_id;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: {
          select: { name: true }
        },
        account: {
          select: { name: true }
        }
      },
      orderBy: [
        { date: 'desc' },
        { created_at: 'desc' }
      ]
    });

    // Formatar para manter compatibilidade com o formato anterior
    return transactions.map(t => ({
      ...t,
      category_name: t.category?.name || null,
      account_name: t.account?.name || null
    }));
  }

  static async findById(id) {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        category: {
          select: { name: true }
        },
        account: {
          select: { name: true }
        }
      }
    });

    if (!transaction) return null;

    return {
      ...transaction,
      category_name: transaction.category?.name || null,
      account_name: transaction.account?.name || null
    };
  }

  static async create(data) {
    const { date, amount, type, category_id, account_id, description, receipt_url } = data;

    const transaction = await prisma.transaction.create({
      data: {
        date,
        amount: typeof amount === 'string' ? parseFloat(amount) : amount,
        type,
        category_id: category_id ? (typeof category_id === 'string' ? parseInt(category_id) : category_id) : null,
        account_id: account_id ? (typeof account_id === 'string' ? parseInt(account_id) : account_id) : null,
        description: description || null,
        receipt_url: receipt_url || null
      },
      include: {
        category: {
          select: { name: true }
        },
        account: {
          select: { name: true }
        }
      }
    });

    // Atualizar saldo da conta se fornecida
    if (account_id) {
      const finalAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
      await this.updateAccountBalance(account_id, type, finalAmount);
    }

    return {
      ...transaction,
      category_name: transaction.category?.name || null,
      account_name: transaction.account?.name || null
    };
  }

  static async update(id, data) {
    // Buscar transação antiga
    const oldTransaction = await prisma.transaction.findUnique({
      where: { id }
    });
    
    if (!oldTransaction) {
      return null;
    }

    // Reverter saldo da conta antiga
    if (oldTransaction.account_id) {
      await this.updateAccountBalance(
        oldTransaction.account_id,
        oldTransaction.type === 'income' ? 'expense' : 'income',
        oldTransaction.amount
      );
    }

    const { date, amount, type, category_id, account_id, description, receipt_url } = data;

    // Converter valores se necessário
    const finalAmount = amount !== undefined 
      ? (typeof amount === 'string' ? parseFloat(amount) : amount)
      : oldTransaction.amount;
    
    const finalCategoryId = category_id !== undefined
      ? (category_id ? (typeof category_id === 'string' ? parseInt(category_id) : category_id) : null)
      : oldTransaction.category_id;
    
    const finalAccountId = account_id !== undefined
      ? (account_id ? (typeof account_id === 'string' ? parseInt(account_id) : account_id) : null)
      : oldTransaction.account_id;

    // Atualizar transação
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        date: date || oldTransaction.date,
        amount: finalAmount,
        type: type || oldTransaction.type,
        category_id: finalCategoryId,
        account_id: finalAccountId,
        description: description !== undefined ? description : oldTransaction.description,
        receipt_url: receipt_url !== undefined ? receipt_url : oldTransaction.receipt_url
      },
      include: {
        category: {
          select: { name: true }
        },
        account: {
          select: { name: true }
        }
      }
    });

    // Atualizar saldo da nova conta
    const finalType = type || oldTransaction.type;

    if (finalAccountId) {
      await this.updateAccountBalance(finalAccountId, finalType, finalAmount);
    }

    return {
      ...updatedTransaction,
      category_name: updatedTransaction.category?.name || null,
      account_name: updatedTransaction.account?.name || null
    };
  }

  static async delete(id) {
    const transaction = await prisma.transaction.findUnique({
      where: { id }
    });
    
    if (!transaction) {
      return false;
    }

    // Reverter saldo da conta
    if (transaction.account_id) {
      await this.updateAccountBalance(
        transaction.account_id,
        transaction.type === 'income' ? 'expense' : 'income',
        transaction.amount
      );
    }

    try {
      await prisma.transaction.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      if (error.code === 'P2025') {
        return false;
      }
      throw error;
    }
  }

  static async updateAccountBalance(accountId, type, amount) {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      select: { balance: true }
    });
    
    if (account) {
      const newBalance = type === 'income' 
        ? account.balance + amount 
        : account.balance - amount;
      
      await prisma.account.update({
        where: { id: accountId },
        data: { balance: newBalance }
      });
    }
  }

  static async getSummary(filters = {}) {
    const { from, to, type, category_id } = filters;
    
    const where = {};
    
    if (from) {
      where.date = { ...where.date, gte: from };
    }
    
    if (to) {
      where.date = { ...where.date, lte: to };
    }
    
    if (type) {
      where.type = type;
    }
    
    if (category_id) {
      // Converter category_id de string para número se necessário
      where.category_id = typeof category_id === 'string' ? parseInt(category_id) : category_id;
    }

    const result = await prisma.transaction.aggregate({
      where,
      _sum: {
        amount: true
      }
    });

    // Calcular totais por tipo
    const incomeResult = await prisma.transaction.aggregate({
      where: { ...where, type: 'income' },
      _sum: {
        amount: true
      }
    });

    const expenseResult = await prisma.transaction.aggregate({
      where: { ...where, type: 'expense' },
      _sum: {
        amount: true
      }
    });

    const total_income = incomeResult._sum.amount || 0;
    const total_expense = expenseResult._sum.amount || 0;
    const balance = total_income - total_expense;
    
    return {
      total_income,
      total_expense,
      balance
    };
  }

  static async getTopDayExpense() {
    const result = await prisma.$queryRaw`
      SELECT TO_CHAR(date::date, 'YYYY-MM-DD') AS day, SUM(amount)::float AS total
      FROM transactions
      WHERE type = 'expense'
      GROUP BY date::date
      ORDER BY total DESC
      LIMIT 1
    `;
    
    if (!result[0]) return null;
    
    return {
      day: result[0].day, // Já vem como string YYYY-MM-DD
      total: parseFloat(result[0].total) || 0
    };
  }

  static async getTopMonthExpense() {
    const result = await prisma.$queryRaw`
      SELECT TO_CHAR(date::date, 'YYYY-MM') AS month, SUM(amount)::float AS total
      FROM transactions
      WHERE type = 'expense'
      GROUP BY month
      ORDER BY total DESC
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  static async getTopMonthIncome() {
    const result = await prisma.$queryRaw`
      SELECT TO_CHAR(date::date, 'YYYY-MM') AS month, SUM(amount)::float AS total
      FROM transactions
      WHERE type = 'income'
      GROUP BY month
      ORDER BY total DESC
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  static async getExpensesByCategory(filters = {}) {
    const { from, to } = filters;
    
    const where = {
      type: 'expense'
    };
    
    if (from) {
      where.date = { ...where.date, gte: from };
    }
    
    if (to) {
      where.date = { ...where.date, lte: to };
    }

    const result = await prisma.transaction.groupBy({
      by: ['category_id'],
      where,
      _sum: {
        amount: true
      }
    });

    // Buscar nomes das categorias
    const categories = await prisma.category.findMany({
      where: {
        id: {
          in: result.map(r => r.category_id).filter(Boolean)
        }
      }
    });

    const categoryMap = {};
    categories.forEach(cat => {
      categoryMap[cat.id] = cat.name;
    });

    return result
      .filter(r => r.category_id)
      .map(r => ({
        category: categoryMap[r.category_id] || 'Sem categoria',
        total: r._sum.amount || 0
      }))
      .sort((a, b) => b.total - a.total);
  }

  static async getCashflow(filters = {}) {
    const { from, to, group_by = 'day' } = filters;
    
    let whereConditions = [];
    let params = [];
    let paramIndex = 1;
    
    if (from) {
      whereConditions.push(`date >= $${paramIndex}`);
      params.push(from);
      paramIndex++;
    }
    
    if (to) {
      whereConditions.push(`date <= $${paramIndex}`);
      params.push(to);
      paramIndex++;
    }
    
    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    if (group_by === 'month') {
      const query = `
        SELECT 
          TO_CHAR(date::date, 'YYYY-MM') AS month,
          SUM(CASE WHEN type='income' THEN amount ELSE 0 END)::float AS income,
          SUM(CASE WHEN type='expense' THEN amount ELSE 0 END)::float AS expense,
          SUM(CASE WHEN type='income' THEN amount WHEN type='expense' THEN -amount ELSE 0 END)::float AS balance
        FROM transactions
        ${whereClause}
        GROUP BY month
        ORDER BY month
      `;
      
      const result = await prisma.$queryRawUnsafe(query, ...params);
      
      return result.map(r => ({
        month: r.month,
        income: parseFloat(r.income) || 0,
        expense: parseFloat(r.expense) || 0,
        balance: parseFloat(r.balance) || 0
      }));
    } else {
      const query = `
        SELECT 
          date::date AS day,
          SUM(CASE WHEN type='income' THEN amount ELSE 0 END)::float AS income,
          SUM(CASE WHEN type='expense' THEN amount ELSE 0 END)::float AS expense,
          SUM(CASE WHEN type='income' THEN amount WHEN type='expense' THEN -amount ELSE 0 END)::float AS balance
        FROM transactions
        ${whereClause}
        GROUP BY day
        ORDER BY day
      `;
      
      const result = await prisma.$queryRawUnsafe(query, ...params);
      
      return result.map(r => ({
        day: r.day ? r.day.toISOString().split('T')[0] : null,
        income: parseFloat(r.income) || 0,
        expense: parseFloat(r.expense) || 0,
        balance: parseFloat(r.balance) || 0
      }));
    }
  }
}

export default Transaction;
