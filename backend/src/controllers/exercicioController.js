const { Exercicio } = require('../models');

// Get all exercicios for user
exports.getExercicios = async (req, res, next) => {
  try {
    const exercicios = await Exercicio.findAll({
      where: { userId: req.user.id },
      order: [['data', 'DESC']]
    });

    res.json({ exercicios });
  } catch (error) {
    next(error);
  }
};

// Get single exercicio
exports.getExercicio = async (req, res, next) => {
  try {
    const exercicio = await Exercicio.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exercicio) {
      return res.status(404).json({ error: 'Exercício não encontrado' });
    }

    res.json({ exercicio });
  } catch (error) {
    next(error);
  }
};

// Create exercicio
exports.createExercicio = async (req, res, next) => {
  try {
    const { tipo, duracao, intensidade, calorias, data, observacoes } = req.body;

    const exercicio = await Exercicio.create({
      userId: req.user.id,
      tipo,
      duracao,
      intensidade,
      calorias,
      data,
      observacoes
    });

    res.status(201).json({
      message: 'Exercício cadastrado com sucesso',
      exercicio
    });
  } catch (error) {
    next(error);
  }
};

// Update exercicio
exports.updateExercicio = async (req, res, next) => {
  try {
    const exercicio = await Exercicio.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exercicio) {
      return res.status(404).json({ error: 'Exercício não encontrado' });
    }

    const { tipo, duracao, intensidade, calorias, data, observacoes } = req.body;

    await exercicio.update({
      tipo: tipo !== undefined ? tipo : exercicio.tipo,
      duracao: duracao !== undefined ? duracao : exercicio.duracao,
      intensidade: intensidade !== undefined ? intensidade : exercicio.intensidade,
      calorias: calorias !== undefined ? calorias : exercicio.calorias,
      data: data !== undefined ? data : exercicio.data,
      observacoes: observacoes !== undefined ? observacoes : exercicio.observacoes
    });

    res.json({
      message: 'Exercício atualizado com sucesso',
      exercicio
    });
  } catch (error) {
    next(error);
  }
};

// Delete exercicio
exports.deleteExercicio = async (req, res, next) => {
  try {
    const exercicio = await Exercicio.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exercicio) {
      return res.status(404).json({ error: 'Exercício não encontrado' });
    }

    await exercicio.destroy();

    res.json({
      message: 'Exercício excluído com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

