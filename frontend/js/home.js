// =========================================
// AUTOMARKET — PÁGINA PRINCIPAL
// =========================================

// Endereço da API
const API_URL = "http://127.0.0.1:3000/api/anuncios";

// Elementos HTML
const carsContainer = document.getElementById("carsContainer");
const searchInput = document.getElementById("searchInput");
const resultsCount = document.getElementById("resultsCount");

// Lista de anúncios recebidos da API
let anuncios = [];


// =========================================
// 1. CARREGAR ANÚNCIOS DA API
// =========================================

async function carregarAnuncios() {
    try {
        // Pedir os anúncios ao backend
        const resposta = await fetch(API_URL);

        // Verificar se o pedido foi bem-sucedido
        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os anúncios.");
        }

        // Converter a resposta para JSON
        anuncios = await resposta.json();

        // Apresentar os anúncios
        apresentarAnuncios(anuncios);

    } catch (erro) {
        console.error("Erro:", erro);

        carsContainer.innerHTML = `
            <p class="empty-message">
                Não foi possível carregar os automóveis.
                Tenta novamente mais tarde.
            </p>
        `;

        resultsCount.textContent = "";
    }
}


// =========================================
// 2. APRESENTAR ANÚNCIOS
// =========================================

function apresentarAnuncios(lista) {

    // Limpar os cartões anteriores
    carsContainer.innerHTML = "";

    // Verificar se existem anúncios
    if (lista.length === 0) {
        carsContainer.innerHTML = `
            <p class="empty-message">
                Não existem automóveis disponíveis.
            </p>
        `;

        resultsCount.textContent = "0 automóveis encontrados";
        return;
    }

    // Criar um cartão para cada anúncio
    lista.forEach(anuncio => {

        const cartao = document.createElement("article");
        cartao.classList.add("card");

        const fotografia = anuncio.fotografia
    ? `http://127.0.0.1:3000/uploads/${anuncio.fotografia}`
    : "";

        // Criar a estrutura do cartão
        const imagem = document.createElement("div");
        imagem.classList.add("card-photo");

        if (fotografia) {
            const img = document.createElement("img");
            img.src = fotografia;
            img.alt = `${anuncio.A_marca} ${anuncio.A_modelo}`;
            img.loading = "lazy";
            imagem.appendChild(img);
        }

        const conteudo = document.createElement("div");
        conteudo.classList.add("card-content");

        const marca = document.createElement("p");
        marca.classList.add("card-brand");
        marca.textContent = anuncio.A_marca;

        const titulo = document.createElement("h3");
        titulo.classList.add("card-title");
        titulo.textContent = anuncio.A_modelo;

        const especificacoes = document.createElement("ul");
        especificacoes.classList.add("card-specs");

        const dados = [
            `${anuncio.A_ano}`,
            `${Number(anuncio.A_quilometros).toLocaleString("pt-PT")} km`,
            anuncio.A_combustivel,
            anuncio.A_caixa
        ];

        dados.forEach(dado => {
            const item = document.createElement("li");
            item.textContent = dado;
            especificacoes.appendChild(item);
        });

        const rodape = document.createElement("div");
        rodape.classList.add("card-foot");

        const preco = document.createElement("p");
        preco.classList.add("card-price");
        preco.textContent = `${Number(anuncio.A_preco).toLocaleString("pt-PT")} €`;

        const localidade = document.createElement("p");
        localidade.classList.add("card-location");
        localidade.textContent = anuncio.A_localidade;

        rodape.appendChild(preco);
        rodape.appendChild(localidade);

        conteudo.appendChild(marca);
        conteudo.appendChild(titulo);
        conteudo.appendChild(especificacoes);
        conteudo.appendChild(rodape);

        cartao.appendChild(imagem);
        cartao.appendChild(conteudo);

        carsContainer.appendChild(cartao);
    });

    // Atualizar o número de resultados
    resultsCount.textContent =
        `${lista.length} ${lista.length === 1 ? "automóvel encontrado" : "automóveis encontrados"}`;
}


// =========================================
// 3. PESQUISAR AUTOMÓVEIS
// =========================================

function pesquisarAnuncios() {

    // Obter o texto escrito na pesquisa
    const pesquisa = searchInput.value.trim().toLowerCase();

    // Filtrar por marca ou modelo
    const resultados = anuncios.filter(anuncio => {

        const marca = anuncio.A_marca.toLowerCase();
        const modelo = anuncio.A_modelo.toLowerCase();

        return marca.includes(pesquisa) || modelo.includes(pesquisa);
    });

    // Apresentar apenas os resultados encontrados
    apresentarAnuncios(resultados);
}


// =========================================
// 4. EVENTOS
// =========================================

// Pesquisar sempre que o utilizador escreve
searchInput.addEventListener("input", pesquisarAnuncios);


// =========================================
// 5. INICIALIZAÇÃO
// =========================================

// Carregar os anúncios quando a página abre
carregarAnuncios();