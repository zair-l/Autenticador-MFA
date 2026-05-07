const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarAccionABAC } = require('../middlewares/abac.middleware');
const { Producto } = require('../models');

router.use(verificarToken);

router.get('/', async (req, res) => {
    try {
        let filtro = {};
        if (req.user.rol === 'Gerente' || req.user.rol === 'Empleado') {
            filtro = { tienda_id: req.user.tienda_id };
        }

        const productos = await Producto.findAll({ where: filtro });
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', verificarAccionABAC('INSERT_PRODUCTO'), async (req, res) => {
    try {
        const nuevoProducto = await Producto.create({
            ...req.body,
            creado_por: req.user.id
        });
        res.status(201).json(nuevoProducto);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', verificarAccionABAC('UPDATE_PRODUCTO'), async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock, categoria, es_premium } = req.body;
        const producto = req.producto; 

        if (req.user.rol === 'Empleado') {
            producto.stock = stock !== undefined ? stock : producto.stock;
        } 
        else if (req.user.rol === 'Gerente') {
            producto.nombre = nombre || producto.nombre;
            producto.descripcion = descripcion || producto.descripcion;
            producto.precio = precio || producto.precio;
            producto.stock = stock !== undefined ? stock : producto.stock;
            producto.es_premium = es_premium !== undefined ? es_premium : producto.es_premium;
        } 
        else if (req.user.rol === 'Admin') {
            await producto.update(req.body);
            return res.json({ mensaje: 'Producto actualizado (Admin)' });
        }

        await producto.save();
        res.json({ mensaje: 'Producto actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', verificarAccionABAC('DELETE_PRODUCTO'), async (req, res) => {
    try {
        await req.producto.destroy();
        res.json({ mensaje: 'Producto eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;