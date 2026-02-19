const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'antigravity.db');
const db = new Database(dbPath, { verbose: console.log });

console.log('Inicializando banco de dados em:', dbPath);

// Habilitar chaves estrangeiras
db.pragma('foreign_keys = ON');

const schema = `
-- Tabela de Usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user', -- 'Administrador' ou 'user'
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_cliente TEXT NOT NULL,
    cnpj_cliente TEXT UNIQUE,
    email_cliente TEXT,
    telefone_cliente TEXT,
    celular_cliente TEXT,
    endereco TEXT,
    numero TEXT,
    bairro TEXT,
    cidade TEXT,
    estado TEXT,
    cep TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Ordens de Serviço
CREATE TABLE IF NOT EXISTS ordens_servico (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    produto_equipamento TEXT,
    marca_equipamento TEXT,
    modelo_equipamento TEXT,
    numero_serie TEXT,
    tipo_equipamento TEXT,
    tipo TEXT DEFAULT 'Ordem de Serviço', -- Chamado, Ordem de Serviço
    descricao_problema TEXT NOT NULL,
    status TEXT DEFAULT 'Aberto', -- Aberto, Fechado, Em Andamento
    forma_de_pagamento TEXT,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_fechamento DATETIME,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- Tabela de Tarefas
CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    descricao TEXT NOT NULL,
    setor TEXT,
    prioridade TEXT, -- Baixa, Média, Alta
    atribuido_a INTEGER NOT NULL,
    usuario_criador INTEGER NOT NULL,
    status TEXT DEFAULT 'Aberta',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_conclusao DATETIME,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
    FOREIGN KEY (atribuido_a) REFERENCES usuarios(id) ON DELETE RESTRICT,
    FOREIGN KEY (usuario_criador) REFERENCES usuarios(id) ON DELETE RESTRICT
);

-- Tabela de Histórico de Tarefas
CREATE TABLE IF NOT EXISTS historico_tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tarefas(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
`;

db.exec(schema);

console.log('Banco de dados inicializado com sucesso!');
db.close();
