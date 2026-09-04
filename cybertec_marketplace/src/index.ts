import app from './app';
import { env } from './config/env';
import database from './config/database';
import { initializeDatabase } from './config/bootstrap';
import fs from 'fs';
import path from 'path';

const PORT = env.PORT;

// Testa conexão com BD e popula se necessário
database
  .query('SELECT NOW()')
  .then(() => {
    console.log('✓ Conectado ao banco de dados');
    return initializeDatabase();
  })
  .then(() => {
    // Se chegou aqui, o banco já tá populado
    console.log('✓ Banco de dados inicializado');
  })
  .catch(async (error) => {
    // Se deu erro de "relation does not exist", tenta popular o banco
    if (error.code === '42P01') {
      console.log('⚠ Banco vazio, populando...');
      try {
        const sql = fs.readFileSync(path.join(__dirname, '../database.sql'), 'utf8');
        await database.query(sql);
        console.log('✓ Banco populado com sucesso');
      } catch (populateError) {
        console.error('✗ Erro ao popular banco:', populateError);
        process.exit(1);
      }
    } else {
      console.error('✗ Erro ao conectar ao banco de dados:', error);
      process.exit(1);
    }
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✓ Server rodando em http://localhost:${PORT}`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
    });
  })
  .catch((error) => {
    console.error('✗ Erro ao iniciar server:', error);
    process.exit(1);
  });