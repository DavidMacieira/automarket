// =========================================
// AUTOMARKET — PUBLICAÇÃO DE AUTOMÓVEIS
// =========================================

// Endereços da API
const API_URL = "http://127.0.0.1:3000/api";

// Elementos HTML
const formulario = document.getElementById("publish-form");
const campoImagens = document.getElementById("imagens");
const mensagem = document.getElementById("form-message");
const botaoPublicar = document.querySelector(".btn-submit");


// =========================================
// 1. VERIFICAR AUTENTICAÇÃO
// =========================================

async function verificarSessao() {

    try {

        // Consultar o perfil do utilizador
        const resposta = await fetch(`${API_URL}/utilizadores/perfil`, {
            method: "GET",
            credentials: "include"
        });

        // Se não existir sessão, redirecionar para login
        if (resposta.status === 401) {
            alert("Tens de iniciar sessão para publicar um automóvel.");
            window.location.href = "login.html";
            return false;
        }

        if (!resposta.ok) {
            throw new Error("Não foi possível verificar a sessão.");
        }

        return true;

    } catch (erro) {

        console.error("Erro ao verificar sessão:", erro);

        mostrarMensagem(
            "Não foi possível contactar o servidor. Tenta novamente.",
            "error"
        );

        return false;
    }
}


// =========================================
// 2. MOSTRAR MENSAGENS
// =========================================

function mostrarMensagem(texto, tipo) {

    mensagem.textContent = texto;
    mensagem.className = tipo;
    mensagem.style.display = "block";

    // Deslocar a página até à mensagem
    mensagem.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// =========================================
// 3. VALIDAR FOTOGRAFIAS
// =========================================

function validarImagens(imagens) {

    // É obrigatório selecionar pelo menos uma imagem
    if (imagens.length === 0) {
        mostrarMensagem(
            "Seleciona pelo menos uma fotografia do automóvel.",
            "error"
        );

        return false;
    }

    // Máximo de cinco fotografias
    if (imagens.length > 5) {
        mostrarMensagem(
            "Só podes enviar até cinco fotografias.",
            "error"
        );

        return false;
    }

    // Formatos permitidos
    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    for (const imagem of imagens) {

        // Verificar formato
        if (!formatosPermitidos.includes(imagem.type)) {
            mostrarMensagem(
                "Formato inválido. Utiliza JPG, PNG ou WebP.",
                "error"
            );

            return false;
        }

        // Verificar tamanho máximo de 5 MB
        if (imagem.size > 5 * 1024 * 1024) {
            mostrarMensagem(
                "Cada fotografia pode ter no máximo 5 MB.",
                "error"
            );

            return false;
        }
    }

    return true;
}


// =========================================
// 4. ENVIAR ANÚNCIO
// =========================================

async function publicarAnuncio(evento) {

    // Impedir o comportamento normal do formulário
    evento.preventDefault();

    // Limpar mensagens anteriores
    mensagem.textContent = "";
    mensagem.className = "";
    mensagem.style.display = "none";

    // Verificar autenticação
    const autenticado = await verificarSessao();

    if (!autenticado) {
        return;
    }

    // Obter fotografias selecionadas
    const imagens = campoImagens.files;

    // Validar fotografias
    if (!validarImagens(imagens)) {
        return;
    }

    // Preparar os dados do formulário
    const dados = new FormData(formulario);

    // Impedir múltiplos envios
    botaoPublicar.disabled = true;
    botaoPublicar.textContent = "A publicar...";

    try {

        // Enviar os dados para o backend
        const resposta = await fetch(`${API_URL}/anuncios`, {
            method: "POST",
            credentials: "include",
            body: dados
        });

        // Converter resposta para JSON
        const resultado = await resposta.json();

        // Verificar se ocorreu algum erro
        if (!resposta.ok) {

            if (resposta.status === 401) {
                alert("A tua sessão terminou. Inicia sessão novamente.");
                window.location.href = "login.html";
                return;
            }

            throw new Error(
                resultado.mensagem || "Não foi possível publicar o anúncio."
            );
        }

        // Mostrar sucesso
        mostrarMensagem(
            "Anúncio publicado com sucesso! Vais ser redirecionado para a página inicial.",
            "success"
        );

        // Limpar formulário
        formulario.reset();

        // Redirecionar após dois segundos
        setTimeout(() => {
            window.location.href = "index.html";
        }, 2000);

    } catch (erro) {

        console.error("Erro ao publicar anúncio:", erro);

        mostrarMensagem(
            erro.message || "Ocorreu um erro ao publicar o anúncio.",
            "error"
        );

    } finally {

        // Reativar botão
        botaoPublicar.disabled = false;
        botaoPublicar.textContent = "Publicar anúncio";
    }
}


// =========================================
// 5. EVENTOS
// =========================================

// Quando o utilizador submete o formulário
formulario.addEventListener("submit", publicarAnuncio);


// =========================================
// 6. INICIALIZAÇÃO
// =========================================

// Verificar se existe sessão ao abrir a página
verificarSessao();