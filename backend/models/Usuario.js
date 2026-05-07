const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const Usuario = sequelize.define('Usuario', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    nombre_completo: { type: DataTypes.STRING, allowNull: false },
    tienda_id: { type: DataTypes.INTEGER, allowNull: false },
    mfa_habilitado: { type: DataTypes.BOOLEAN, defaultValue: false },
    mfa_secret: { type: DataTypes.STRING, allowNull: true },
    activo: { type: DataTypes.BOOLEAN, defaultValue: true },
    intentos_fallidos: { type: DataTypes.INTEGER, defaultValue: 0 },
    bloqueado_hasta: { type: DataTypes.DATE, allowNull: true }
}, {
    tableName: 'Usuarios',
    createdAt: 'fecha_creacion',
    updatedAt: false,
    hooks: {
        beforeCreate: async (usuario) => {
            const salt = await bcrypt.genSalt(10);
            usuario.password = await bcrypt.hash(usuario.password, salt);
        }
    }
});

module.exports = Usuario;