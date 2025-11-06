const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');

// Login
router.post('/login', async (req, res) => {
  try {
    console.log('📝 [LOGIN] Solicitud recibida');
    console.log('Body recibido:', req.body);
    
    const { username, password } = req.body;

    if (!username || !password) {
      console.log('❌ [LOGIN] Campos vacíos');
      return res.status(400).json({
        success: false,
        message: 'Usuario y contraseña son requeridos'
      });
    }

    console.log(`🔍 [LOGIN] Buscando usuario (username/email): ${username}`);
    
    // Buscar usuario por username o email
    const user = await User.findOne({
      $or: [
        { username },
        { email: (username || '').toLowerCase() }
      ]
    });
    
    console.log(`📊 [LOGIN] Usuario encontrado:`, user ? 'Sí' : 'No');

    if (!user) {
      console.log(`❌ [LOGIN] Usuario ${username} no existe`);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña soportando antiguo formato plano y nuevo con hash
    const isHashed = typeof user.password === 'string' && user.password.startsWith('$2');
    console.log(`🔐 [LOGIN] Verificando contraseña (${isHashed ? 'hash' : 'plano'})`);
    let isMatch = false;
    if (isHashed) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = user.password === password;
    }
    console.log(`   - ¿Coinciden?: ${isMatch}`);

    if (!isMatch) {
      console.log(`❌ [LOGIN] Contraseña incorrecta para ${username}`);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Si la contraseña estaba en texto plano, actualizar a hash de forma transparente
    if (!isHashed) {
      console.log('⚙️ [LOGIN] Actualizando contraseña a formato seguro (hash)');
      user.password = await bcrypt.hash(password, 10);
      await user.save();
    }

    // No retornar la contraseña
    const userResponse = {
      id: user._id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      carnetId: user.carnetId
    };

    console.log(`✅ [LOGIN] Login exitoso para ${username}`);
    
    res.json({
      success: true,
      user: userResponse,
      message: 'Autenticación exitosa'
    });

  } catch (error) {
    console.error('💥 [LOGIN] Error del servidor:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Sesión cerrada'
  });
});

// Registrar nuevo usuario
router.post('/register', async (req, res) => {
  try {
    const { username, password, name, email, role } = req.body;

    if (!username || !password || !name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos'
      });
    }

    const userExists = await User.findOne({ $or: [{ username }, { email }] });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'El usuario o email ya existe'
      });
    }

    // Hashear contraseña antes de guardar
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      password: hashedPassword,
      name,
      email,
      role: role || 'student'
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      user: {
        id: newUser._id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      error: error.message
    });
  }
});

module.exports = router;