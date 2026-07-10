# Almoxarife – Sistema de Organização de Estoque

Sistema web completo para gerenciamento de estoque (almoxarife), desenvolvido como projeto avaliativo da disciplina **Programação II – 2026/01** da UEMG Unidade Passos pelo aluno Gustavo Amaral Silva.

---

## Tecnologias utilizadas

| Camada | Tecnologia |
|---|---|
| Front-end | React 19 + Vite + TailwindCSS v4 |
| Back-end | Node.js + Express |
| Banco de Dados | SQLite (via módulo nativo `node:sqlite`) |
| Comunicação | API REST + JSON |

---

## Funcionalidades principais

- **Dashboard** – indicadores em tempo real: total de itens, quantidade com estoque baixo, valor total em estoque, últimas movimentações e lista de itens em nível crítico.
- **Itens** – cadastro completo com código, categoria, fornecedor, unidade de medida, quantidade, estoque mínimo, localização no almoxarifado e preço unitário. Indicador visual de "estoque baixo" quando `quantidade ≤ estoque mínimo`. Busca por nome, código ou categoria.
- **Categorias** – CRUD de categorias para classificar itens.
- **Fornecedores** – CRUD de fornecedores com telefone e e-mail.
- **Movimentações** – registro de entradas e saídas de itens; a quantidade do item é atualizada automaticamente via transação. A exclusão de uma movimentação estorna o estoque.

---

## Estrutura do projeto

```
trabalho-amaral/
├── backend/
│   ├── database/
│   │   ├── schema.sql       # Criação das tabelas
│   │   └── seed.sql         # Dados de exemplo
│   ├── src/
│   │   ├── db/
│   │   │   ├── database.js  # Conexão SQLite
│   │   │   └── init.js      # Script de inicialização manual
│   │   ├── controllers/     # Lógica de negócio
│   │   ├── routes/          # Rotas da API
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Funções de acesso à API
│   │   ├── components/
│   │   │   ├── layout/      # Sidebar, Topbar, Layout
│   │   │   └── ui/          # Componentes reutilizáveis
│   │   ├── pages/           # Dashboard, Itens, Categorias, Fornecedores, Movimentações
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Pré-requisitos

- **Node.js** v22.5.0 ou superior (o módulo `node:sqlite` requer Node ≥ 22.5)
- **npm** v9 ou superior

---

## Como executar

### 1. Banco de dados

O banco SQLite é criado automaticamente na primeira execução do servidor. Para recriar do zero (apaga e recria com dados de exemplo):

```bash
cd backend
npm run db:init
```

### 2. Back-end

```bash
cd backend
npm install
npm start
```

O servidor iniciará em **http://localhost:3001**.

Para desenvolvimento com reinício automático:

```bash
npm run dev
```

### 3. Front-end

```bash
cd frontend
npm install
npm run dev
```

O front-end iniciará em **http://localhost:5173**.

> O Vite está configurado com proxy: todas as chamadas para `/api` são redirecionadas para `http://localhost:3001`, portanto não há problema de CORS em desenvolvimento.

---

## Endpoints da API

### Categorias

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/categorias/listar` | Lista todas as categorias |
| GET | `/api/categorias/buscar/:id` | Retorna uma categoria pelo ID |
| POST | `/api/categorias/salvar` | Cadastra uma nova categoria |
| PUT | `/api/categorias/editar/:id` | Atualiza uma categoria existente |
| DELETE | `/api/categorias/deletar/:id` | Exclui uma categoria |

**Exemplo de requisição – POST `/api/categorias/salvar`:**
```json
{
  "nome": "Limpeza",
  "descricao": "Produtos de limpeza e higiene"
}
```

---

### Fornecedores

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/fornecedores/listar` | Lista todos os fornecedores |
| GET | `/api/fornecedores/buscar/:id` | Retorna um fornecedor pelo ID |
| POST | `/api/fornecedores/salvar` | Cadastra um novo fornecedor |
| PUT | `/api/fornecedores/editar/:id` | Atualiza um fornecedor existente |
| DELETE | `/api/fornecedores/deletar/:id` | Exclui um fornecedor |

**Exemplo de requisição – POST `/api/fornecedores/salvar`:**
```json
{
  "nome": "Distribuidora ABC",
  "telefone": "(35) 99111-2222",
  "email": "contato@distribuidoraabc.com.br"
}
```

---

### Itens

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/itens/listar` | Lista todos os itens com categoria e fornecedor |
| GET | `/api/itens/buscar/:id` | Retorna um item pelo ID |
| POST | `/api/itens/salvar` | Cadastra um novo item |
| PUT | `/api/itens/editar/:id` | Atualiza um item existente |
| DELETE | `/api/itens/deletar/:id` | Exclui um item (e suas movimentações) |

**Exemplo de requisição – POST `/api/itens/salvar`:**
```json
{
  "nome": "Papel A4",
  "codigo": "ESCR-001",
  "categoria_id": 2,
  "fornecedor_id": 1,
  "unidade_medida": "resma",
  "quantidade": 15,
  "estoque_minimo": 5,
  "localizacao": "Prateleira B2",
  "preco_unitario": 28.90,
  "descricao": "Papel sulfite A4 75g/m²"
}
```

---

### Movimentações

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/movimentacoes/listar` | Lista as últimas 200 movimentações |
| GET | `/api/movimentacoes/buscar/:id` | Retorna uma movimentação pelo ID |
| POST | `/api/movimentacoes/salvar` | Registra entrada ou saída (atualiza estoque do item) |
| DELETE | `/api/movimentacoes/deletar/:id` | Exclui movimentação (estorna estoque do item) |

**Exemplo de requisição – POST `/api/movimentacoes/salvar`:**
```json
{
  "item_id": 2,
  "tipo": "saida",
  "quantidade": 3,
  "data": "2026-07-09 10:30:00",
  "observacao": "Distribuição para setor administrativo"
}
```

> **Regra de negócio:** em saídas, o sistema valida se há estoque suficiente. Caso contrário, retorna erro 400.

---

### Dashboard

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/dashboard/resumo` | Retorna indicadores gerais e listas de resumo |

**Exemplo de resposta:**
```json
{
  "totalItens": 10,
  "estoqueBaixo": 1,
  "valorTotal": 1783.70,
  "totalCategorias": 5,
  "totalFornecedores": 4,
  "ultimasMovimentacoes": [...],
  "itensBaixoEstoque": [...]
}
```

---

## Banco de dados – dump de estrutura

O arquivo `backend/database/schema.sql` contém a criação de todas as tabelas e pode ser usado para recriar o banco do zero. O arquivo `backend/database/seed.sql` contém dados de exemplo para popular o banco inicial.

Execute `npm run db:init` na pasta `backend/` para apagar e recriar o banco com os dados de exemplo.
