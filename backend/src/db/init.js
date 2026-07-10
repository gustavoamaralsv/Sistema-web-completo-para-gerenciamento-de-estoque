const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', '..', 'database', 'estoque.db');
const SCHEMA_PATH = path.join(__dirname, '..', '..', 'database', 'schema.sql');
const SEED_PATH = path.join(__dirname, '..', '..', 'database', 'seed.sql');

if (fs.existsSync(DB_PATH)) {
  try {
    fs.unlinkSync(DB_PATH);
    console.log('Banco existente removido.');
  } catch (err) {
    if (err.code === 'EBUSY' || err.code === 'EPERM') {
      console.error('Erro: o arquivo do banco de dados está em uso pelo servidor.');
      console.error('Pare o servidor backend (Ctrl+C no terminal onde ele roda) e execute este script novamente.');
      process.exit(1);
    }
    throw err;
  }
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);
console.log('Schema criado.');

const seed = fs.readFileSync(SEED_PATH, 'utf8');
db.exec(seed);
console.log('Dados de exemplo inseridos.');

db.close();
console.log('Banco de dados inicializado com sucesso em:', DB_PATH);
