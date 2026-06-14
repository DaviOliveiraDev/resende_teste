const express = require('express');
const router = express.Router();
const atendimentosController = require('../controllers/atendimentosController');

// Define routes as requested in the project description
router.get('/', atendimentosController.getAtendimentos);
router.get('/metricas', atendimentosController.getMetricas);

module.exports = router;
