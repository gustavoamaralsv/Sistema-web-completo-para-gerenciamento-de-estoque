const app = require('./app');
const { getDb } = require('./db/database');

const PORT = process.env.PORT || 3001;

getDb();

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
