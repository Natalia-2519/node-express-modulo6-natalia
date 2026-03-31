// Validar email único
const validarEmailUnico = async (req, res, next) => {
  try {
    const { email } = req.body;
    const usuario = await require('./models/Usuario').findOne({ where: { email } });
    if (usuario) return res.status(400).json({ error: 'Email YA existe' });
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error validación' });
  }
};

// Log requests (todas las rutas)
const logRequests = (req, res, next) => {
  console.log(`${new Date().toISOString()} → ${req.method} ${req.path}`);
  next();
};

module.exports = { validarEmailUnico, logRequests };
