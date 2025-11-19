const { Exame } = require('../models');
const { Op } = require('sequelize');

// Get all exames for user
exports.getExames = async (req, res, next) => {
  try {
    const exames = await Exame.findAll({
      where: { userId: req.user.id },
      order: [['data', 'DESC']]
    });

    res.json({ exames });
  } catch (error) {
    next(error);
  }
};

// Get single exame
exports.getExame = async (req, res, next) => {
  try {
    const exame = await Exame.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exame) {
      return res.status(404).json({ error: 'Exame não encontrado' });
    }

    res.json({ exame });
  } catch (error) {
    next(error);
  }
};

// Create exame
exports.createExame = async (req, res, next) => {
  try {
    const { tipo, data, local, medico, observacoes, status } = req.body;

    const exame = await Exame.create({
      userId: req.user.id,
      tipo,
      data,
      local,
      medico,
      observacoes,
      status: status || 'pendente'
    });

    res.status(201).json({
      message: 'Exame cadastrado com sucesso',
      exame
    });
  } catch (error) {
    next(error);
  }
};

// Update exame
exports.updateExame = async (req, res, next) => {
  try {
    const exame = await Exame.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exame) {
      return res.status(404).json({ error: 'Exame não encontrado' });
    }

    const { tipo, data, local, medico, observacoes, status } = req.body;

    await exame.update({
      tipo: tipo !== undefined ? tipo : exame.tipo,
      data: data !== undefined ? data : exame.data,
      local: local !== undefined ? local : exame.local,
      medico: medico !== undefined ? medico : exame.medico,
      observacoes: observacoes !== undefined ? observacoes : exame.observacoes,
      status: status !== undefined ? status : exame.status
    });

    res.json({
      message: 'Exame atualizado com sucesso',
      exame
    });
  } catch (error) {
    next(error);
  }
};

// Delete exame
exports.deleteExame = async (req, res, next) => {
  try {
    const exame = await Exame.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!exame) {
      return res.status(404).json({ error: 'Exame não encontrado' });
    }

    await exame.destroy();

    res.json({
      message: 'Exame excluído com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

// Get upcoming exames
exports.getUpcomingExames = async (req, res, next) => {
  try {
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    const exames = await Exame.findAll({
      where: {
        userId: req.user.id,
        status: 'pendente',
        data: {
          [Op.between]: [today, threeDaysFromNow]
        }
      },
      order: [['data', 'ASC']]
    });

    res.json({ exames });
  } catch (error) {
    next(error);
  }
};

