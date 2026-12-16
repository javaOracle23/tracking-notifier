
const express = require('express');

const app = express();
const PORT = 4000;

// Permite recibir información en formato JSON.
app.use(express.json());

/**
 * Endpoint que simula el webhook del cliente.
 * Recibe e imprime las notificaciones enviadas.
 */
app.post('/webhook', (req, res) => {
    console.log('================================');
    console.log('WEBHOOK RECIBIDO');
    console.log('Encabezados:', req.headers);
    console.log('Datos recibidos:', req.body);
    console.log('================================');

    res.status(200).json({
        httpStatus: 200,
        mensaje: 'Webhook recibido correctamente.'
    });
});

// Inicia el servidor receptor.
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor webhook escuchando en el puerto ${PORT}`);
});
