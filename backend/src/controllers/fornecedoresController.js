const { getDb } = require('../db/database');

function listar(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM fornecedores ORDER BY nome ASC').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function buscar(req, res) {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM fornecedores WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function salvar(req, res) {
  try {
    const { nome, telefone, email } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    }
    const db = getDb();
    const stmt = db.prepare('INSERT INTO fornecedores (nome, telefone, email) VALUES (?, ?, ?)');
    const result = stmt.run(nome.trim(), telefone || null, email || null);
    const novo = db.prepare('SELECT * FROM fornecedores WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(novo);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function editar(req, res) {
  try {
    const { nome, telefone, email } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });

    db.prepare('UPDATE fornecedores SET nome = ?, telefone = ?, email = ? WHERE id = ?')
      .run(nome.trim(), telefone || null, email || null, req.params.id);
    const atualizado = db.prepare('SELECT * FROM fornecedores WHERE id = ?').get(req.params.id);
    res.json(atualizado);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function deletar(req, res) {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });

    db.prepare('DELETE FROM fornecedores WHERE id = ?').run(req.params.id);
    res.json({ mensagem: 'Fornecedor excluído com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, salvar, editar, deletar };
