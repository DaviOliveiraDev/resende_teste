const express = require('express');
const cors = require('cors');
const atendimentosRouter = require('./routes/atendimentos');
const atendimentosController = require('./controllers/atendimentosController');

const app = express();
const PORT = 3001;

// Enable CORS for http://localhost:5173
app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// Routes
// Mount atendimentos router (which handles GET / and GET /metricas)
app.use('/api/atendimentos', atendimentosRouter);

// Mount metrics directly to /api/metricas for a clean separation of concerns
app.get('/api/metricas', atendimentosController.getMetricas);

// 404 handler for unrecognized routes
app.use((req, res, next) => {
  res.status(404).json({ error: 'Recurso não encontrado.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Erro global no servidor:', err);
  res.status(500).json({ error: 'Ocorreu um erro interno no servidor.' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Servidor Express rodando na porta ${PORT}`);
});
