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
// Contentor dos automóveis publicados pelo utilizador
const myCarsContainer = document.getElementById("my-cars-container");

const publishCarButton = document.getElementById("publish-car-button");
// ID do anúncio que está a ser editado.
// null significa que estamos a criar um anúncio novo.
let anuncioEmEdicao = null;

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


// ==========================================
// CARREGAR OS MEUS AUTOMÓVEIS
// ==========================================

async function carregarMeusAnuncios() {

    try {

        // Consultar anúncios do utilizador autenticado
        const resposta = await fetch(
            `${API_URL}/anuncios/meus`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const anuncios = await resposta.json();

        // Verificar autenticação
        if (resposta.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!resposta.ok) {
            throw new Error(
                anuncios.mensagem ||
                "Não foi possível carregar os teus automóveis."
            );
        }

        // Limpar conteúdo anterior
        myCarsContainer.innerHTML = "";

        // Verificar se existem anúncios
        if (anuncios.length === 0) {

            const mensagem = document.createElement("p");

            mensagem.className = "empty-cars-message";
            mensagem.textContent =
                "Ainda não publicaste nenhum automóvel.";

            myCarsContainer.appendChild(mensagem);

            return;
        }

        // Criar cartão para cada automóvel
        anuncios.forEach((anuncio) => {

            const card = document.createElement("article");
            card.className = "my-car-card";

            // Fotografia
            const imagem = document.createElement("img");

            imagem.className = "my-car-image";
            imagem.alt = `${anuncio.A_marca} ${anuncio.A_modelo}`;

            if (anuncio.fotografia) {

                imagem.src =
                    `http://127.0.0.1:3000/uploads/${anuncio.fotografia}`;

            } else {

                imagem.alt = "Fotografia indisponível";

            }

            // Informação do automóvel
            const informacao = document.createElement("div");
            informacao.className = "my-car-info";

            const titulo = document.createElement("h3");

            titulo.textContent =
                `${anuncio.A_marca} ${anuncio.A_modelo}`;

            const detalhes = document.createElement("p");

            detalhes.textContent =
                `${anuncio.A_ano} · ${Number(anuncio.A_quilometros).toLocaleString("pt-PT")} km · ${anuncio.A_combustivel}`;

            const localidade = document.createElement("p");

            localidade.textContent = anuncio.A_localidade;

            const preco = document.createElement("p");

            preco.className = "my-car-price";

            preco.textContent =
                Number(anuncio.A_preco).toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "EUR"
                });
                // Estado do anúncio.
const estado = document.createElement("span");

estado.className = anuncio.A_estado === "Vendido"
    ? "my-car-status status-sold"
    : "my-car-status status-active";

estado.textContent = anuncio.A_estado;

                // Construir cartão
informacao.appendChild(titulo);
informacao.appendChild(detalhes);
informacao.appendChild(localidade);
informacao.appendChild(preco);
informacao.appendChild(estado);

// Área dos botões
const acoes = document.createElement("div");
acoes.className = "my-car-actions";

// Botão editar
const botaoEditar = document.createElement("button");

botaoEditar.type = "button";
botaoEditar.className = "edit-car-button";
botaoEditar.textContent = "Editar";

botaoEditar.addEventListener("click", () => {
    abrirEdicao(anuncio);
});

// Botão eliminar
const botaoEliminar = document.createElement("button");

botaoEliminar.type = "button";
botaoEliminar.className = "delete-car-button";
botaoEliminar.textContent = "Eliminar";

botaoEliminar.addEventListener("click", () => {
    eliminarMeuAnuncio(anuncio.A_ID);
});
// Botão para alterar o estado.
const botaoEstado = document.createElement("button");

botaoEstado.type = "button";
botaoEstado.className = "status-car-button";

botaoEstado.textContent = anuncio.A_estado === "Ativo"
    ? "Marcar como vendido"
    : "Reativar anúncio";

botaoEstado.addEventListener("click", () => {
    alterarEstadoAnuncio(anuncio.A_ID, anuncio.A_estado);
});

// Adicionar botões
acoes.appendChild(botaoEditar);
acoes.appendChild(botaoEstado);
acoes.appendChild(botaoEliminar);

// Construir cartão
card.appendChild(imagem);
card.appendChild(informacao);
card.appendChild(acoes);

myCarsContainer.appendChild(card);

        });

    } catch (erro) {

        console.error(
            "Erro ao carregar os meus automóveis:",
            erro
        );

        myCarsContainer.innerHTML = "";

        const mensagem = document.createElement("p");

        mensagem.className = "empty-cars-message error";
        mensagem.textContent =
            "Não foi possível carregar os teus automóveis.";

        myCarsContainer.appendChild(mensagem);

    }

}


// ---------- Eliminar automóvel ----------

async function eliminarMeuAnuncio(anuncioId) {

    const confirmar = window.confirm(
        "Tens a certeza de que pretendes eliminar este anúncio? Esta ação não pode ser desfeita."
    );

    if (!confirmar) {
        return;
    }

    try {

        const resposta = await fetch(
            `${API_URL}/anuncios/${anuncioId}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const resultado = await resposta.json();

        if (resposta.status === 401) {
            window.location.href = "index.html";
            return;
        }

        if (!resposta.ok) {
            throw new Error(
                resultado.mensagem || "Não foi possível eliminar o anúncio."
            );
        }

        alert("Anúncio eliminado com sucesso!");

        await carregarMeusAnuncios();

    } catch (erro) {

        console.error("Erro ao eliminar anúncio:", erro);

        alert(erro.message);
    }
}

// ---------- Alterar estado do automóvel ----------

async function alterarEstadoAnuncio(anuncioId, estadoAtual) {

    // Determinar o novo estado.
    const novoEstado = estadoAtual === "Ativo" ? "Vendido" : "Ativo";

    const confirmar = window.confirm(
        novoEstado === "Vendido"
            ? "Tens a certeza de que pretendes marcar este automóvel como vendido?"
            : "Pretendes voltar a ativar este anúncio?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const resposta = await fetch(
            `${API_URL}/anuncios/${anuncioId}/estado`,
            {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    estado: novoEstado
                })
            }
        );

        const resultado = await resposta.json();

        if (resposta.status === 401) {
            window.location.href = "index.html";
            return;
        }

        if (!resposta.ok) {
            throw new Error(
                resultado.mensagem || "Não foi possível alterar o estado."
            );
        }

        alert(resultado.mensagem);

        // Atualizar os anúncios apresentados no perfil.
        await carregarMeusAnuncios();

    } catch (erro) {

        console.error("Erro ao alterar estado:", erro);

        alert(erro.message);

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

        window.location.href = "index.html";


    } catch (erro) {

        console.error("Erro ao terminar sessão:", erro);

        alert("Não foi possível terminar a sessão.");

    }

}


// ---------- Abrir modal ----------

function abrirModal() {

    anuncioEmEdicao = null;

    carForm.reset();

    carFormMessage.textContent = "";
    carFormMessage.className = "form-message";

    carImages.required = true;

    publishCarButton.textContent = "Publicar automóvel";

    carModal.showModal();

    document.body.style.overflow = "hidden";
}

// ---------- Editar automóvel ----------

function abrirEdicao(anuncio) {

    // Guardar o ID do anúncio selecionado.
    anuncioEmEdicao = anuncio.A_ID;

    // Limpar mensagens anteriores.
    carForm.reset();

    carFormMessage.textContent = "";
    carFormMessage.className = "form-message";

    // Preencher os campos com os dados atuais.
    carForm.elements.namedItem("marca").value = anuncio.A_marca;
    carForm.elements.namedItem("modelo").value = anuncio.A_modelo;
    carForm.elements.namedItem("ano").value = anuncio.A_ano;
    carForm.elements.namedItem("quilometros").value = anuncio.A_quilometros;
    carForm.elements.namedItem("preco").value = anuncio.A_preco;
    carForm.elements.namedItem("combustivel").value = anuncio.A_combustivel;
    carForm.elements.namedItem("caixa").value = anuncio.A_caixa;
    carForm.elements.namedItem("segmento").value = anuncio.A_segmento || "";
    carForm.elements.namedItem("cilindrada").value = anuncio.A_cilindrada || "";
    carForm.elements.namedItem("potencia").value = anuncio.A_potencia || "";
    carForm.elements.namedItem("descricao").value = anuncio.A_descricao || "";
    carForm.elements.namedItem("localidade").value = anuncio.A_localidade;

    // Não obrigar a selecionar fotografias novamente.
    carImages.required = false;

    // Alterar o texto do botão.
    publishCarButton.textContent = "Guardar alterações";

    // Abrir o modal.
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

// ---------- Publicar ou editar automóvel ----------

async function publicarAutomovel() {

    if (!carForm.reportValidity()) {
        return;
    }

    const botaoPublicar = publishCarButton;
    const estaAEditar = anuncioEmEdicao !== null;

    try {

        carFormMessage.textContent = "";
        carFormMessage.className = "form-message";

        let resposta;

        botaoPublicar.disabled = true;

        if (estaAEditar) {

            // Preparar os dados para edição.
            const dadosAutomovel = Object.fromEntries(
                new FormData(carForm).entries()
            );

            // Não enviar o campo das fotografias.
            delete dadosAutomovel.imagens;

            botaoPublicar.textContent = "A guardar...";

            resposta = await fetch(
                `${API_URL}/anuncios/${anuncioEmEdicao}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dadosAutomovel)
                }
            );

        } else {

            // Validar fotografias apenas numa nova publicação.
            validarFotografias();

            const dadosAutomovel = new FormData(carForm);

            botaoPublicar.textContent = "A publicar...";

            resposta = await fetch(
                `${API_URL}/anuncios`,
                {
                    method: "POST",
                    credentials: "include",
                    body: dadosAutomovel
                }
            );

        }

        const resultado = await resposta.json().catch(() => ({}));

        if (resposta.status === 401) {
            throw new Error(
                "A tua sessão terminou. Inicia sessão novamente."
            );
        }

        if (!resposta.ok) {
            throw new Error(
                resultado.mensagem ||
                "Não foi possível guardar o anúncio."
            );
        }

        // Apresentar mensagem de sucesso.
        carFormMessage.textContent =
            resultado.mensagem || "Operação concluída com sucesso!";

        carFormMessage.classList.add("success");

        // Atualizar os anúncios apresentados no perfil.
        await carregarMeusAnuncios();

        // Fechar o modal.
        setTimeout(() => {

            anuncioEmEdicao = null;

            fecharModal();

            carForm.reset();

            carImages.required = true;

            botaoPublicar.textContent = "Publicar automóvel";

        }, 1200);

    } catch (erro) {

        console.error("Erro ao guardar automóvel:", erro);

        carFormMessage.textContent = erro.message;
        carFormMessage.classList.add("error");

    } finally {

        botaoPublicar.disabled = false;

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
carregarMeusAnuncios();