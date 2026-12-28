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

        if (!marca || !modelo || !ano || !quilometros || !preco ||
            !combustivel || !caixa || !localidade) {
            return res.status(400).json({
                mensagem: "Preenche todos os campos obrigatórios."
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                mensagem: "Envia pelo menos uma fotografia."
            });
        }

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

        return res.status(200).json(anuncios);

    } catch (erro) {
        console.error("Erro ao consultar anúncios:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível carregar os anúncios."
        });
    }
};


// ==========================================
// CONSULTAR OS ANÚNCIOS DO UTILIZADOR
// ==========================================

const obterMeusAnuncios = async (req, res) => {
    try {
        const utilizadorId = req.session.userId;

        const [anuncios] = await db.promise().execute(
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
                A.A_estado,
                A.A_data_publicacao,
                I.I_caminho AS fotografia
            FROM Anuncios A
            LEFT JOIN Imagens_Anuncios I
                ON A.A_ID = I.A_ID
                AND I.I_principal = 1
            WHERE A.U_ID = ?
            ORDER BY A.A_data_publicacao DESC`,
            [utilizadorId]
        );

        return res.status(200).json(anuncios);

    } catch (erro) {
        console.error("Erro ao consultar os meus anúncios:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível carregar os teus automóveis."
        });
    }
};


// ==========================================
// EDITAR ANÚNCIO
// ==========================================

const editarAnuncio = async (req, res) => {
    try {
        const utilizadorId = req.session.userId;
        const anuncioId = Number(req.params.id);

        if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
            return res.status(400).json({
                mensagem: "Identificador do anúncio inválido."
            });
        }

        const {
            marca, modelo, ano, quilometros, preco, combustivel,
            caixa, segmento, cilindrada, potencia, descricao, localidade
        } = req.body;

        // Validar campos obrigatórios.
        if (
            !marca?.trim() ||
            !modelo?.trim() ||
            !ano ||
            quilometros === undefined || quilometros === "" ||
            preco === undefined || preco === "" ||
            !combustivel?.trim() ||
            !caixa?.trim() ||
            !localidade?.trim()
        ) {
            return res.status(400).json({
                mensagem: "Preenche todos os campos obrigatórios."
            });
        }

        // Validar valores numéricos.
        const anoNumero = Number(ano);
        const quilometrosNumero = Number(quilometros);
        const precoNumero = Number(preco);

        if (
            !Number.isInteger(anoNumero) ||
            anoNumero < 1900 ||
            anoNumero > new Date().getFullYear() + 1 ||
            !Number.isInteger(quilometrosNumero) ||
            quilometrosNumero < 0 ||
            !Number.isFinite(precoNumero) ||
            precoNumero < 0
        ) {
            return res.status(400).json({
                mensagem: "Os valores introduzidos não são válidos."
            });
        }

        // Atualizar apenas se o anúncio pertencer ao utilizador.
        const [resultado] = await db.promise().execute(
            `UPDATE Anuncios
             SET
                A_marca = ?,
                A_modelo = ?,
                A_ano = ?,
                A_quilometros = ?,
                A_preco = ?,
                A_combustivel = ?,
                A_caixa = ?,
                A_segmento = ?,
                A_cilindrada = ?,
                A_potencia = ?,
                A_descricao = ?,
                A_localidade = ?
             WHERE A_ID = ? AND U_ID = ?`,
            [
                marca.trim(),
                modelo.trim(),
                anoNumero,
                quilometrosNumero,
                precoNumero,
                combustivel.trim(),
                caixa.trim(),
                segmento || null,
                cilindrada || null,
                potencia || null,
                descricao || null,
                localidade.trim(),
                anuncioId,
                utilizadorId
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Anúncio não encontrado ou sem autorização para o editar."
            });
        }

        return res.status(200).json({
            mensagem: "Anúncio atualizado com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao editar anúncio:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível atualizar o anúncio."
        });
    }
};


// ==========================================
// ELIMINAR ANÚNCIO
// ==========================================

const eliminarAnuncio = async (req, res) => {
    const conexao = db.promise();

    try {
        const utilizadorId = req.session.userId;
        const anuncioId = Number(req.params.id);

        if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
            return res.status(400).json({
                mensagem: "Identificador do anúncio inválido."
            });
        }

        await conexao.beginTransaction();

        // Confirmar que o anúncio pertence ao utilizador.
        const [anuncios] = await conexao.execute(
            `SELECT A_ID
             FROM Anuncios
             WHERE A_ID = ? AND U_ID = ?
             FOR UPDATE`,
            [anuncioId, utilizadorId]
        );

        if (anuncios.length === 0) {
            await conexao.rollback();

            return res.status(404).json({
                mensagem: "Anúncio não encontrado ou sem autorização para o eliminar."
            });
        }

        // Obter os caminhos das fotografias.
        const [imagens] = await conexao.execute(
            `SELECT I_caminho
             FROM Imagens_Anuncios
             WHERE A_ID = ?`,
            [anuncioId]
        );

        // Eliminar os registos das fotografias.
        await conexao.execute(
            `DELETE FROM Imagens_Anuncios
             WHERE A_ID = ?`,
            [anuncioId]
        );

        // Eliminar o anúncio.
        await conexao.execute(
            `DELETE FROM Anuncios
             WHERE A_ID = ? AND U_ID = ?`,
            [anuncioId, utilizadorId]
        );

        await conexao.commit();

        // Apagar os ficheiros físicos depois de confirmar a transação.
        const pastaAnuncios = path.resolve(__dirname, "../uploads/anuncios");

        for (const imagem of imagens) {
            const nomeFicheiro = path.basename(imagem.I_caminho);
            const caminhoFicheiro = path.resolve(pastaAnuncios, nomeFicheiro);

            // Garantir que o ficheiro pertence à pasta de anúncios.
            if (path.dirname(caminhoFicheiro) !== pastaAnuncios) {
                continue;
            }

            try {
                await fs.promises.unlink(caminhoFicheiro);
            } catch (erro) {
                if (erro.code !== "ENOENT") {
                    console.error("Erro ao apagar fotografia:", erro);
                }
            }
        }

        return res.status(200).json({
            mensagem: "Anúncio eliminado com sucesso!"
        });

    } catch (erro) {
        await conexao.rollback();

        console.error("Erro ao eliminar anúncio:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível eliminar o anúncio."
        });
    }
};
// ==========================================
// ALTERAR ESTADO DO ANÚNCIO
// ==========================================

const atualizarEstadoAnuncio = async (req, res) => {

    try {

        const utilizadorId = req.session.userId;
        const anuncioId = Number(req.params.id);
        const { estado } = req.body;

        // Validar identificador.
        if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
            return res.status(400).json({
                mensagem: "Identificador do anúncio inválido."
            });
        }

        // Aceitar apenas estes dois estados.
        if (!["Ativo", "Vendido"].includes(estado)) {
            return res.status(400).json({
                mensagem: "Estado do anúncio inválido."
            });
        }

        // Atualizar apenas anúncios pertencentes ao utilizador.
        const [resultado] = await db.promise().execute(
            `UPDATE Anuncios
             SET A_estado = ?
             WHERE A_ID = ? AND U_ID = ?`,
            [estado, anuncioId, utilizadorId]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Anúncio não encontrado ou sem autorização."
            });
        }

        return res.status(200).json({
            mensagem: `Anúncio atualizado para ${estado}.`,
            estado
        });

    } catch (erro) {

        console.error("Erro ao atualizar estado:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível atualizar o estado do anúncio."
        });

    }

};

// ==========================================
// EXPORTAR FUNÇÕES
// ==========================================

module.exports = {
    criarAnuncio,
    obterAnuncios,
    obterMeusAnuncios,
    editarAnuncio,
    eliminarAnuncio,
    atualizarEstadoAnuncio
};