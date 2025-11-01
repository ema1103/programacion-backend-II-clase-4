const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { authenticate, redirectIfAuthenticated } = require('../../middleware/auth');

// GET - Vista de login
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('login', {
    title: 'Login',
    showAlert: req.query.error === 'failed'
  });
});

// POST - Procesar login desde vista
router.post('/login', redirectIfAuthenticated, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.redirect('/users/login?error=failed');
    }
    
    // Buscar usuario por email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.redirect('/users/login?error=failed');
    }
    
    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.redirect('/users/login?error=failed');
    }
    
    // Generar JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Guardar token en cookie signed
    res.cookie('currentUser', token, {
      signed: true,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 horas
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    // Redirigir a /current si el login es exitoso
    res.redirect('/users/current');
  } catch (error) {
    res.redirect('/users/login?error=failed');
  }
});

// GET - Vista current (requiere autenticación)
router.get('/current', authenticate, async (req, res) => {
  try {
    // Obtener el usuario desde la base de datos
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      res.clearCookie('currentUser');
      return res.redirect('/users/login');
    }
    
    res.render('current', {
      title: 'Perfil de Usuario',
      user: {
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.clearCookie('currentUser');
    res.redirect('/users/login');
  }
});

// GET - Logout
router.get('/logout', (req, res) => {
  res.clearCookie('currentUser');
  res.redirect('/users/login');
});

module.exports = router;

