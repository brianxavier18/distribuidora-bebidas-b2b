-- Script de Criação do Banco de Dados e Tabela de Parceiros

-- OBSERVAÇÃO: Caso ainda não possua o banco de dados criado, execute primeiro:
-- CREATE DATABASE distribuidora_db;

-- Conecte-se ao banco de dados distribuidora_db e execute o script abaixo:

CREATE TABLE IF NOT EXISTS parceiros (
    id SERIAL PRIMARY KEY,
    cnpj VARCHAR(18) UNIQUE NOT NULL,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255),
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
