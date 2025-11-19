const { ForumPost, User } = require('../models');

// Get all forum posts
exports.getPosts = async (req, res, next) => {
  try {
    const posts = await ForumPost.findAll({
      order: [['createdAt', 'DESC']],
      include: [{
        model: User,
        attributes: ['id', 'displayName']
      }]
    });

    res.json({ posts });
  } catch (error) {
    next(error);
  }
};

// Get single post
exports.getPost = async (req, res, next) => {
  try {
    const post = await ForumPost.findByPk(req.params.id, {
      include: [{
        model: User,
        attributes: ['id', 'displayName']
      }]
    });

    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
};

// Create post
exports.createPost = async (req, res, next) => {
  try {
    const { titulo, conteudo, categoria, anonimo } = req.body;

    const post = await ForumPost.create({
      userId: req.user.id,
      titulo,
      conteudo,
      categoria: categoria || 'geral',
      anonimo: anonimo || false,
      autorNome: anonimo ? 'Anônimo' : req.user.displayName,
      likes: [],
      respostas: []
    });

    res.status(201).json({
      message: 'Post criado com sucesso',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Add reply to post
exports.addReply = async (req, res, next) => {
  try {
    const post = await ForumPost.findByPk(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }

    const { conteudo } = req.body;

    const resposta = {
      userId: req.user.id,
      autorNome: req.user.displayName,
      conteudo,
      createdAt: new Date().toISOString()
    };

    const respostas = [...(post.respostas || []), resposta];
    await post.update({ respostas });

    res.json({
      message: 'Resposta adicionada com sucesso',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Toggle like on post
exports.toggleLike = async (req, res, next) => {
  try {
    const post = await ForumPost.findByPk(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado' });
    }

    const likes = post.likes || [];
    const userIndex = likes.indexOf(req.user.id);

    if (userIndex > -1) {
      // Remove like
      likes.splice(userIndex, 1);
    } else {
      // Add like
      likes.push(req.user.id);
    }

    await post.update({ likes });

    res.json({
      message: 'Like atualizado com sucesso',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Delete post (only author can delete)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post não encontrado ou você não tem permissão' });
    }

    await post.destroy();

    res.json({
      message: 'Post excluído com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

