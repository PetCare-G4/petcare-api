const { Pool } = require("pg");
require("dotenv").config();

// Crear un conjunto de conexiones a PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Verificar la conexión
pool.on("connect", () => {
  console.log("Conexión establecida con PostgreSQL");
});

pool.on("error", (error) => {
  console.error("Error inesperado en PostgreSQL:", error);
});

// Exportar el pool para utilizarlo en otros módulos
module.exports = pool;
