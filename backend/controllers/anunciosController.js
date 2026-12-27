const db = require("../config/database");
const fs = require("fs");
const path = require("path");

// ==========================================
// CRIAR ANÚNCIO
// ==========================================

const criarAnuncio = async (req, res) => {
    console.log("========== PUBLICAÇÃO RECEBIDA ==========");
    console.log("Sessão autenticada:", Boolean(req.session.userId));
    console.log("Dados recebidos:", req.body);
    console.log("Fotografias recebidas:", req.files?.length);

    try {
        const {
            marca, modelo, ano, quilometros, preco, combustivel,
            caixa, segmento, cilindrada, potencia, descricao, localidade
        } = req.body;

        // Campos obrigatórios
        if (!marca || !modelo || !ano || !quilometros || !preco ||
            !combustivel || !caixa || !localidade) {
            return res.status(400).json({
                mensagem: "Preenche todos os campos obrigatórios."
            });
        }

        // Pelo menos uma fotografia
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                mensagem: "Envia pelo menos uma fotografia."
            });
        }

        // Guardar o anúncio
        const [resultado] = await db.promise().query(
            `INSERT INTO Anuncios
             (U_ID, A_marca, A_modelo, A_ano, A_quilometros, A_preco,
              A_combustivel, A_caixa, A_segmento, A_cilindrada,
              A_potencia, A_descricao, A_localidade)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.session.userId, marca, modelo, ano, quilometros, preco,
                combustivel, caixa, segmento || null, cilindrada || null,
                potencia || null, descricao || null, localidade
            ]
        );

        // Guardar as fotografias (a primeira é a principal)
        for (let i = 0; i < req.files.length; i++) {
            await db.promise().query(
                `INSERT INTO Imagens_Anuncios (A_ID, I_caminho, I_principal)
                 VALUES (?, ?, ?)`,
                [resultado.insertId, `anuncios/${req.files[i].filename}`, i === 0]
            );
        }

        return res.status(201).json({
            mensagem: "Anúncio publicado com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao criar anúncio:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível publicar o anúncio."
        });
    }
};


// ==========================================
// CONSULTAR ANÚNCIOS
// ==========================================

const obterAnuncios = async (req, res) => {

    try {

        const [anuncios] = await db.promise().query(

            `SELECT
                A.A_ID,
                A.A_marca,
                A.A_modelo,
                A.A_ano,
                A.A_quilometros,
                A.A_preco,
                A.A_combustivel,
                A.A_caixa,
                A.A_segmento,
                A.A_localidade,
                I.I_caminho AS fotografia
            FROM Anuncios A
            LEFT JOIN Imagens_Anuncios I
                ON A.A_ID = I.A_ID
                AND I.I_principal = 1
            WHERE A.A_estado = 'Ativo'
            ORDER BY A.A_data_publicacao DESC`

        );

        res.status(200).json(anuncios);

    } catch (erro) {

        console.error("Erro ao consultar anúncios:", erro);

        res.status(500).json({

            mensagem: "Não foi possível carregar os anúncios."

        });

    }

};


// ==========================================
// EXPORTAR FUNÇÕES
// ==========================================

module.exports = {
    criarAnuncio,
    obterAnuncios
};