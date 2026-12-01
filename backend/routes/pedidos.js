
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const {
  verificarToken,
  verificarRol
} = require('../middleware/auth');

// REGISTRAR UN PEDIDO (usuario autenticado)
router.post('/', verificarToken, async (req, res) => {
  try {
    const { productos } = req.body;

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({
        mensaje: 'El pedido debe contener al menos un producto.'
      });
    }

    const productosPedido = [];
    let total = 0;

    for (const item of productos) {
      if (
        !item.producto ||
        !mongoose.isValidObjectId(item.producto) ||
        !Number.isInteger(Number(item.cantidad)) ||
        Number(item.cantidad) < 1
      ) {
        return res.status(400).json({
          mensaje: 'Los datos de un producto del pedido no son válidos.'
        });
      }

      const producto = await Producto.findById(item.producto);

      if (!producto) {
        return res.status(404).json({
          mensaje: 'Uno de los productos ya no existe.'
        });
      }

      const cantidad = Number(item.cantidad);
      const subtotal = producto.precio * cantidad;

      productosPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad
      });

      total += subtotal;
    }

    const nuevoPedido = new Pedido({
      cliente: req.usuario.id,
      productos: productosPedido,
      total
    });

    const pedidoGuardado = await nuevoPedido.save();

    res.status(201).json({
      mensaje: 'Pedido registrado correctamente.',
      pedido: pedidoGuardado
    });

  } catch (error) {
    console.error('Error al registrar pedido:', error.message);

    res.status(500).json({
      mensaje: 'Error al registrar el pedido.'
    });
  }
});

// CONSULTAR LOS PEDIDOS DEL USUARIO
router.get('/mis-pedidos', verificarToken, async (req, res) => {
  try {
    const pedidos = await Pedido.find({
      cliente: req.usuario.id
    }).sort({ createdAt: -1 });

    res.status(200).json(pedidos);

  } catch (error) {
    console.error('Error al consultar pedidos:', error.message);

    res.status(500).json({
      mensaje: 'Error al consultar tus pedidos.'
    });
  }
});

// CONSULTAR TODOS LOS PEDIDOS (solo administrador)
router.get('/', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('cliente', 'nombre correo')
      .sort({ createdAt: -1 });

    res.status(200).json(pedidos);

  } catch (error) {
    console.error('Error al consultar todos los pedidos:', error.message);

    res.status(500).json({
      mensaje: 'Error al consultar los pedidos.'
    });
  }
});

// ACTUALIZAR EL ESTADO DE UN PEDIDO (solo administrador)
router.put('/:id/estado', verificarToken, verificarRol('admin'), async (req, res) => {
  try {
    const { estado } = req.body;

    const estadosPermitidos = [
      'pendiente',
      'confirmado',
      'enviado',
      'entregado',
      'cancelado'
    ];

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        mensaje: 'El ID del pedido no es válido.'
      });
    }

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: 'El estado indicado no es válido.'
      });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true, runValidators: true }
    );

    if (!pedido) {
      return res.status(404).json({
        mensaje: 'Pedido no encontrado.'
      });
    }

    res.status(200).json({
      mensaje: 'Estado del pedido actualizado correctamente.',
      pedido
    });

  } catch (error) {
    console.error('Error al actualizar pedido:', error.message);

    res.status(500).json({
      mensaje: 'Error al actualizar el estado del pedido.'
    });
  }
});

module.exports = router;
