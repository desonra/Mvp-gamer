const { User } = require('../models');

// Get user profile
exports.getProfile = async (req, res, next) => {
  try {
    res.json({
      user: req.user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { displayName, idade, peso, altura, objetivo } = req.body;

    const updateData = {};
    if (displayName !== undefined) updateData.displayName = displayName;
    if (idade !== undefined) updateData.idade = idade;
    if (peso !== undefined) updateData.peso = peso;
    if (altura !== undefined) updateData.altura = altura;
    if (objetivo !== undefined) updateData.objetivo = objetivo;

    await req.user.update(updateData);

    res.json({
      message: 'Perfil atualizado com sucesso',
      user: req.user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// Delete user account
exports.deleteAccount = async (req, res, next) => {
  try {
    await req.user.update({ isActive: false });

    res.json({
      message: 'Conta desativada com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

