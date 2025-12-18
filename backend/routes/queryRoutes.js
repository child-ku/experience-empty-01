const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const xlsx = require('xlsx');

router.post('/execute', async (req, res) => {
  try {
    const { type, host, port, database, username, password, query, filepath, sheet } = req.body;
    
    if (type === 'mysql') {
      const connection = await mysql.createConnection({
        host,
        port,
        user: username,
        password,
        database
      });
      
      const [results] = await connection.execute(query);
      await connection.end();
      
      res.json({ success: true, data: results });
    } else if (type === 'excel') {
      const workbook = xlsx.readFile(filepath);
      const worksheet = workbook.Sheets[sheet];
      const results = xlsx.utils.sheet_to_json(worksheet);
      
      res.json({ success: true, data: results });
    } else {
      res.status(400).json({ success: false, message: 'Unsupported data source type' });
    }
  } catch (error) {
    console.error('Query execution error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/preview', async (req, res) => {
  try {
    const { type, host, port, database, username, password, table, filepath, sheet } = req.body;
    
    if (type === 'mysql') {
      const connection = await mysql.createConnection({
        host,
        port,
        user: username,
        password,
        database
      });
      
      const [results] = await connection.execute(`SELECT * FROM ${table} LIMIT 100`);
      await connection.end();
      
      res.json({ success: true, data: results });
    } else if (type === 'excel') {
      const workbook = xlsx.readFile(filepath);
      const worksheet = workbook.Sheets[sheet || table];
      const results = xlsx.utils.sheet_to_json(worksheet).slice(0, 100);
      
      res.json({ success: true, data: results });
    } else {
      res.status(400).json({ success: false, message: 'Unsupported data source type' });
    }
  } catch (error) {
    console.error('Data preview error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;