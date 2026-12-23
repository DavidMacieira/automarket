const express = require("express");
const upload = require("../middleware/upload");
const verificarAutenticacao = require("../middleware/authMiddleware");

const {
    registarUtilizador,
    iniciarSessao,
    obterPerfil,
    obterFotografia,
    obterDocumento,
    terminarSessao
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
// Consultar fotografia (apenas utilizadores autenticados)
router.get("/fotografia", verificarAutenticacao, obterFotografia);
// Consultar documento (apenas utilizadores autenticados)
router.get("/documento", verificarAutenticacao, obterDocumento);
// Terminar sessão (apenas utilizadores autenticados)
router.post("/logout", verificarAutenticacao, terminarSessao);
module.exports = router;