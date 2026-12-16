// Importar a ligação à base de dados
const db = require("../config/database");

// Importar bcrypt para proteger as palavras-passe
const bcrypt = require("bcrypt");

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

// Exportar a função
module.exports = {
    registarUtilizador
};


//Agora o login do utiulizador 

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

module.exports={
    registarUtilizador,
    iniciarSessao,
    obterPerfil
};

