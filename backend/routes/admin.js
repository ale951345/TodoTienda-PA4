
const express = require('express');
const router = express.Router();

const Usuario = require('../models/Usuario');
const Producto = require('../models/Producto');
const Pedido = require('../models/Pedido');

const {
  verificarToken,
  verificarRol
} = require('../middleware/auth');

// Estadísticas generales del administrador
router.get(
  '/estadisticas',
  verificarToken,
  verificarRol('admin'),
  async (req, res) => {
    try {
      const [usuarios, productos, pedidos] = await Promise.all([
        Usuario.countDocuments(),
        Producto.countDocuments(),
        Pedido.countDocuments()
      ]);

      res.status(200).json({
        usuarios,
        productos,
        pedidos
      });

    } catch (error) {
      console.error('Error al obtener estadísticas:', error.message);

      res.status(500).json({
        mensaje: 'No se pudieron obtener las estadísticas.'
      });
    }
  }
);

module.exports = router;
