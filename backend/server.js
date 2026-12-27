// Carregar as variáveis de ambiente
require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

// Importar os módulos necessários
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);


// Importar a ligação à base de dados
const db = require("./config/database");

// Importar as rotas dos utilizadores
const utilizadoresRoutes = require("./routes/utilizadoresRoutes");
const anuncioRoutes = require("./routes/anuncioRoutes"); // Importar as rotas dos anúncios
// Criar a aplicação Express
const app = express();

// Disponibilizar publicamente apenas as fotografias dos anúncios
app.use(
    "/uploads/anuncios",
    express.static(require("path").join(__dirname, "uploads/anuncios"))
);


// Definir a porta do servidor
const PORT = 3000;

// Permitir comunicação entre frontend e backend
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    credentials: true
}));

// Permitir receber dados JSON
app.use(express.json());
// Permitir receber dados de formulários
app.use(express.urlencoded({ extended: true }));

// Configurar o armazenamento das sessões no MySQL
const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Configurar as sessões dos utilizadores
app.use(session({
    key: "automarket_session",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 2
    }
}));
console.log("Tipo utilizadoresRoutes:", typeof utilizadoresRoutes);
console.log("Tipo anuncioRoutes:", typeof anuncioRoutes);
// Ligar as rotas dos utilizadores
app.use("/api/utilizadores", utilizadoresRoutes);

// Ligar as rotas dos anúncios
app.use("/api/anuncios", anuncioRoutes);

// Rota principal
app.get("/", (req, res) => {
    res.json({
        mensagem: "API AutoMarket a funcionar!"
    });
});

// Testar a ligação à base de dados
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

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

app.use((erro, req, res, next) => {

    console.error("Erro no processamento do pedido:", erro);

    if (erro.code === "LIMIT_FILE_SIZE") {

        return res.status(400).json({
            mensagem: "Cada fotografia pode ter no máximo 5 MB."
        });

    }

    if (erro.code === "LIMIT_FILE_COUNT") {

        return res.status(400).json({
            mensagem: "Podes enviar no máximo cinco fotografias."
        });

    }

    return res.status(400).json({

        mensagem:
            erro.message || "Não foi possível processar o pedido."

    });

});
app.listen(PORT, () => {
    console.log(`Servidor a correr na porta ${PORT}`);
    console.log("TESTE: backend atualizado e ativo.");
});

