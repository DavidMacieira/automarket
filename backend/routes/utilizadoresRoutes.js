const express = require("express");
const upload = require("../middleware/upload");
const verificarAutenticacao = require("../middleware/authMiddleware");

const {
    registarUtilizador,
    iniciarSessao,
    obterPerfil
} = require("../controllers/utilizadoresController");

const router = express.Router();

// Registo de utilizadores
router.post(
    "/registo",
    upload.fields([
        { name: "fotografia", maxCount: 1 },
        { name: "documento", maxCount: 1 }
    ]),
    registarUtilizador
);

// Login
router.post("/login", iniciarSessao);

// Consultar perfil (apenas utilizadores autenticados)
router.get("/perfil", verificarAutenticacao, obterPerfil);

module.exports = router;