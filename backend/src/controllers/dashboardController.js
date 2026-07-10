const { getDb } = require('../db/database');

function resumo(req, res) {
  try {
    const db = getDb();

    const totalItens = db.prepare('SELECT COUNT(*) AS total FROM itens').get().total;
    const estoqueBaixo = db.prepare('SELECT COUNT(*) AS total FROM itens WHERE quantidade <= estoque_minimo').get().total;
    const valorTotal = db.prepare('SELECT COALESCE(SUM(quantidade * preco_unitario), 0) AS total FROM itens').get().total;
    const totalCategorias = db.prepare('SELECT COUNT(*) AS total FROM categorias').get().total;
    const totalFornecedores = db.prepare('SELECT COUNT(*) AS total FROM fornecedores').get().total;

    const ultimasMovimentacoes = db.prepare(`
      SELECT m.id, m.tipo, m.quantidade, m.data, m.observacao,
        i.nome AS item_nome, i.codigo AS item_codigo, i.unidade_medida
      FROM movimentacoes m
      JOIN itens i ON m.item_id = i.id
      ORDER BY m.data DESC
      LIMIT 10
    `).all();

    const itensBaixoEstoque = db.prepare(`
      SELECT i.id, i.nome, i.codigo, i.quantidade, i.estoque_minimo, i.unidade_medida,
        c.nome AS categoria_nome
      FROM itens i
      LEFT JOIN categorias c ON i.categoria_id = c.id
      WHERE i.quantidade <= i.estoque_minimo
      ORDER BY i.quantidade ASC
      LIMIT 10
    `).all();

    res.json({
      totalItens,
      estoqueBaixo,
      valorTotal,
      totalCategorias,
      totalFornecedores,
      ultimasMovimentacoes,
      itensBaixoEstoque,
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { resumo };
