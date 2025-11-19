const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const exercicioController = require('../controllers/exercicioController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// Validation rules
const exercicioValidation = [
  body('tipo').notEmpty().withMessage('Tipo de exercício é obrigatório'),
  body('duracao').isInt({ min: 1 }).withMessage('Duração deve ser um número positivo'),
  body('intensidade').isIn(['leve', 'moderada', 'intensa']).withMessage('Intensidade inválida'),
  body('data').isISO8601().withMessage('Data inválida')
];

// Routes
router.get('/', auth, exercicioController.getExercicios);
router.get('/:id', auth, exercicioController.getExercicio);
router.post('/', auth, exercicioValidation, validate, exercicioController.createExercicio);
router.put('/:id', auth, exercicioController.updateExercicio);
router.delete('/:id', auth, exercicioController.deleteExercicio);

module.exports = router;

