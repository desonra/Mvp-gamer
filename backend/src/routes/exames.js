const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const exameController = require('../controllers/exameController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// Validation rules
const exameValidation = [
  body('tipo').notEmpty().withMessage('Tipo de exame é obrigatório'),
  body('data').isISO8601().withMessage('Data inválida')
];

// Routes
router.get('/', auth, exameController.getExames);
router.get('/upcoming', auth, exameController.getUpcomingExames);
router.get('/:id', auth, exameController.getExame);
router.post('/', auth, exameValidation, validate, exameController.createExame);
router.put('/:id', auth, exameController.updateExame);
router.delete('/:id', auth, exameController.deleteExame);

module.exports = router;

