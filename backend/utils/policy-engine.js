const evaluarPoliticaABAC = (usuario, accion, recurso) => {
    
    switch (accion) {
        case 'UPDATE_PRODUCTO':
            if (usuario.rol === 'Admin') return { permitido: true };
            
            if (usuario.rol === 'Gerente') {
                if (usuario.tienda_id === recurso.tienda_id) {
                    return { permitido: true };
                }
            }
            
            if (usuario.rol === 'Empleado') {

                if (usuario.tienda_id === recurso.tienda_id) {
                    return { permitido: true };
                }
            }
            return { permitido: false, razon: 'No tienes permisos para actualizar este producto.' };

        case 'DELETE_PRODUCTO':
            if (usuario.rol === 'Admin') return { permitido: true };
            
            if (usuario.rol === 'Gerente') {
                if (usuario.tienda_id === recurso.tienda_id && !recurso.es_premium) {
                    return { permitido: true };
                }
                return { permitido: false, razon: 'Los gerentes no pueden eliminar productos premium o de otras tiendas.' };
            }
            
            return { permitido: false, razon: 'Tu rol no tiene permisos para eliminar productos.' };

        default:
            return { permitido: false, razon: 'Acción no reconocida.' };
    }
};

module.exports = { evaluarPoliticaABAC };