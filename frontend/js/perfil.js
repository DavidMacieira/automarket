// Obter os elementos HTML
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
// Formatar datas para o formato português
function formatarData(data) {
    if (!data) return "Não disponível";

    return new Date(data).toLocaleDateString("pt-PT");
}

// Consultar os dados do utilizador autenticado
async function carregarPerfil() {
    try {
        const resposta = await fetch(
            "http://127.0.0.1:3000/api/utilizadores/perfil",
            {
                method: "GET",
                credentials: "include"
            }
        );

        const utilizador = await resposta.json();

        // Se não existir sessão, encaminhar para o login
        if (resposta.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!resposta.ok) {
            throw new Error(utilizador.mensagem || "Erro ao carregar perfil.");
        }

        // Preencher os dados principais
        profileName.textContent = utilizador.U_nome;
        profileEmail.textContent = utilizador.U_email;
        profileDate.textContent = formatarData(utilizador.U_data_registo);

        // Preencher os dados pessoais
        userName.textContent = utilizador.U_nome;
        userBirthDate.textContent = formatarData(utilizador.U_data_nascimento);
        userAddress.textContent = utilizador.U_morada;
        userEmail.textContent = utilizador.U_email;
        userPhone.textContent = utilizador.U_telefone || "Não indicado";
        userGender.textContent = utilizador.U_genero;

        // Indicar se existem ficheiros associados à conta
        photoStatus.textContent = utilizador.U_fotografia
            ? "Fotografia carregada"
            : "Sem fotografia";

        documentStatus.textContent = utilizador.U_documento
            ? "Documento carregado"
            : "Sem documento";

            // Disponibilizar a visualização do documento
if (utilizador.U_documento) {

    documentLink.href = "http://127.0.0.1:3000/api/utilizadores/documento";

    documentLink.textContent = "Visualizar";

    documentLink.hidden = false;

} else {

    documentLink.hidden = true;

}

            // Apresentar a fotografia através da rota protegida
if (utilizador.U_fotografia) {

    // Criar elemento de imagem
    const imagem = document.createElement("img");

    // Indicar onde está guardada a fotografia
    imagem.src = "http://127.0.0.1:3000/api/utilizadores/fotografia";

    // Texto alternativo
    imagem.alt = "Fotografia de perfil";

    // Aplicar classe CSS
    imagem.classList.add("profile-image");

    // Substituir o ícone pela fotografia
    profilePhoto.innerHTML = "";
    profilePhoto.appendChild(imagem);

} else {
    profilePhoto.style.display = "none";
}


    } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
        alert("Não foi possível carregar os dados do perfil.");
    }

    // Terminar sessão do utilizador
async function terminarSessao() {

    try {

        const resposta = await fetch(
            "http://127.0.0.1:3000/api/utilizadores/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem || "Erro ao terminar sessão.");
        }

        // Encaminhar o utilizador para o login
        window.location.href = "login.html";

    } catch (erro) {

        console.error("Erro ao terminar sessão:", erro);

        alert("Não foi possível terminar a sessão.");

    }
}

// Associar a função ao botão
logoutButton.addEventListener("click", terminarSessao);
}

// Carregar o perfil quando a página estiver pronta
carregarPerfil();