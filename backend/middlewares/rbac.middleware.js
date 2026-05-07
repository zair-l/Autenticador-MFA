const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        const rolUsuario = req.user.rol; 

        if (!rolesPermitidos.includes(rolUsuario)) {
            return res.status(403).json({ 
                mensaje: `Acceso denegado. Se requiere uno de los siguientes roles: ${rolesPermitidos.join(', ')}` 
            });
        }
        
        next();
    };
};

module.exports = { verificarRol };

