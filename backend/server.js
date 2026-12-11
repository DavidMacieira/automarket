// Importar o Express
const express = require("express");

// Importar a ligação à base de dados
const db = require("./config/database");

// Criar a aplicação Express
const app = express();

// Definir a porta do servidor
const PORT = 3000;

// Permitir receber dados em formato JSON
app.use(express.json());

// Rota principal para testar o servidor
app.get("/", (req, res) => {
    res.json({
        mensagem: "API AutoMarket a funcionar!"
    });
});

// Rota para testar a ligação à base de dados
app.get("/api/teste-db", (req, res) => {
    db.query("SELECT 1", (error) => {
        if (error) {
            return res.status(500).json({
                mensagem: "Erro na ligação à base de dados."
            });
        }

        res.json({
            mensagem: "Ligação à base de dados funcional!"
        });
    });
});

// Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor AutoMarket disponível em http://localhost:${PORT}`);
});