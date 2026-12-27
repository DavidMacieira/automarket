// Importar Express
const express = require("express");

// Importar middleware
const upload = require("../middleware/upload");
const verificarAutenticacao = require("../middleware/authMiddleware");

// Importar funções do controller
const {
    criarAnuncio,
    obterAnuncios
} = require("../controllers/anunciosController");

// Criar router
const router = express.Router();

// Rota para publicar anúncios
router.post(
    "/",
    verificarAutenticacao,
    upload.array("imagens", 5),
    criarAnuncio
);

// Rota para consultar anúncios
router.get(
    "/",
    obterAnuncios
);

// Exportar router
module.exports = router;