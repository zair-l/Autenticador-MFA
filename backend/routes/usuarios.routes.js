const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middlewares/auth.middleware');
const { verificarRol } = require('../middlewares/rbac.middleware');
const { Usuario, Rol } = require('../models');

router.use(verificarToken, verificarRol(['Admin']));

router.get('/', async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({ 
            attributes: { exclude: ['password', 'mfa_secret'] },
            include: Rol 
        });
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { activo, tienda_id } = req.body;
        await Usuario.update({ activo, tienda_id }, { where: { id: req.params.id } });
        res.json({ mensaje: 'Usuario actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await Usuario.destroy({ where: { id: req.params.id } });
        res.json({ mensaje: 'Usuario eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;