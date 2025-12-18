const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dataSourceRoutes = require('./routes/dataSourceRoutes');
const queryRoutes = require('./routes/queryRoutes');

app.use('/api/datasource', dataSourceRoutes);
app.use('/api/query', queryRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Report Platform Backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});