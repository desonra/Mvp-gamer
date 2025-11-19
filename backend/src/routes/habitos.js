const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const habitoController = require('../controllers/habitoController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// Validation rules
const habitoValidation = [
  body('nome').notEmpty().withMessage('Nome do hábito é obrigatório'),
  body('categoria').notEmpty().withMessage('Categoria é obrigatória'),
  body('frequencia').notEmpty().withMessage('Frequência é obrigatória')
];

// Routes
router.get('/', auth, habitoController.getHabitos);
router.get('/:id', auth, habitoController.getHabito);
router.post('/', auth, habitoValidation, validate, habitoController.createHabito);
router.put('/:id', auth, habitoController.updateHabito);
router.post('/:id/complete', auth, habitoController.markHabitoCompleted);
router.delete('/:id', auth, habitoController.deleteHabito);

module.exports = router;

