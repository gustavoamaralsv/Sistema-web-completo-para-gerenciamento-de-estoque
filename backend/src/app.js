const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/fornecedores', require('./routes/fornecedores'));
app.use('/api/itens', require('./routes/itens'));
app.use('/api/movimentacoes', require('./routes/movimentacoes'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

module.exports = app;
