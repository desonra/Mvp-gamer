const { Habito } = require('../models');

// Get all habitos for user
exports.getHabitos = async (req, res, next) => {
  try {
    const habitos = await Habito.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json({ habitos });
  } catch (error) {
    next(error);
  }
};

// Get single habito
exports.getHabito = async (req, res, next) => {
  try {
    const habito = await Habito.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!habito) {
      return res.status(404).json({ error: 'Hábito não encontrado' });
    }

    res.json({ habito });
  } catch (error) {
    next(error);
  }
};

// Create habito
exports.createHabito = async (req, res, next) => {
  try {
    const { 
      nome, 
      categoria, 
      frequencia, 
      meta,
      data,
      horasSono,
      qualidadeSono,
      aguaBebida,
      refeicoesBalanceadas,
      estressLevel,
      humorGeral,
      observacoes
    } = req.body;

    const habito = await Habito.create({
      userId: req.user.id,
      nome,
      categoria,
      frequencia,
      meta: meta || 30,
      progresso: 0,
      ativo: true,
      diasConcluidos: [],
      // Campos de bem-estar
      data,
      horasSono,
      qualidadeSono,
      aguaBebida,
      refeicoesBalanceadas,
      estressLevel,
      humorGeral,
      observacoes
    });

    res.status(201).json({
      message: 'Hábito cadastrado com sucesso',
      habito
    });
  } catch (error) {
    next(error);
  }
};

// Update habito
exports.updateHabito = async (req, res, next) => {
  try {
    const habito = await Habito.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!habito) {
      return res.status(404).json({ error: 'Hábito não encontrado' });
    }

    const { 
      nome, 
      categoria, 
      frequencia, 
      meta, 
      progresso, 
      ativo,
      data,
      horasSono,
      qualidadeSono,
      aguaBebida,
      refeicoesBalanceadas,
      estressLevel,
      humorGeral,
      observacoes
    } = req.body;

    await habito.update({
      nome: nome !== undefined ? nome : habito.nome,
      categoria: categoria !== undefined ? categoria : habito.categoria,
      frequencia: frequencia !== undefined ? frequencia : habito.frequencia,
      meta: meta !== undefined ? meta : habito.meta,
      progresso: progresso !== undefined ? progresso : habito.progresso,
      ativo: ativo !== undefined ? ativo : habito.ativo,
      data: data !== undefined ? data : habito.data,
      horasSono: horasSono !== undefined ? horasSono : habito.horasSono,
      qualidadeSono: qualidadeSono !== undefined ? qualidadeSono : habito.qualidadeSono,
      aguaBebida: aguaBebida !== undefined ? aguaBebida : habito.aguaBebida,
      refeicoesBalanceadas: refeicoesBalanceadas !== undefined ? refeicoesBalanceadas : habito.refeicoesBalanceadas,
      estressLevel: estressLevel !== undefined ? estressLevel : habito.estressLevel,
      humorGeral: humorGeral !== undefined ? humorGeral : habito.humorGeral,
      observacoes: observacoes !== undefined ? observacoes : habito.observacoes
    });

    res.json({
      message: 'Hábito atualizado com sucesso',
      habito
    });
  } catch (error) {
    next(error);
  }
};

// Mark habito as completed for today
exports.markHabitoCompleted = async (req, res, next) => {
  try {
    const habito = await Habito.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!habito) {
      return res.status(404).json({ error: 'Hábito não encontrado' });
    }

    const today = new Date().toISOString().split('T')[0];
    const diasConcluidos = habito.diasConcluidos || [];

    if (!diasConcluidos.includes(today)) {
      diasConcluidos.push(today);
      await habito.update({
        diasConcluidos,
        progresso: diasConcluidos.length
      });
    }

    res.json({
      message: 'Hábito marcado como concluído',
      habito
    });
  } catch (error) {
    next(error);
  }
};

// Delete habito
exports.deleteHabito = async (req, res, next) => {
  try {
    const habito = await Habito.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!habito) {
      return res.status(404).json({ error: 'Hábito não encontrado' });
    }

    await habito.destroy();

    res.json({
      message: 'Hábito excluído com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

