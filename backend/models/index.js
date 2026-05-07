const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Rol = require('./Rol');
const Producto = require('./Producto');

Usuario.belongsToMany(Rol, { through: 'Usuario_Roles', foreignKey: 'usuario_id' });
Rol.belongsToMany(Usuario, { through: 'Usuario_Roles', foreignKey: 'rol_id' });

Usuario.hasMany(Producto, { foreignKey: 'creado_por' });
Producto.belongsTo(Usuario, { foreignKey: 'creado_por' });

module.exports = {
    sequelize,
    Usuario,
    Rol,
    Producto
};