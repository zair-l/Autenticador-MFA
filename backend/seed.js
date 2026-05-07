const { sequelize, Rol } = require('./models');

const inicializarBaseDatos = async () => {
    try {
        console.log('Conectando a la base de datos para inicializar valores...');
        await sequelize.sync({ alter: true });

        const rolesRequeridos = [
            { nombre: 'Admin', descripcion: 'Gestiona usuarios, roles y configuración completa del sistema' },
            { nombre: 'Gerente', descripcion: 'Gestiona productos de su tienda y reportes de ubicación' },
            { nombre: 'Empleado', descripcion: 'Consulta productos y actualiza stock en tiempo real' },
            { nombre: 'Auditor', descripcion: 'Solo lectura de todos los datos y generación de reportes' }
        ];

        for (const rol of rolesRequeridos) {
            const [instancia, creado] = await Rol.findOrCreate({
                where: { nombre: rol.nombre },
                defaults: { descripcion: rol.descripcion }
            });

            if (creado) {
                console.log(`Rol creado: [${rol.nombre}]`);
            } else {
                console.log(`Rol existente verificado: [${rol.nombre}]`);
            }
        }

        console.log('¡Inicialización completada con éxito!');
        process.exit(0);
    } catch (error) {
        console.error('Error inicializando la base de datos:', error);
        process.exit(1);
    }
};

inicializarBaseDatos();