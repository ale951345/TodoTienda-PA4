const jwt = require('jsonwebtoken');

// Obtener una cookie por su nombre
function obtenerCookie(req, nombre) {
  const cookies = req.headers.cookie;

  if (!cookies) {
    return null;
  }

  const cookie = cookies
    .split(';')
    .map(item => item.trim())
    .find(item => item.startsWith(`${nombre}=`));

  return cookie
    ? decodeURIComponent(cookie.substring(nombre.length + 1))
    : null;
}

// Verificar si el usuario tiene un token válido
const verificarToken = (req, res, next) => {
  try {
    const encabezado = req.headers.authorization;

    // Primero intenta obtener el token Bearer.
    // Si no existe, utiliza la cookie compartida.
    let token = null;

    if (encabezado && encabezado.startsWith('Bearer ')) {
      token = encabezado.split(' ')[1];
    } else {
      token = obtenerCookie(req, 'todotienda_token');
    }

    if (!token) {
      return res.status(401).json({
        mensaje: 'No autorizado. Debes iniciar sesión.'
      });
    }

    const datosUsuario = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = datosUsuario;

    next();

  } catch (error) {
    return res.status(401).json({
      mensaje: 'Token inválido o expirado.'
    });
  }
};

// Verificar el rol del usuario
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tienes permisos para realizar esta acción.'
      });
    }

    next();
  };
};

module.exports = {
  verificarToken,
  verificarRol
};