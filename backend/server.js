const express = require('express');
const cors = require('cors');
// Carrega dotenv no início caso o servidor seja rodado de forma isolada
require('dotenv').config();
const pool = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// Rota de Cadastro de Parceiro
app.post('/api/parceiros', async (req, res) => {
  const { cnpj, razao_social, nome_fantasia, telefone, email, endereco } = req.body;

  // Validação básica de campos obrigatórios
  if (!cnpj || !razao_social) {
    return res.status(400).json({ error: 'CNPJ e Razão Social são campos obrigatórios.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO parceiros (cnpj, razao_social, nome_fantasia, telefone, email, endereco) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [cnpj, razao_social, nome_fantasia, telefone, email, endereco]
    );
    res.status(201).json({ message: 'Parceiro cadastrado com sucesso!', data: result.rows[0] });
  } catch (err) {
    console.error('Erro ao cadastrar parceiro no banco de dados:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'CNPJ já cadastrado.' });
    }
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
