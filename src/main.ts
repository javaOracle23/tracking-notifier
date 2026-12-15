import express from 'express';

const app = express();

// Permite recibir solicitudes con contenido JSON
app.use(express.json());

// Endpoint para verificar el estado del microservicio
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Tracking Notifier funcionando correctamente'
    });
});

// Puerto donde escuchará el servidor
const PORT = 3000;

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Tracking Notifier ejecutándose en puerto ${PORT}`);
});
