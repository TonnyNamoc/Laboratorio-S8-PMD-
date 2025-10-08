// index.js
// Laboratorio S8 - Backend Express + JWT listo para Render

require('dotenv').config(); // En Render las variables vienen del panel; esto no afecta si no hay .env

const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// Variables de entorno
const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'Laboratorio S8';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// --- Rutas públicas ---
app.get('/', (req, res) => {
  res.json({
    app: APP_NAME,
    status: 'ok',
    message: 'Servidor Node.js listo para Render',
    time: new Date().toISOString(),
  });
});

// Generar token (demo). En un caso real, valida credenciales antes de emitir el token.
app.post('/token', (req, res) => {
  const { user = 'demo-user' } = req.body || {};
  try {
    const token = jwt.sign(
      { sub: user },       // subject
      JWT_SECRET,
      { expiresIn: '1h' }  // expira en 1 hora
    );
    res.json({ token, expiresIn: '1h' });
  } catch (err) {
    console.error('Error firmando token:', err);
    res.status(500).json({ error: 'No se pudo generar el token' });
  }
});

// --- Middleware de autenticación ---
function auth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: 'Token requerido (Bearer <token>)' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload.sub;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

// --- Rutas protegidas ---
app.get('/secure', auth, (req, res) => {
  res.json({
    message: `Hola ${req.user}, accediste a /secure con un JWT válido.`,
    at: new Date().toISOString(),
  });
});

// Fallback 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Arranque del servidor
app.listen(PORT, () => {
  console.log(`[${APP_NAME}] Escuchando en puerto ${PORT}`);
});
