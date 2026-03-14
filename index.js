const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middleware para archivos estáticos (public/)
app.use(express.static(path.join(__dirname, 'public')));

// 2. Middleware de logging para la ruta /status
const logPath = path.join(__dirname, 'logs', 'log.txt');

app.use('/status', (req, res, next) => {
  const now = new Date();
  const logLine = `${now.toISOString()} - Ruta: ${req.method} ${req.originalUrl}\n`;
  
  fs.appendFile(logPath, logLine, (err) => {
    if (err) {
      console.error('Error al escribir en log.txt:', err);
    }
    next();
  });
});

// 3. Rutas públicas requeridas
app.get('/', (req, res) => {
  res.send(`
    <h1>Servidor Node + Express iniciado correctamente</h1>
    <p><a href="/status">Ver status de la API</a></p>
    <p><a href="/index.html">Ver contenido estático</a></p>
  `);
});

app.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// 4. Servidor escuchando
app.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
  console.log(`📁 Archivos estáticos en /public`);
  console.log(`📝 Logs en logs/log.txt`);
});

