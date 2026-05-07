require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models'); 

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/productos', require('./routes/productos.routes'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
    try {
        // Sincroniza los modelos con la base de datos
        await sequelize.sync({ alter: true });
        console.log('Base de datos conectada y sincronizada.');
    } catch (error) {
        console.error('Error conectando a la base de datos:', error);
    }
});