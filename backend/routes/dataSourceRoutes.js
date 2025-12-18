const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });

router.post('/test-connection', async (req, res) => {
  try {
    const { type, host, port, database, username, password } = req.body;
    
    if (type === 'mysql') {
      const connection = await mysql.createConnection({
        host,
        port,
        user: username,
        password,
        database
      });
      await connection.end();
      res.json({ success: true, message: 'MySQL connection successful' });
    } else {
      res.status(400).json({ success: false, message: 'Unsupported data source type' });
    }
  } catch (error) {
    console.error('Connection test error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/upload-excel', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const workbook = xlsx.readFile(req.file.path);
    const sheetNames = workbook.SheetNames;
    
    const result = {
      success: true,
      filename: req.file.originalname,
      filepath: req.file.path,
      sheets: sheetNames
    };
    
    res.json(result);
  } catch (error) {
    console.error('Excel upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/get-tables', async (req, res) => {
  try {
    const { type, host, port, database, username, password, filepath } = req.body;
    
    if (type === 'mysql') {
      const connection = await mysql.createConnection({
        host,
        port,
        user: username,
        password,
        database
      });
      
      const [tables] = await connection.execute(`
        SELECT TABLE_NAME, TABLE_COMMENT 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_SCHEMA = ?
      `, [database]);
      
      await connection.end();
      
      res.json({ success: true, tables: tables.map(t => ({ name: t.TABLE_NAME, comment: t.TABLE_COMMENT })) });
    } else if (type === 'excel') {
      const workbook = xlsx.readFile(filepath);
      const sheets = workbook.SheetNames;
      
      res.json({ success: true, tables: sheets.map(s => ({ name: s, comment: '' })) });
    } else {
      res.status(400).json({ success: false, message: 'Unsupported data source type' });
    }
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/get-columns', async (req, res) => {
  try {
    const { type, host, port, database, username, password, table, filepath } = req.body;
    
    if (type === 'mysql') {
      const connection = await mysql.createConnection({
        host,
        port,
        user: username,
        password,
        database
      });
      
      const [columns] = await connection.execute(`
        SELECT COLUMN_NAME, DATA_TYPE, COLUMN_COMMENT 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      `, [database, table]);
      
      await connection.end();
      
      res.json({ success: true, columns: columns.map(c => ({ name: c.COLUMN_NAME, type: c.DATA_TYPE, comment: c.COLUMN_COMMENT })) });
    } else if (type === 'excel') {
      const workbook = xlsx.readFile(filepath);
      const worksheet = workbook.Sheets[table];
      const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length > 0) {
        const columns = jsonData[0].map((col, index) => ({
          name: col ? String(col) : `Column${index + 1}`,
          type: 'string',
          comment: ''
        }));
        res.json({ success: true, columns });
      } else {
        res.json({ success: true, columns: [] });
      }
    } else {
      res.status(400).json({ success: false, message: 'Unsupported data source type' });
    }
  } catch (error) {
    console.error('Get columns error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;