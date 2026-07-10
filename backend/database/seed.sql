-- Dados de exemplo - Sistema de Estoque Almoxarife
-- Execute este arquivo para popular o banco com dados iniciais

INSERT OR IGNORE INTO categorias (nome, descricao) VALUES
  ('Limpeza', 'Produtos de limpeza e higiene'),
  ('Escritório', 'Material de escritório e papelaria'),
  ('Informática', 'Equipamentos e suprimentos de TI'),
  ('Ferramentas', 'Ferramentas e equipamentos de manutenção'),
  ('EPI', 'Equipamentos de proteção individual');

INSERT OR IGNORE INTO fornecedores (nome, telefone, email) VALUES
  ('Distribuidora ABC', '(35) 99111-2222', 'contato@distribuidoraabc.com.br'),
  ('Suprimentos Brasil', '(35) 98333-4444', 'vendas@suprimentosbrasil.com.br'),
  ('TecnoSuprimentos', '(35) 99555-6666', 'comercial@tecnosuprimentos.com.br'),
  ('Ferragens União', '(35) 98777-8888', 'vendas@ferragensuniao.com.br');

INSERT OR IGNORE INTO itens (nome, codigo, categoria_id, fornecedor_id, unidade_medida, quantidade, estoque_minimo, localizacao, preco_unitario, descricao) VALUES
  ('Detergente Neutro 500ml', 'LIMP-001', 1, 1, 'un', 24, 10, 'Prateleira A1', 2.50, 'Detergente neutro para limpeza geral'),
  ('Papel A4 (Resma 500fls)', 'ESCR-001', 2, 2, 'resma', 15, 5, 'Prateleira B2', 28.90, 'Papel sulfite A4 75g/m²'),
  ('Caneta Esferográfica Azul', 'ESCR-002', 2, 2, 'cx', 8, 3, 'Prateleira B1', 12.00, 'Caixa com 50 canetas'),
  ('Mouse USB', 'INFO-001', 3, 3, 'un', 6, 2, 'Armário C1', 35.00, 'Mouse USB óptico'),
  ('Cabo de Rede Cat6 (m)', 'INFO-002', 3, 3, 'm', 200, 50, 'Armário C2', 1.80, 'Cabo de rede categoria 6'),
  ('Chave de Fenda Philips', 'FERR-001', 4, 4, 'un', 5, 2, 'Prateleira D1', 18.50, 'Chave de fenda média'),
  ('Luvas de Segurança', 'EPI-001', 5, 1, 'par', 30, 15, 'Prateleira E1', 8.00, 'Luvas de proteção em couro'),
  ('Álcool 70% 1L', 'LIMP-002', 1, 1, 'un', 3, 8, 'Prateleira A2', 9.90, 'Álcool isopropílico 70%'),
  ('Teclado USB', 'INFO-003', 3, 3, 'un', 4, 2, 'Armário C1', 55.00, 'Teclado USB ABNT2'),
  ('Fita Adesiva Larga', 'ESCR-003', 2, 2, 'un', 12, 5, 'Prateleira B3', 3.50, 'Fita adesiva 45mm x 50m');

INSERT OR IGNORE INTO movimentacoes (item_id, tipo, quantidade, observacao) VALUES
  (1, 'entrada', 24, 'Compra inicial de estoque'),
  (2, 'entrada', 20, 'Compra inicial de estoque'),
  (2, 'saida', 5, 'Distribuição para setor administrativo'),
  (3, 'entrada', 10, 'Compra inicial de estoque'),
  (3, 'saida', 2, 'Distribuição para recepção'),
  (4, 'entrada', 6, 'Compra inicial de estoque'),
  (5, 'entrada', 200, 'Compra inicial - instalação de rede'),
  (6, 'entrada', 5, 'Compra inicial de estoque'),
  (7, 'entrada', 30, 'Compra inicial de EPIs'),
  (8, 'entrada', 12, 'Compra inicial de estoque'),
  (8, 'saida', 9, 'Uso na limpeza mensal'),
  (9, 'entrada', 4, 'Compra inicial de estoque'),
  (10, 'entrada', 12, 'Compra inicial de estoque');
