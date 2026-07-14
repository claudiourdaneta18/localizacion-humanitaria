const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de CORS: Permite peticiones desde aplicaciones móviles y navegadores
app.use(cors());

// MIDDLEWARES DE CAPTURA INTELIGENTE
app.use(express.json()); // Soporta cuerpos de datos en formato JSON (Fetch API / Apps)
app.use(express.urlencoded({ extended: true })); // Soporta formularios clásicos (x-www-form-urlencoded)

// Configuración de la base de datos MySQL (Usando Pool de conexiones promesas)
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'apoyo_civil',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// =========================================================================
// NUEVA: RUTA GET PARA BUSCAR REGISTROS (FALTABA ESTO EN TU ARCHIVO)
// =========================================================================
app.get('/buscar', async (req, res) => {
    const consulta = req.query.consulta ? req.query.consulta.toString().trim() : '';

    if (consulta === '') {
        return res.status(400).json({ error: 'Debe ingresar un parámetro de búsqueda.' });
    }

    try {
        // Buscamos coincidencia exacta por cédula o parcial por nombre_completo
        const sql = `
            SELECT cedula, nombre_completo, ubicacion_cuerpo 
            FROM personas_fallecidas 
            WHERE cedula = ? OR nombre_completo LIKE ?
        `;
        
        const terminoBusqueda = `%${consulta}%`;

        // Al usar 'mysql2/promise' implementamos la desestructuración con 'await'
        const [resultados] = await pool.query(sql, [consulta, terminoBusqueda]);
        
        // Devolvemos los resultados directamente como JSON al index.js
        return res.json(resultados);

    } catch (error) {
        console.error('Error en la consulta de búsqueda:', error);
        return res.status(500).json({ error: 'Error interno en la base de datos: ' + error.message });
    }
});

// =========================================================================
// RUTA POST PARA GUARDAR EL REGISTRO
// =========================================================================
app.post('/guardar', async (req, res) => {
    const cedula = req.body.cedula ? req.body.cedula.toString().trim() : '';
    const nombre = req.body.nombre ? req.body.nombre.toString().trim() : '';
    const sector = req.body.sector ? req.body.sector.toString().trim() : '';
    const fosa   = req.body.fosa ? req.body.fosa.toString().trim() : '';

    // Modificado sutilmente para que mantenga el formato estético que espera tu tabla
    const ubicacion_completa = `${sector}, ${fosa}`;

    // VALIDACIÓN DE CAMPOS OBLIGATORIOS
    if (cedula !== '' && nombre !== '' && sector !== '' && fosa !== '') {
        try {
            const sql = `
                INSERT INTO personas_fallecidas (cedula, nombre_completo, ubicacion_cuerpo) 
                VALUES (?, ?, ?)
            `;

            // Ejecución segura de la consulta
            await pool.query(sql, [cedula, nombre, ubicacion_completa]);

            // RESPUESTA LIMPIA TEXTUAL
            res.setHeader('Content-Type', 'text/plain');
            return res.send("exito");

        } catch (error) {
            res.setHeader('Content-Type', 'text/plain');
            
            // Código 'ER_DUP_ENTRY' (llave duplicada)
            if (error.code === 'ER_DUP_ENTRY') {
                return res.send("duplicado");
            } else {
                return res.status(500).send("Error interno de base de datos: " + error.message);
            }
        }
    } else {
        res.setHeader('Content-Type', 'text/plain');
        return res.send(`Error de datos recibidos: Cédula: [${cedula}], Nombre: [${nombre}], Sector: [${sector}], Fosa: [${fosa}]`);
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor unificado corriendo en http://localhost:${PORT}`);
    console.log(`🔍 Ruta /buscar y /guardar listas para producción.`);
});