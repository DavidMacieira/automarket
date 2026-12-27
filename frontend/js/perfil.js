// =====================================================
// AutoMarket — Página de perfil
// =====================================================


// ---------- Elementos do perfil ----------

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileDate = document.getElementById("profile-date");

const userName = document.getElementById("user-name");
const userBirthDate = document.getElementById("user-birth-date");
const userAddress = document.getElementById("user-address");
const userEmail = document.getElementById("user-email");
const userPhone = document.getElementById("user-phone");
const userGender = document.getElementById("user-gender");

const photoStatus = document.getElementById("photo-status");
const photoLink = document.getElementById("photo-link");

const documentStatus = document.getElementById("document-status");
const documentLink = document.getElementById("document-link");

const profilePhoto = document.getElementById("profile-photo");

const logoutButton = document.getElementById("logout-button");


// ---------- Elementos do modal ----------

const carModal = document.getElementById("car-modal");

const openModalButton = document.getElementById("open-car-modal");
const closeModalButton = document.getElementById("close-car-modal");
const cancelModalButton = document.getElementById("cancel-car-modal");

const carForm = document.getElementById("add-car-form");
const carFormMessage = document.getElementById("car-form-message");

const carImages = document.getElementById("car-images");
const publishCarButton = document.getElementById("publish-car-button");


// Endereço da API
const API_URL = "http://127.0.0.1:3000/api";


// ---------- Formatar datas ----------

function formatarData(data) {

    if (!data) {
        return "Não disponível";
    }

    return new Date(data).toLocaleDateString("pt-PT");

}


// ---------- Carregar perfil ----------

async function carregarPerfil() {

    try {

        const resposta = await fetch(
            `${API_URL}/utilizadores/perfil`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const utilizador = await resposta.json();

        // Verificar se existe uma sessão ativa
        if (resposta.status === 401) {

            window.location.href = "login.html";
            return;

        }

        if (!resposta.ok) {

            throw new Error(
                utilizador.mensagem || "Erro ao carregar perfil."
            );

        }


        // Preencher identificação do utilizador

        profileName.textContent = utilizador.U_nome;
        profileEmail.textContent = utilizador.U_email;

        profileDate.textContent = formatarData(
            utilizador.U_data_registo
        );


        // Preencher informações pessoais

        userName.textContent = utilizador.U_nome;

        userBirthDate.textContent = formatarData(
            utilizador.U_data_nascimento
        );

        userAddress.textContent = utilizador.U_morada;
        userEmail.textContent = utilizador.U_email;

        userPhone.textContent = utilizador.U_telefone || "Não indicado";
        userGender.textContent = utilizador.U_genero;


        // Verificar fotografia

        photoStatus.textContent = utilizador.U_fotografia
            ? "Fotografia carregada"
            : "Sem fotografia";


        // Verificar documento

        documentStatus.textContent = utilizador.U_documento
            ? "Documento carregado"
            : "Sem documento";


        // Disponibilizar visualização do documento

        if (utilizador.U_documento) {

            documentLink.href =
                `${API_URL}/utilizadores/documento`;

            documentLink.hidden = false;

        } else {

            documentLink.hidden = true;

        }


        // Apresentar fotografia de perfil

        if (utilizador.U_fotografia) {

            const imagem = document.createElement("img");

            imagem.src =
                `${API_URL}/utilizadores/fotografia`;

            imagem.alt = "Fotografia de perfil";

            imagem.classList.add("profile-image");

            profilePhoto.innerHTML = "";
            profilePhoto.appendChild(imagem);

        } else {

            profilePhoto.style.display = "none";

        }


    } catch (erro) {

        console.error("Erro ao carregar perfil:", erro);

        alert("Não foi possível carregar os dados do perfil.");

    }

}


// ---------- Terminar sessão ----------

async function terminarSessao() {

    try {

        const resposta = await fetch(
            `${API_URL}/utilizadores/logout`,
            {
                method: "POST",
                credentials: "include"
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {

            throw new Error(
                resultado.mensagem || "Erro ao terminar sessão."
            );

        }

        window.location.href = "login.html";


    } catch (erro) {

        console.error("Erro ao terminar sessão:", erro);

        alert("Não foi possível terminar a sessão.");

    }

}


// ---------- Abrir modal ----------

function abrirModal() {

    carForm.reset();

    carFormMessage.textContent = "";
    carFormMessage.className = "form-message";

    carModal.showModal();

    document.body.style.overflow = "hidden";

}


// ---------- Fechar modal ----------

function fecharModal() {

    console.log("MODAL: função de fecho acionada");

    carModal.close();

    document.body.style.overflow = "";

}


// ---------- Fechar ao clicar no fundo ----------

carModal.addEventListener("click", (evento) => {

    if (evento.target === carModal) {

        fecharModal();

    }

});


// ---------- Validar fotografias ----------

function validarFotografias() {

    const ficheiros = carImages.files;

    if (ficheiros.length === 0) {

        throw new Error(
            "Deve selecionar pelo menos uma fotografia."
        );

    }

    if (ficheiros.length > 5) {

        throw new Error(
            "Pode selecionar no máximo 5 fotografias."
        );

    }

    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    for (const ficheiro of ficheiros) {

        if (!formatosPermitidos.includes(ficheiro.type)) {

            throw new Error(
                "Utilize apenas fotografias JPEG, PNG ou WebP."
            );

        }

        if (ficheiro.size > 5 * 1024 * 1024) {

            throw new Error(
                "Cada fotografia pode ter no máximo 5 MB."
            );

        }

    }

}


// ---------- Publicar automóvel ----------

// ---------- Publicar automóvel ----------

async function publicarAutomovel() {

    // Validar os campos obrigatórios do formulário.
    if (!carForm.reportValidity()) {
        return;
    }

    const botaoPublicar = publishCarButton;

    try {

        // Limpar mensagens anteriores.
        carFormMessage.textContent = "";
        carFormMessage.className = "form-message";

        // Validar fotografias.
        validarFotografias();

        // Preparar os dados.
        const dadosAutomovel = new FormData(carForm);

        // Impedir vários envios simultâneos.
        botaoPublicar.disabled = true;
        botaoPublicar.textContent = "A publicar...";

        console.log("PUBLICAÇÃO: a enviar pedido para a API...");

        // Enviar os dados para o backend.
        const resposta = await fetch(`${API_URL}/anuncios`, {
            method: "POST",
            credentials: "include",
            body: dadosAutomovel
        });

        // Interpretar a resposta.
        const resultado = await resposta.json().catch(() => ({}));

        console.log(
            "PUBLICAÇÃO: resposta recebida",
            resposta.status,
            resultado
        );

        if (resposta.status === 401) {
            throw new Error(
                "A tua sessão terminou. Inicia sessão novamente."
            );
        }

        if (!resposta.ok) {
            throw new Error(
                resultado.mensagem ||
                "Não foi possível publicar o automóvel."
            );
        }

        // Apresentar mensagem de sucesso.
        carFormMessage.textContent =
            resultado.mensagem ||
            "Automóvel publicado com sucesso!";

        carFormMessage.classList.add("success");

        // Limpar formulário.
        carForm.reset();

        // Fechar modal após uma pequena pausa.
        setTimeout(() => {
            fecharModal();
        }, 1200);

    } catch (erro) {

        console.error("Erro ao publicar automóvel:", erro);

        carFormMessage.textContent = erro.message;
        carFormMessage.classList.add("error");

    } finally {

        botaoPublicar.disabled = false;
        botaoPublicar.textContent = "Publicar automóvel";

    }

} 


// ---------- Associar eventos ----------

// Logout
logoutButton.addEventListener("click", terminarSessao);

// Abrir modal
openModalButton.addEventListener("click", abrirModal);

// Fechar modal
closeModalButton.addEventListener("click", fecharModal);

// Cancelar publicação
cancelModalButton.addEventListener("click", fecharModal);


// Publicar automóvel através do botão
publishCarButton.addEventListener("click", publicarAutomovel);


// ---------- Inicialização ----------

carregarPerfil();