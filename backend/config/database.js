// Importar o módulo MySQL
const mysql = require("mysql2");

// Carregar as variáveis de ambiente
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
// Criar a ligação à base de dados
const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306,
    ssl: false,
    allowPublicKeyRetrieval: true
});

// Testar a ligação
connection.connect((error) => {
    if (error) {
        console.error("Erro ao ligar ao MySQL:", error.message);
        return;
    }

    console.log("Ligação ao MySQL estabelecida com sucesso!");
});

// Exportar a ligação
module.exports = connection;