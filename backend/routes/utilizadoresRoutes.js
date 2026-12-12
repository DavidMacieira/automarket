// Importar o Express
const express = require("express");

// Importar o Multer
const upload = require("../middleware/upload");

// Importar as funções do controller
const {
    registarUtilizador,
    iniciarSessao
} = require("../controllers/utilizadoresController");

// Criar o router
const router = express.Router();

// Rota para registar utilizadores
router.post(
    "/registo",
    upload.fields([
        { name: "fotografia", maxCount: 1 },
        { name: "documento", maxCount: 1 }
    ]),
    registarUtilizador
);

// Rota para iniciar sessão
router.post("/login", iniciarSessao);

// Exportar as rotas
module.exports = router;