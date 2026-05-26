const express = require('express');
const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL, max: 5 });

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      text TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/notes', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, text FROM notes ORDER BY id DESC LIMIT 100'
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

app.post('/api/notes', async (req, res, next) => {
  const text = (req.body && req.body.text || '').toString().trim();
  if (!text || text.length > 500) {
    return res.status(400).json({ error: 'text must be 1..500 chars' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO notes (text) VALUES ($1) RETURNING id, text',
      [text]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    next(e);
  }
});

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'internal error' });
});

const PORT = parseInt(process.env.PORT || '8000', 10);

init()
  .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`listening on ${PORT}`)))
  .catch((e) => {
    console.error('init failed', e);
    process.exit(1);
  });
