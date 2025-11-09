import Account from '../models/Account.js';

class AccountController {
  async list(req, res) {
    try {
      const accounts = await Account.findAll();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao listar contas' });
    }
  }

  async create(req, res) {
    try {
      const { name, balance } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Nome é obrigatório' });
      }

      const account = await Account.create(name, balance || 0);
      res.status(201).json(account);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao criar conta' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, balance } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Nome é obrigatório' });
      }

      // Converter ID de string para número
      const accountId = parseInt(id);
      if (isNaN(accountId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      const account = await Account.update(accountId, name, balance || 0);

      if (!account) {
        return res.status(404).json({ error: 'Conta não encontrada' });
      }

      res.json(account);
    } catch (error) {
      console.error('Erro ao editar conta:', error);
      res.status(500).json({ error: 'Erro ao editar conta' });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      // Converter ID de string para número
      const accountId = parseInt(id);
      if (isNaN(accountId)) {
        return res.status(400).json({ error: 'ID inválido' });
      }

      try {
        const deleted = await Account.delete(accountId);
        
        if (!deleted) {
          return res.status(404).json({ error: 'Conta não encontrada' });
        }

        res.json({ message: 'Conta excluída com sucesso' });
      } catch (error) {
        if (error.message.includes('transações associadas')) {
          return res.status(400).json({ error: error.message });
        }
        throw error;
      }
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      res.status(500).json({ error: 'Erro ao excluir conta' });
    }
  }
}

export default new AccountController();
