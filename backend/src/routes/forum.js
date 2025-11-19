const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const forumController = require('../controllers/forumController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// Validation rules
const postValidation = [
  body('titulo').notEmpty().withMessage('Título é obrigatório'),
  body('conteudo').notEmpty().withMessage('Conteúdo é obrigatório')
];

const replyValidation = [
  body('conteudo').notEmpty().withMessage('Conteúdo da resposta é obrigatório')
];

// Routes
router.get('/', auth, forumController.getPosts);
router.get('/:id', auth, forumController.getPost);
router.post('/', auth, postValidation, validate, forumController.createPost);
router.post('/:id/reply', auth, replyValidation, validate, forumController.addReply);
router.post('/:id/like', auth, forumController.toggleLike);
router.delete('/:id', auth, forumController.deletePost);

module.exports = router;

