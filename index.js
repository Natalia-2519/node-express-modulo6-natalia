const express = require('express');
require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;

const sequelize = require('./config/database');
const Usuario = require('./models/Usuario');
const Historial = require('./models/Historial');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// RELACIONES
Usuario.hasMany(Historial, { foreignKey: 'usuarioId', as: 'historial' });
Historial.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

const logErrorTransaccion = async (mensaje) => {
  try {
    await fs.mkdir(path.join(__dirname, 'logs'), { recursive: true });
    await fs.appendFile(path.join(__dirname, 'logs', 'transacciones.log'), `${new Date().toISOString()} - ${mensaje}\n`);
  } catch (err) {
    console.error('Error log:', err);
  }
};

// 🏠 HOME
app.get('/', (req, res) => {
  res.send(`
    <h1>🚀 MÓDULO 7 - Node + Sequelize</h1>
    <p><a href="/usuarios">👥 Usuarios (CRUD)</a></p>
    <p><a href="/usuarios-con-historial">📊 Usuarios + Historial</a></p>
    <p><a href="/transaccion">🔬 Transacciones</a></p>
  `);
});

// 👥 CRUD USUARIOS
app.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await Usuario.findAll();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/usuarios', async (req, res) => {
  try {
    const usuario = await Usuario.create(req.body);
    res.status(201).json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'No encontrado' });
    await usuario.update(req.body);
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/usuarios/:id', async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'No encontrado' });
    await usuario.destroy();
    res.json({ message: 'Eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 📊 USUARIOS + HISTORIAL (Lección 6)
app.get('/usuarios-con-historial', async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      include: [{ model: Historial, as: 'historial' }]
    });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 🔬 TRANSACCIONES (Lección 4)
app.get('/transaccion', (req, res) => {
  res.send(`
    <h1>🔬 TRANSACCIONALIDAD</h1>
    <h3>✅ ÉXITO</h3>
    <form method="POST" action="/transaccion">
      Nombre: <input name="nombre" value="Ana OK"><br>
      Email: <input name="email" value="ana-ok@test.com"><br>
      Saldo: <input name="saldo" value="1000"><br>
      <button style="background:green;color:white">🚀 ÉXITO</button>
    </form>
    <h3>❌ ROLLBACK</h3>
    <form method="POST" action="/transaccion">
      Nombre: <input name="nombre" value="Ana FAIL"><br>
      Email: <input name="email" value="fail@test.com"><br>
      <input type="hidden" name="forzarError" value="true">
      <button style="background:red;color:white">💥 FAIL</button>
    </form>
    <p><a href="/usuarios">Ver BD</a>
  `);
});

app.post('/transaccion', async (req, res) => {
  try {
    const resultado = await sequelize.transaction(async (t) => {
      const { nombre, email, saldo = 0, forzarError = false } = req.body;

      const usuario = await Usuario.create({ nombre, email, saldo: parseFloat(saldo) }, { transaction: t });

      if (forzarError) throw new Error('🔥 Error forzado - ROLLBACK');

      // 2da acción: Historial
      await Historial.create({
        usuarioId: usuario.id,
        accion: 'Usuario creado exitosamente'
      }, { transaction: t });

      return { usuario, historial: true };
    });

    res.status(201).json({ message: '✅ Transacción OK', data: resultado });
  } catch (error) {
    await logErrorTransaccion(error.message);
    res.status(500).json({ message: '❌ Rollback automático', error: error.message });
  }
});

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión BD OK');
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados (Usuario + Historial)');
    console.log(`🚀 http://localhost:${PORT}`);
  } catch (error) {
    console.error('❌ Error BD:', error.message);
  }
});