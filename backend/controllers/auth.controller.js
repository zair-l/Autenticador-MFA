const { Usuario, Rol } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { generarSecretoMFA, generarQRMFA, verificarCodigoMFA } = require('../utils/mfa.utils');

const registrarUsuario = async (req, res) => {
    try {
        const { email, password, nombre_completo, tienda_id } = req.body;

        const usuarioExistente = await Usuario.findOne({ where: { email } });
        if (usuarioExistente) {
            return res.status(400).json({ mensaje: 'El correo electrónico ya está registrado.' });
        }

        const nuevoUsuario = await Usuario.create({ 
            email, 
            password, 
            nombre_completo, 
            tienda_id 
        });

        res.status(201).json({ 
            mensaje: 'Usuario registrado exitosamente', 
            usuarioId: nuevoUsuario.id 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const loginBasico = async (req, res) => {
    try {
        const { email, password } = req.body;

        const usuario = await Usuario.findOne({ where: { email }, include: Rol });

        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
        }

        const passwordCorrecto = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecto) {
            return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
        }

        if (!usuario.mfa_habilitado) {
            const secret = generarSecretoMFA();
            usuario.mfa_secret = secret;
            await usuario.save();

            const qrUrl = await generarQRMFA(email, secret);
            return res.json({ 
                mensaje: 'Requiere configurar MFA', 
                requiereSetupMFA: true, 
                qrUrl,
                usuarioId: usuario.id 
            });
        }

        res.json({ 
            mensaje: 'Credenciales válidas. Ingrese su código MFA.', 
            requiereMFA: true, 
            usuarioId: usuario.id 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const verificarLoginMFA = async (req, res) => {
    try {
        const { usuarioId, tokenMFA } = req.body;

        const usuario = await Usuario.findByPk(usuarioId, { include: Rol });
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        const esValido = await verificarCodigoMFA(tokenMFA, usuario.mfa_secret);

        if (!esValido) {
            return res.status(401).json({ mensaje: 'Código MFA incorrecto' });
        }

        if (!usuario.mfa_habilitado) {
            usuario.mfa_habilitado = true;
            await usuario.save();
        }

        const roles = usuario.Rols ? usuario.Rols.map(r => r.nombre) : [];
        const rolAsignado = roles[0] || 'Empleado'; 

        const tokenJWT = jwt.sign(
            { 
                id: usuario.id, 
                email: usuario.email, 
                rol: rolAsignado, 
                tienda_id: usuario.tienda_id 
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({ 
            mensaje: 'Autenticación exitosa', 
            token: tokenJWT 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { registrarUsuario, loginBasico, verificarLoginMFA };