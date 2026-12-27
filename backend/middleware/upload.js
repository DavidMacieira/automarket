// Importar os módulos necessários
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Definir a localização dos ficheiros enviados
const uploadPath = path.join(__dirname, "../uploads");

// Definir as pastas para cada tipo de ficheiro
const photosPath = path.join(uploadPath, "photos");
const documentsPath = path.join(uploadPath, "documents");
const anunciosPath = path.join(uploadPath, "anuncios");

// Criar as pastas caso ainda não existam
fs.mkdirSync(photosPath, { recursive: true });
fs.mkdirSync(documentsPath, { recursive: true });
fs.mkdirSync(anunciosPath, { recursive: true });

// Configurar onde os ficheiros serão guardados
const storage = multer.diskStorage({

    // Escolher a pasta de destino
    destination: (req, file, callback) => {

        if (file.fieldname === "fotografia") {
            callback(null, photosPath);

        } else if (file.fieldname === "documento") {
            callback(null, documentsPath);

        } else if (file.fieldname === "imagens") {
            callback(null, anunciosPath);

        } else {
            callback(new Error("Campo de ficheiro inválido."));
        }
    },

    // Definir o nome do ficheiro
    filename: (req, file, callback) => {

        const extensao = path.extname(file.originalname);
        const nomeUnico = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;

        callback(null, nomeUnico + extensao);
    }
});

// Aceitar apenas os formatos permitidos
const fileFilter = (req, file, callback) => {

    if (file.fieldname === "fotografia" || file.fieldname === "imagens") {

        const formatosImagem = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        return callback(null, formatosImagem.includes(file.mimetype));
    }

    if (file.fieldname === "documento") {

        const formatosDocumento = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        return callback(null, formatosDocumento.includes(file.mimetype));
    }

    callback(null, false);
};

// Configurar o Multer
const upload = multer({

    storage: storage,
    fileFilter: fileFilter,

    // Limitar cada ficheiro a 5 MB
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Exportar a configuração
module.exports = upload;