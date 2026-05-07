const { Producto } = require('../models');
const { evaluarPoliticaABAC } = require('../utils/policy-engine');

const verificarAccionABAC = (accion) => {
    return async (req, res, next) => {
        const usuario = req.user; 

        try {
            if (req.params.id) {
                const producto = await Producto.findByPk(req.params.id);
                if (!producto) {
                    return res.status(404).json({ mensaje: 'Producto no encontrado' });
                }

                const resultado = evaluarPoliticaABAC(usuario, accion, producto);
                
                if (!resultado.permitido) {
                    return res.status(403).json({ mensaje: resultado.razon });
                }

                req.producto = producto;
                
            } else if (accion === 'INSERT_PRODUCTO') {
                const resultado = evaluarPoliticaABAC(usuario, accion, req.body);
                if (!resultado.permitido) {
                    return res.status(403).json({ mensaje: resultado.razon });
                }
            }

            next(); // Todo está en orden, pasamos al controlador
        } catch (error) {
            res.status(500).json({ error: 'Error evaluando políticas ABAC: ' + error.message });
        }
    };
};

module.exports = { verificarAccionABAC };