const { getDb } = require('../db/database');

const SELECT_COMPLETO = `
  SELECT i.*,
    c.nome AS categoria_nome,
    f.nome AS fornecedor_nome
  FROM itens i
  LEFT JOIN categorias c ON i.categoria_id = c.id
  LEFT JOIN fornecedores f ON i.fornecedor_id = f.id
`;

function listar(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare(`${SELECT_COMPLETO} ORDER BY i.nome ASC`).all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function buscar(req, res) {
  try {
    const db = getDb();
    const row = db.prepare(`${SELECT_COMPLETO} WHERE i.id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ erro: 'Item não encontrado.' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function salvar(req, res) {
  try {
    const { nome, codigo, categoria_id, fornecedor_id, unidade_medida, quantidade, estoque_minimo, localizacao, preco_unitario, descricao } = req.body;

    if (!nome || !nome.trim()) return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    if (!codigo || !codigo.trim()) return res.status(400).json({ erro: 'O campo "código" é obrigatório.' });

    const db = getDb();

    if (categoria_id) {
      const cat = db.prepare('SELECT id FROM categorias WHERE id = ?').get(categoria_id);
      if (!cat) return res.status(400).json({ erro: 'Categoria informada não existe.' });
    }
    if (fornecedor_id) {
      const forn = db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(fornecedor_id);
      if (!forn) return res.status(400).json({ erro: 'Fornecedor informado não existe.' });
    }

    const stmt = db.prepare(`
      INSERT INTO itens (nome, codigo, categoria_id, fornecedor_id, unidade_medida, quantidade, estoque_minimo, localizacao, preco_unitario, descricao)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      nome.trim(),
      codigo.trim().toUpperCase(),
      categoria_id || null,
      fornecedor_id || null,
      unidade_medida || 'un',
      Number(quantidade) || 0,
      Number(estoque_minimo) || 0,
      localizacao || null,
      Number(preco_unitario) || 0,
      descricao || null
    );
    const novo = db.prepare(`${SELECT_COMPLETO} WHERE i.id = ?`).get(result.lastInsertRowid);
    res.status(201).json(novo);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ erro: 'Já existe um item com esse código.' });
    }
    res.status(500).json({ erro: err.message });
  }
}

function editar(req, res) {
  try {
    const { nome, codigo, categoria_id, fornecedor_id, unidade_medida, quantidade, estoque_minimo, localizacao, preco_unitario, descricao } = req.body;

    if (!nome || !nome.trim()) return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
    if (!codigo || !codigo.trim()) return res.status(400).json({ erro: 'O campo "código" é obrigatório.' });

    const db = getDb();
    const existing = db.prepare('SELECT id FROM itens WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Item não encontrado.' });

    if (categoria_id) {
      const cat = db.prepare('SELECT id FROM categorias WHERE id = ?').get(categoria_id);
      if (!cat) return res.status(400).json({ erro: 'Categoria informada não existe.' });
    }
    if (fornecedor_id) {
      const forn = db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(fornecedor_id);
      if (!forn) return res.status(400).json({ erro: 'Fornecedor informado não existe.' });
    }

    db.prepare(`
      UPDATE itens SET nome = ?, codigo = ?, categoria_id = ?, fornecedor_id = ?, unidade_medida = ?,
        quantidade = ?, estoque_minimo = ?, localizacao = ?, preco_unitario = ?, descricao = ?
      WHERE id = ?
    `).run(
      nome.trim(),
      codigo.trim().toUpperCase(),
      categoria_id || null,
      fornecedor_id || null,
      unidade_medida || 'un',
      Number(quantidade) || 0,
      Number(estoque_minimo) || 0,
      localizacao || null,
      Number(preco_unitario) || 0,
      descricao || null,
      req.params.id
    );
    const atualizado = db.prepare(`${SELECT_COMPLETO} WHERE i.id = ?`).get(req.params.id);
    res.json(atualizado);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ erro: 'Já existe um item com esse código.' });
    }
    res.status(500).json({ erro: err.message });
  }
}

function deletar(req, res) {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM itens WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Item não encontrado.' });

    db.prepare('DELETE FROM itens WHERE id = ?').run(req.params.id);
    res.json({ mensagem: 'Item excluído com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, salvar, editar, deletar };
