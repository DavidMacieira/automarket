// Verificar se existe um utilizador autenticado
const verificarAutenticacao = (req, res, next) => {

    // Verificar se existe um ID de utilizador na sessão
    if (!req.session.userId) {
        return res.status(401).json({
            mensagem: "Não tens autorização. Inicia sessão primeiro."
        });
    }

    // Se existir sessão, permitir continuar
    next();
};

// Exportar o middleware
module.exports = verificarAutenticacao;