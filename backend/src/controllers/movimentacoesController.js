const { getDb } = require('../db/database');

const SELECT_COMPLETO = `
  SELECT m.*, i.nome AS item_nome, i.codigo AS item_codigo, i.unidade_medida
  FROM movimentacoes m
  JOIN itens i ON m.item_id = i.id
`;

function listar(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare(`${SELECT_COMPLETO} ORDER BY m.data DESC LIMIT 200`).all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function buscar(req, res) {
  try {
    const db = getDb();
    const row = db.prepare(`${SELECT_COMPLETO} WHERE m.id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function salvar(req, res) {
  try {
    const { item_id, tipo, quantidade, data, observacao } = req.body;

    if (!item_id) return res.status(400).json({ erro: 'O campo "item_id" é obrigatório.' });
    if (!tipo || !['entrada', 'saida'].includes(tipo)) {
      return res.status(400).json({ erro: 'O campo "tipo" deve ser "entrada" ou "saida".' });
    }
    if (!quantidade || Number(quantidade) <= 0) {
      return res.status(400).json({ erro: 'A quantidade deve ser maior que zero.' });
    }

    const db = getDb();
    const item = db.prepare('SELECT id, quantidade FROM itens WHERE id = ?').get(item_id);
    if (!item) return res.status(400).json({ erro: 'Item informado não existe.' });

    if (tipo === 'saida' && Number(quantidade) > item.quantidade) {
      return res.status(400).json({ erro: `Estoque insuficiente. Disponível: ${item.quantidade}.` });
    }

    db.exec('BEGIN');
    try {
      const result = db.prepare(
        'INSERT INTO movimentacoes (item_id, tipo, quantidade, data, observacao) VALUES (?, ?, ?, ?, ?)'
      ).run(
        item_id,
        tipo,
        Number(quantidade),
        data || new Date().toISOString().replace('T', ' ').slice(0, 19),
        observacao || null
      );

      const novaQtd = tipo === 'entrada'
        ? item.quantidade + Number(quantidade)
        : item.quantidade - Number(quantidade);

      db.prepare('UPDATE itens SET quantidade = ? WHERE id = ?').run(novaQtd, item_id);
      db.exec('COMMIT');

      const nova = db.prepare(`${SELECT_COMPLETO} WHERE m.id = ?`).get(result.lastInsertRowid);
      res.status(201).json(nova);
    } catch (err2) {
      db.exec('ROLLBACK');
      throw err2;
    }
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function deletar(req, res) {
  try {
    const db = getDb();
    const existing = db.prepare(`${SELECT_COMPLETO} WHERE m.id = ?`).get(req.params.id);
    if (!existing) return res.status(404).json({ erro: 'Movimentação não encontrada.' });

    db.exec('BEGIN');
    try {
      const item = db.prepare('SELECT id, quantidade FROM itens WHERE id = ?').get(existing.item_id);
      if (item) {
        const qtdEstorno = existing.tipo === 'entrada'
          ? item.quantidade - existing.quantidade
          : item.quantidade + existing.quantidade;
        db.prepare('UPDATE itens SET quantidade = ? WHERE id = ?').run(
          Math.max(0, qtdEstorno),
          item.id
        );
      }
      db.prepare('DELETE FROM movimentacoes WHERE id = ?').run(existing.id);
      db.exec('COMMIT');
    } catch (err2) {
      db.exec('ROLLBACK');
      throw err2;
    }

    res.json({ mensagem: 'Movimentação excluída e estoque estornado com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, salvar, deletar };
