const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const client = new Client({
  connectionString: 'postgresql://cybertec_user:JPAHFfL9Di1SESFxCKnRp480QKAXFl6s@dpg-dadgailg1s2s73f4u41g-a.oregon-postgres.render.com/cybertec_marketplace'
});

async function seedDatabase() {
  try {
    await client.connect();
    console.log('✓ Conectado ao banco');

    const sql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');
    await client.query(sql);
    console.log('✓ Banco populado com sucesso!');
  } catch (error) {
    console.error('✗ Erro:', error.message);
  } finally {
    await client.end();
  }
}

seedDatabase();