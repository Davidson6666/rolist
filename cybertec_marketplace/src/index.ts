import app from './app';
import { env } from './config/env';
import database from './config/database';
import { initializeDatabase } from './config/bootstrap';

const PORT = env.PORT;

// Testa conexão com BD
database
  .query('SELECT NOW()')
  .then(() => initializeDatabase())
  .then(() => {
    console.log('✓ Conectado ao banco de dados');

    app.listen(PORT, () => {
      console.log(`✓ Server rodando em http://localhost:${PORT}`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
    });
  })
  .catch((error) => {
    console.error('✗ Erro ao conectar ao banco de dados:', error);
    process.exit(1);
  });
