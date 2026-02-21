const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/candidates/register', async (req, res) => {
  const { regNo, fullName, password, programType } = req.body;

  if (!regNo || !fullName || !password) {
    return res.status(400).json({ ok: false });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO candidates (reg_no, full_name, password_hash, program_type) VALUES ($1, $2, $3, $4) RETURNING id, reg_no, full_name, program_type',
      [regNo, fullName, hash, programType || null]
    );

    res.status(201).json({ ok: true, candidate: result.rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/candidates/login', async (req, res) => {
  const { regNo, password, programType } = req.body;

  if (!regNo || !password) {
    return res.status(400).json({ ok: false });
  }

  try {
    const result = await pool.query(
      'SELECT id, reg_no, full_name, password_hash, program_type FROM candidates WHERE reg_no = $1 AND ($2::text IS NULL OR program_type = $2)',
      [regNo, programType || null]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ ok: false });
    }

    const candidate = result.rows[0];
    const match = await bcrypt.compare(password, candidate.password_hash);

    if (!match) {
      return res.status(401).json({ ok: false });
    }

    res.json({
      ok: true,
      candidate: {
        id: candidate.id,
        regNo: candidate.reg_no,
        fullName: candidate.full_name,
        programType: candidate.program_type
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ ok: false });
  }

  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false });
  }

  res.json({ ok: true });
});

app.get('/api/questions', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, label, ques_no, ans, opt1, opt2, opt3, opt4 FROM questions ORDER BY ques_no ASC'
    );
    res.json({ ok: true, questions: result.rows });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.get('/api/questions/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT id, label, ques_no, ans, opt1, opt2, opt3, opt4 FROM questions WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, message: 'Question not found' });
    }

    res.json({ ok: true, question: result.rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/questions', async (req, res) => {
  const { label, quesNo, ans, opt1, opt2, opt3, opt4 } = req.body;

  if (!label || !ans || !quesNo) {
    return res.status(400).json({ ok: false });
  }

  try {
    const result = await pool.query(
      'INSERT INTO questions (label, ques_no, ans, opt1, opt2, opt3, opt4) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, label, ques_no, ans, opt1, opt2, opt3, opt4',
      [label, quesNo, ans, opt1 || null, opt2 || null, opt3 || null, opt4 || null]
    );
    res.status(201).json({ ok: true, question: result.rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.put('/api/questions/:id', async (req, res) => {
  const { id } = req.params;
  const { label, quesNo, ans, opt1, opt2, opt3, opt4 } = req.body;

  if (!label || !ans || !quesNo) {
    return res.status(400).json({ ok: false, message: 'label, quesNo, and ans are required' });
  }

  try {
    const result = await pool.query(
      'UPDATE questions SET label = $1, ques_no = $2, ans = $3, opt1 = $4, opt2 = $5, opt3 = $6, opt4 = $7 WHERE id = $8 RETURNING id, label, ques_no, ans, opt1, opt2, opt3, opt4',
      [label, quesNo, ans, opt1 || null, opt2 || null, opt3 || null, opt4 || null, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ ok: false, message: 'Question not found' });
    }

    res.json({ ok: true, question: result.rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.delete('/api/questions/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM questions WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ ok: false, message: 'Question not found' });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/questions/bulk', async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const item of items) {
      const { label, quesNo, ans, opt1, opt2, opt3, opt4 } = item;

      if (!label || !ans || !quesNo) {
        continue;
      }

      await client.query(
        'INSERT INTO questions (label, ques_no, ans, opt1, opt2, opt3, opt4) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [label, quesNo, ans, opt1 || null, opt2 || null, opt3 || null, opt4 || null]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ ok: false });
  } finally {
    client.release();
  }
});

if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, 'build');
  app.use(express.static(buildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
