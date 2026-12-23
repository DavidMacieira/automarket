// Importar a ligação à base de dados
const db = require("../config/database");

// Importar bcrypt para proteger as palavras-passe
const bcrypt = require("bcrypt");

const path = require("path");

// Registar um novo utilizador
const registarUtilizador = async (req, res) => {

    try {

        // Receber os dados enviados pelo formulário
        const {
            nome,
            data_nascimento,
            morada,
            email,
            telefone,
            genero,
            password
        } = req.body;

        // Verificar os campos obrigatórios
        if (
            !nome ||
            !data_nascimento ||
            !morada ||
            !email ||
            !telefone ||
            !genero ||
            !password
        ) {
            return res.status(400).json({
                mensagem: "Preenche todos os campos obrigatórios."
            });
        }

        // Verificar se os ficheiros foram enviados
        if (!req.files?.fotografia || !req.files?.documento) {
            return res.status(400).json({
                mensagem: "É necessário enviar a fotografia e o documento."
            });
        }

        // Verificar se o email já existe
        const [utilizadores] = await db.promise().query(
            "SELECT U_ID FROM Utilizadores WHERE U_email = ?",
            [email]
        );

        if (utilizadores.length > 0) {
            return res.status(409).json({
                mensagem: "Este email já está registado."
            });
        }

        // Proteger a palavra-passe com bcrypt - basicamente guarda um hash da palavra-passe em vez da palavra-passe em si
        const passwordHash = await bcrypt.hash(password, 10);

        // Obter os caminhos dos ficheiros
        const fotografia = req.files.fotografia[0].filename;
        const documento = req.files.documento[0].filename;

        // Inserir o utilizador na base de dados
        const [resultado] = await db.promise().query(
            `INSERT INTO Utilizadores
            (
                U_nome,
                U_data_nascimento,
                U_morada,
                U_email,
                U_telefone,
                U_genero,
                U_fotografia,
                U_documento,
                U_password
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nome,
                data_nascimento,
                morada,
                email,
                telefone,
                genero,
                fotografia,
                documento,
                passwordHash
            ]
        );

        // Responder ao pedido com sucesso
        return res.status(201).json({
            mensagem: "Utilizador registado com sucesso!",
            utilizadorId: resultado.insertId
        });

    } catch (error) {

        console.error("Erro no registo:", error);

        return res.status(500).json({
            mensagem: "Ocorreu um erro ao registar o utilizador."
        });
    }
};

//Login do Utilizador 

const iniciarSessao = async (req, res) => {

    try {

        // Receber os dados do formulário
        const { email, password } = req.body;

        // Verificar se os campos foram preenchidos
        if (!email || !password) {
            return res.status(400).json({
                mensagem: "Preenche o email e a palavra-passe."
            });
        }

        // Procurar o utilizador pelo email
        const [utilizadores] = await db.promise().query(
            "SELECT * FROM Utilizadores WHERE U_email = ?",
            [email]
        );

        // Verificar se o utilizador existe
        if (utilizadores.length === 0) {
            return res.status(401).json({
                mensagem: "Email ou palavra-passe incorretos."
            });
        }

        const utilizador = utilizadores[0];

        // Comparar a palavra-passe com o hash guardado
        const passwordValida = await bcrypt.compare(
            password,
            utilizador.U_password
        );

        // Verificar se a palavra-passe está correta
        if (!passwordValida) {
            return res.status(401).json({
                mensagem: "Email ou palavra-passe incorretos."
            });
        }

        // Guardar o ID do utilizador na sessão
        req.session.userId = utilizador.U_ID;

        // Responder ao pedido
        return res.status(200).json({
            mensagem: "Login efetuado com sucesso!",
            utilizadorId: utilizador.U_ID
        });

    } catch (error) {

        console.error("Erro no login:", error);

        return res.status(500).json({
            mensagem: "Ocorreu um erro ao iniciar sessão."
        });
    }
};
// Consultar os dados do utilizador autenticado
const obterPerfil = async (req, res) => {

    try {

        // Obter o ID através da sessão
        const userId = req.session.userId;

        // Procurar o utilizador na base de dados
        const [utilizadores] = await db.promise().query(
            `SELECT
                U_ID,
                U_nome,
                U_data_nascimento,
                U_morada,
                U_email,
                U_telefone,
                U_genero,
                U_fotografia,
                U_documento,
                U_data_registo
            FROM Utilizadores
            WHERE U_ID = ?`,
            [userId]
        );

        // Verificar se o utilizador existe
        if (utilizadores.length === 0) {
            return res.status(404).json({
                mensagem: "Utilizador não encontrado."
            });
        }

        // Devolver os dados
        return res.status(200).json(utilizadores[0]);

    } catch (error) {

        console.error("Erro ao consultar perfil:", error);

        return res.status(500).json({
            mensagem: "Não foi possível carregar o perfil."
        });
    }
};

// Consultar a fotografia do utilizador autenticado
const obterFotografia = async (req, res) => {

    try {

        // Obter o ID do utilizador através da sessão
        const userId = req.session.userId;

        // Procurar a fotografia na base de dados
        const [utilizadores] = await db.promise().query(
            "SELECT U_fotografia FROM Utilizadores WHERE U_ID = ?",
            [userId]
        );

        // Verificar se o utilizador existe
        if (utilizadores.length === 0 || !utilizadores[0].U_fotografia) {
            return res.status(404).json({
                mensagem: "Fotografia não encontrada."
            });
        }

        // Construir o caminho da fotografia
        const caminhoFotografia = path.join(
            __dirname,
            "..",
            "uploads",
            "photos",
            utilizadores[0].U_fotografia
        );

        const caminhoResolvido = path.resolve(caminhoFotografia);
const pastaFotografias = path.resolve(__dirname, "..", "uploads", "photos");

if (!caminhoResolvido.startsWith(pastaFotografias + path.sep)) {
    return res.status(400).json({
        mensagem: "Caminho da fotografia inválido."
    });
}

        // Enviar a fotografia
        return res.sendFile(caminhoResolvido);

    } catch (error) {

        console.error("Erro ao consultar fotografia:", error);

        return res.status(500).json({
            mensagem: "Não foi possível carregar a fotografia."
        });
    }
};

// Consultar o documento de identificação do utilizador autenticado
const obterDocumento = async (req, res) => {

    try {

        // Obter o ID do utilizador através da sessão
        const userId = req.session.userId;

        // Procurar o documento na base de dados
        const [utilizadores] = await db.promise().query(
            "SELECT U_documento FROM Utilizadores WHERE U_ID = ?",
            [userId]
        );

        // Verificar se o utilizador tem documento
        if (utilizadores.length === 0 || !utilizadores[0].U_documento) {
            return res.status(404).json({
                mensagem: "Documento não encontrado."
            });
        }

        // Construir o caminho do documento
        const caminhoDocumento = path.join(
            __dirname,
            "..",
            "uploads",
            "documents",
            utilizadores[0].U_documento
        );

        // Resolver o caminho completo
        const caminhoResolvido = path.resolve(caminhoDocumento);

        const pastaDocumentos = path.resolve(
            __dirname,
            "..",
            "uploads",
            "documents"
        );

        // Garantir que o ficheiro está dentro da pasta permitida
        if (!caminhoResolvido.startsWith(pastaDocumentos + path.sep)) {
            return res.status(400).json({
                mensagem: "Caminho do documento inválido."
            });
        }

        // Enviar o documento
        return res.sendFile(caminhoResolvido);

    } catch (error) {

        console.error("Erro ao consultar documento:", error);

        return res.status(500).json({
            mensagem: "Não foi possível carregar o documento."
        });
    }
};
// Terminar a sessão do utilizador autenticado
const terminarSessao = (req, res) => {

    // Destruir a sessão atual
    req.session.destroy((error) => {

        if (error) {
            console.error("Erro ao terminar sessão:", error);

            return res.status(500).json({
                mensagem: "Não foi possível terminar a sessão."
            });
        }

        // Remover o cookie da sessão
        res.clearCookie("automarket_session");

        return res.status(200).json({
            mensagem: "Sessão terminada com sucesso!"
        });
    });
};

module.exports={
    registarUtilizador,
    iniciarSessao,
    obterPerfil,
    obterFotografia,
    obterDocumento,
    terminarSessao
};

