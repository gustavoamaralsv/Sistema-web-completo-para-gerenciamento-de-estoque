const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', '..', 'database', 'estoque.db');
const SCHEMA_PATH = path.join(__dirname, '..', '..', 'database', 'schema.sql');
const SEED_PATH = path.join(__dirname, '..', '..', 'database', 'seed.sql');

let db;

function getDb() {
  if (!db) {
    const isNew = !fs.existsSync(DB_PATH);
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');

    if (isNew) {
      initializeDb(db);
    }
  }
  return db;
}

function initializeDb(database) {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  database.exec(schema);

  const seed = fs.readFileSync(SEED_PATH, 'utf8');
  database.exec(seed);

  console.log('Banco de dados inicializado com sucesso.');
}

module.exports = { getDb };
