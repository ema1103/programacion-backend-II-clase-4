require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const exphbs = require('express-handlebars');
const path = require('path');
const connectDB = require('./config/database');

// Importar rutas
const usersApiRoutes = require('./routes/api/users');
const usersViewRoutes = require('./routes/views/users');

// Inicializar Express
const app = express();

// Conectar a MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// Configurar Handlebars
app.engine('hbs', exphbs.engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials')
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Rutas API
app.use('/api/users', usersApiRoutes);

// Rutas de Vistas
app.use('/users', usersViewRoutes);

// Ruta raíz - redirigir a login
app.get('/', (req, res) => {
  res.redirect('/users/login');
});

// Puerto
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

module.exports = app;

