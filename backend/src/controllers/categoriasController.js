const { getDb } = require('../db/database');

function listar(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM categorias ORDER BY nome ASC').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function buscar(req, res) {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM categorias WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function salvar(req, res) {
  try {
    const { nome, descricao } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    }
    const db = getDb();
    const stmt = db.prepare('INSERT INTO categorias (nome, descricao) VALUES (?, ?)');
    const result = stmt.run(nome.trim(), descricao || null);
    const nova = db.prepare('SELECT * FROM categorias WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(nova);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ erro: 'Já existe uma categoria com esse nome.' });
    }
    res.status(500).json({ erro: err.message });
  }
}

function editar(req, res) {
  try {
    const { nome, descricao } = req.body;
    if (!nome || !nome.trim()) {
      return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id FROM categorias WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Categoria não encontrada.' });

    db.prepare('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?')
      .run(nome.trim(), descricao || null, req.params.id);
    const atualizada = db.prepare('SELECT * FROM categorias WHERE id = ?').get(req.params.id);
    res.json(atualizada);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ erro: 'Já existe uma categoria com esse nome.' });
    }
    res.status(500).json({ erro: err.message });
  }
}

function deletar(req, res) {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM categorias WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Categoria não encontrada.' });

    db.prepare('DELETE FROM categorias WHERE id = ?').run(req.params.id);
    res.json({ mensagem: 'Categoria excluída com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, salvar, editar, deletar };
