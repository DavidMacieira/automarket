// Importar Express
const express = require("express");

// Importar middleware
const upload = require("../middleware/upload");
const verificarAutenticacao = require("../middleware/authMiddleware");

// Importar funções do controller
const {
    criarAnuncio,
    obterAnuncios,
    obterMeusAnuncios,
    editarAnuncio,
    eliminarAnuncio,
    atualizarEstadoAnuncio
} = require("../controllers/anunciosController");

// Criar router
const router = express.Router();

// Publicar anúncios
router.post(
    "/",
    verificarAutenticacao,
    upload.array("imagens", 5),
    criarAnuncio
);

// Consultar todos os anúncios ativos (público)
router.get(
    "/",
    obterAnuncios
);

// Consultar anúncios do utilizador autenticado
router.get(
    "/meus",
    verificarAutenticacao,
    obterMeusAnuncios
);

// Editar anúncio
router.put(
    "/:id",
    verificarAutenticacao,
    editarAnuncio
);

// Eliminar anúncio
router.delete(
    "/:id",
    verificarAutenticacao,
    eliminarAnuncio
);

// Alterar estado do anúncio
router.patch(
    "/:id/estado",
    verificarAutenticacao,
    atualizarEstadoAnuncio
);
// Exportar router
module.exports = router;