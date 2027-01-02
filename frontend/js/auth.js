// ==========================================
// AUTOMARKET — PROTEÇÃO DE PÁGINAS
// ==========================================

const API_URL = "http://127.0.0.1:3000/api";

// Verificar se existe uma sessão ativa.
async function verificarSessao() {

    try {

        const resposta = await fetch(
            `${API_URL}/utilizadores/perfil`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        // Se não existir sessão, voltar ao login.
        if (resposta.status === 401) {

            window.location.replace("index.html");

            return false;
        }

        if (!resposta.ok) {

            throw new Error("Não foi possível verificar a sessão.");

        }

        return true;

    } catch (erro) {

        console.error("Erro ao verificar sessão:", erro);

        window.location.replace("index.html");

        return false;
    }

}

// Executar a verificação.
verificarSessao();