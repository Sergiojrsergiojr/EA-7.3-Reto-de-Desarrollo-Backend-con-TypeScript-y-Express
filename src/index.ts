import express from 'express';
import type { Request, Response } from 'express';
import mysql from 'mysql2/promise'; 
import dotenv from 'dotenv';

// 1. Cargar configuración de variables de entorno
dotenv.config();

// 2. Reto de búsqueda: Interface para evitar el tipo 'any'
// Debe coincidir exactamente con las columnas de tu tabla en HeidiSQL
interface IVehiculo {
    id: number;
    nombre: string;
    matricula: string;
    es_moto: number; // MySQL guarda booleanos como 0 o 1
}

const app = express();

// 3. Configurar puerto desde .env o 3000 por defecto
const PORT = process.env.PORT || 3000;

// Configuración de la base de datos (usando tipos para evitar errores)
const dbConfig = {
    host: process.env.DB_HOST as string,
    user: process.env.DB_USER as string,
    password: process.env.DB_PASS as string,
    database: process.env.DB_NAME as string
};

// 4. Ruta GET / con mensaje de bienvenida en HTML
app.get('/', (req: Request, res: Response) => {
    res.send(`
        <html>
            <body style="font-family: sans-serif; text-align: center; padding-top: 50px;">
                <h1>Bienvenido a la API de Parking</h1>
                <p>Esta API gestiona los registros de vehículos y motos del sistema.</p>
                <p>Accede a la <a href="/api/datos">API de Datos aquí</a></p>
            </body>
        </html>
    `);
});

// 5. Ruta GET /api/datos (Reto Final: Conexión y Tipado)
app.get('/api/datos', async (req: Request, res: Response) => {
    try {
        // Abrir conexión
        const connection = await mysql.createConnection(dbConfig);
        
        // Ejecutar consulta con tipado explícito <IVehiculo[]>
        // Esto cumple la regla de oro: NO usar 'any'
        const [rows] = await connection.query<IVehiculo[] & mysql.RowDataPacket[]>(
            'SELECT * FROM registros'
        );
        
        // Cerrar conexión siempre al terminar
        await connection.end();
        
        // Enviar resultados en formato JSON
        res.json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            mensaje: "Error al conectar con la base de datos",
            detalles: error instanceof Error ? error.message : "Error desconocido"
        });
    }
});

// 6. Encender el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor funcionando en http://localhost:${PORT}`);
    console.log(`📖 Mensaje de bienvenida: http://localhost:${PORT}/`);
    console.log(`📊 Datos de la API: http://localhost:${PORT}/api/datos`);
});