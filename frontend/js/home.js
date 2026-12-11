/* =========================================================
   AutoMarket — Página inicial

   Os dados são guardados temporariamente em localStorage.
   Esta camada será substituída pela API Node.js + Express.

   Estrutura compatível com as tabelas MySQL:
   - Utilizadores
   - Anuncios
   - Imagens_Anuncios
========================================================= */

"use strict";

/* =========================================================
   1. CONFIGURAÇÃO E ELEMENTOS HTML
========================================================= */

const STORAGE_KEYS = {
  cars: "am_cars",
  user: "am_user"
};

const ELEMENTS = {
  filters: document.getElementById("filters"),
  search: document.getElementById("f-q"),
  brandFilter: document.getElementById("f-brand"),
  yearFilter: document.getElementById("f-year"),
  maxPriceFilter: document.getElementById("f-max"),
  fuelFilter: document.getElementById("f-fuel"),
  sortFilter: document.getElementById("f-sort"),

  grid: document.getElementById("grid"),
  listTitle: document.getElementById("list-title"),
  count: document.getElementById("count"),

  btnMine: document.getElementById("btn-mine"),
  btnNew: document.getElementById("btn-new"),
  btnLogin: document.getElementById("btn-login"),
  btnLogout: document.getElementById("btn-logout"),

  modal: document.getElementById("modal"),
  carForm: document.getElementById("car-form"),
  modalTitle: document.getElementById("modal-title"),

  toast: document.getElementById("toast")
};

const FORM_FIELDS = {
  id: document.getElementById("c-id"),
  brand: document.getElementById("c-brand"),
  model: document.getElementById("c-model"),
  year: document.getElementById("c-year"),
  kilometres: document.getElementById("c-km"),
  price: document.getElementById("c-price"),
  fuel: document.getElementById("c-fuel"),
  gearbox: document.getElementById("c-gearbox"),
  segment: document.getElementById("c-segment"),
  engineCapacity: document.getElementById("c-engine"),
  power: document.getElementById("c-power"),
  location: document.getElementById("c-location"),
  image: document.getElementById("c-image"),
  description: document.getElementById("c-description")
};


/* =========================================================
   2. DADOS DE DEMONSTRAÇÃO
========================================================= */

const DEMO_CARS = [
  {
    A_ID: "demo-1",
    U_ID: "demo",
    A_marca: "Mercedes-Benz",
    A_modelo: "G 63 AMG",
    A_ano: 2021,
    A_quilometros: 28000,
    A_preco: 189000,
    A_combustivel: "Gasolina",
    A_caixa: "Automática",
    A_segmento: "SUV",
    A_cilindrada: 3982,
    A_potencia: 585,
    A_descricao: "Mercedes-AMG G 63 em excelente estado.",
    A_localidade: "Porto",
    A_estado: "Ativo",
    A_data_publicacao: "2026-12-01T10:00:00.000Z",
    imagens: []
  },

  {
    A_ID: "demo-2",
    U_ID: "demo",
    A_marca: "BMW",
    A_modelo: "Série 3 320d",
    A_ano: 2019,
    A_quilometros: 82000,
    A_preco: 27500,
    A_combustivel: "Diesel",
    A_caixa: "Automática",
    A_segmento: "Berlina",
    A_cilindrada: 1995,
    A_potencia: 190,
    A_descricao: "BMW Série 3 com manutenção em dia.",
    A_localidade: "Braga",
    A_estado: "Ativo",
    A_data_publicacao: "2026-11-28T10:00:00.000Z",
    imagens: []
  },

  {
    A_ID: "demo-3",
    U_ID: "demo",
    A_marca: "Toyota",
    A_modelo: "RAV4 Hybrid",
    A_ano: 2021,
    A_quilometros: 41000,
    A_preco: 33900,
    A_combustivel: "Híbrido",
    A_caixa: "Automática",
    A_segmento: "SUV",
    A_cilindrada: 2487,
    A_potencia: 218,
    A_descricao: "SUV híbrido espaçoso e económico.",
    A_localidade: "Vila do Conde",
    A_estado: "Ativo",
    A_data_publicacao: "2026-11-25T10:00:00.000Z",
    imagens: []
  },

  {
    A_ID: "demo-4",
    U_ID: "demo",
    A_marca: "Tesla",
    A_modelo: "Model 3",
    A_ano: 2022,
    A_quilometros: 19000,
    A_preco: 36900,
    A_combustivel: "Elétrico",
    A_caixa: "Automática",
    A_segmento: "Berlina",
    A_cilindrada: null,
    A_potencia: 283,
    A_descricao: "Tesla Model 3 em ótimo estado.",
    A_localidade: "Matosinhos",
    A_estado: "Ativo",
    A_data_publicacao: "2026-11-20T10:00:00.000Z",
    imagens: []
  }
];


/* =========================================================
   3. CAMADA DE DADOS TEMPORÁRIA
========================================================= */

/*
 * Esta camada isola o acesso aos dados.
 * Mais tarde, será substituída por pedidos fetch()
 * à API desenvolvida com Node.js e Express.
 */

const carRepository = {

  getAll() {
    try {
      const storedCars = localStorage.getItem(STORAGE_KEYS.cars);

      if (storedCars !== null) {
        const parsedCars = JSON.parse(storedCars);

        return Array.isArray(parsedCars)
          ? parsedCars
          : [];
      }

    } catch (error) {
      console.error("Erro ao ler anúncios guardados:", error);
    }

    this.saveAll(DEMO_CARS);

    return [...DEMO_CARS];
  },


  saveAll(cars) {
    try {
      localStorage.setItem(
        STORAGE_KEYS.cars,
        JSON.stringify(cars)
      );

      return true;

    } catch (error) {
      console.error("Erro ao guardar anúncios:", error);

      showToast(
        "Não foi possível guardar os dados neste navegador."
      );

      return false;
    }
  },


  create(car) {
    const cars = this.getAll();

    cars.push(car);

    return this.saveAll(cars);
  },


  update(id, updatedFields) {
    const cars = this.getAll();

    const carIndex = cars.findIndex(
      car => String(car.A_ID) === String(id)
    );

    if (carIndex === -1) {
      return false;
    }

    cars[carIndex] = {
      ...cars[carIndex],
      ...updatedFields
    };

    return this.saveAll(cars);
  },


  delete(id) {
    const cars = this.getAll();

    const remainingCars = cars.filter(
      car => String(car.A_ID) !== String(id)
    );

    return this.saveAll(remainingCars);
  }

};


/* =========================================================
   4. ESTADO DA APLICAÇÃO
========================================================= */

let currentUser = readCurrentUser();

let showingOnlyMine = false;

let toastTimeout = null;


/* =========================================================
   5. FUNÇÕES UTILITÁRIAS
========================================================= */

function readCurrentUser() {
  try {
    const storedUser = localStorage.getItem(STORAGE_KEYS.user);

    return storedUser
      ? JSON.parse(storedUser)
      : null;

  } catch (error) {
    console.error("Erro ao ler a sessão:", error);

    return null;
  }
}


function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => {

    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];

  });
}


function formatCurrency(value) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}


function formatKilometres(value) {
  return `${new Intl.NumberFormat("pt-PT").format(Number(value) || 0)} km`;
}


function getPrimaryImage(car) {

  const primaryImage = Array.isArray(car.imagens)
    ? car.imagens.find(image => image.I_principal) || car.imagens[0]
    : null;

  const imagePath = primaryImage?.I_caminho || car.imageUrl || "";

  return isSafeImageUrl(imagePath)
    ? imagePath
    : "";
}


function isSafeImageUrl(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );

  } catch {
    return false;
  }
}


function getUserId(user) {
  return user?.U_ID ?? user?.id ?? null;
}


function getUserName(user) {
  return user?.U_nome ?? user?.nome ?? "utilizador";
}


function isCarOwner(car) {
  const userId = getUserId(currentUser);

  return (
    userId !== null &&
    String(car.U_ID) === String(userId)
  );
}


function showToast(message) {

  ELEMENTS.toast.textContent = message;

  ELEMENTS.toast.classList.add("is-visible");

  window.clearTimeout(toastTimeout);

  toastTimeout = window.setTimeout(() => {

    ELEMENTS.toast.classList.remove("is-visible");

  }, 2800);

}


function createId() {

  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;

}


/* =========================================================
   6. FILTROS E ORDENAÇÃO
========================================================= */

function getFilteredCars() {

  const searchTerm = ELEMENTS.search.value
    .trim()
    .toLocaleLowerCase("pt-PT");

  const selectedBrand = ELEMENTS.brandFilter.value;

  const minimumYear = Number(ELEMENTS.yearFilter.value) || 0;

  const maximumPrice = ELEMENTS.maxPriceFilter.value === ""
    ? Infinity
    : Number(ELEMENTS.maxPriceFilter.value);

  const selectedFuel = ELEMENTS.fuelFilter.value;

  const sortOrder = ELEMENTS.sortFilter.value;


  const filteredCars = carRepository.getAll().filter(car => {

    const searchableText = `${car.A_marca} ${car.A_modelo}`
      .toLocaleLowerCase("pt-PT");

    const matchesSearch = searchableText.includes(searchTerm);

    const matchesBrand =
      !selectedBrand || car.A_marca === selectedBrand;

    const matchesYear =
      Number(car.A_ano) >= minimumYear;

    const matchesPrice =
      Number(car.A_preco) <= maximumPrice;

    const matchesFuel =
      !selectedFuel || car.A_combustivel === selectedFuel;

    const matchesOwner =
      !showingOnlyMine || isCarOwner(car);


    return (
      matchesSearch &&
      matchesBrand &&
      matchesYear &&
      matchesPrice &&
      matchesFuel &&
      matchesOwner
    );

  });


  return sortCars(filteredCars, sortOrder);

}


function sortCars(cars, sortOrder) {

  const sortedCars = [...cars];

  switch (sortOrder) {

    case "asc":

      return sortedCars.sort(
        (a, b) => Number(a.A_preco) - Number(b.A_preco)
      );


    case "desc":

      return sortedCars.sort(
        (a, b) => Number(b.A_preco) - Number(a.A_preco)
      );


    case "year":

      return sortedCars.sort(
        (a, b) => Number(b.A_ano) - Number(a.A_ano)
      );


    case "new":

    default:

      return sortedCars.sort(
        (a, b) =>
          new Date(b.A_data_publicacao).getTime() -
          new Date(a.A_data_publicacao).getTime()
      );

  }

}


function updateBrandOptions() {

  const selectedBrand = ELEMENTS.brandFilter.value;

  const brands = [
    ...new Set(
      carRepository.getAll()
        .map(car => car.A_marca)
        .filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b, "pt-PT"));


  ELEMENTS.brandFilter.innerHTML = [

    '<option value="">Todas as marcas</option>',

    ...brands.map(brand => `
      <option value="${escapeHTML(brand)}">
        ${escapeHTML(brand)}
      </option>
    `)

  ].join("");


  if (brands.includes(selectedBrand)) {
    ELEMENTS.brandFilter.value = selectedBrand;
  }

}


/* =========================================================
   7. APRESENTAÇÃO DOS ANÚNCIOS
========================================================= */

function renderCars() {

  const cars = getFilteredCars();

  ELEMENTS.listTitle.textContent = showingOnlyMine
    ? "Os meus anúncios"
    : "Anúncios";


  ELEMENTS.count.textContent = `${cars.length} ${
    cars.length === 1
      ? "resultado"
      : "resultados"
  }`;


  if (cars.length === 0) {

    ELEMENTS.grid.innerHTML = `
      <p class="empty">
        ${
          showingOnlyMine
            ? "Ainda não tem anúncios publicados."
            : "Não foram encontrados anúncios com os critérios selecionados."
        }
      </p>
    `;

    return;
  }


  ELEMENTS.grid.innerHTML = cars
    .map(createCarCard)
    .join("");

}


function createCarCard(car) {

  const isOwner = isCarOwner(car);

  const isSold = car.A_estado === "Vendido";

  const imageUrl = getPrimaryImage(car);


  const imageMarkup = imageUrl

    ? `
      <img
        src="${escapeHTML(imageUrl)}"
        alt="${escapeHTML(`${car.A_marca} ${car.A_modelo}`)}"
        loading="lazy"
      >
    `

    : `
      <div class="photo-placeholder">
        <span>${escapeHTML(car.A_marca)}</span>
        <small>Sem fotografia</small>
      </div>
    `;


  const statusMarkup = isSold
    ? '<span class="status-badge">Vendido</span>'
    : "";


  const actionsMarkup = isOwner
    ? createOwnerActions(car)
    : createVisitorActions(car, isSold);


  return `
    <article class="card ${isSold ? "is-sold" : ""}">

      <div class="card-photo">

        ${imageMarkup}

        ${statusMarkup}

      </div>


      <div class="card-content">

        <p class="card-brand">
          ${escapeHTML(car.A_marca)}
        </p>

        <h3 class="card-title">
          ${escapeHTML(car.A_modelo)}
        </h3>


        <ul class="card-specs">

          <li>${escapeHTML(car.A_ano)}</li>

          <li>${formatKilometres(car.A_quilometros)}</li>

          <li>${escapeHTML(car.A_combustivel)}</li>

        </ul>


        <div class="card-foot">

          <p class="card-price">
            ${formatCurrency(car.A_preco)}
          </p>

          <p class="card-location">
            ${escapeHTML(car.A_localidade)}
          </p>

        </div>


        <div class="card-actions">

          ${actionsMarkup}

        </div>

      </div>

    </article>
  `;

}


function createOwnerActions(car) {

  const actionLabel = car.A_estado === "Vendido"
    ? "Reativar anúncio"
    : "Marcar vendido";


  return `

    <button
      class="btn ghost small"
      type="button"
      data-action="edit"
      data-id="${escapeHTML(car.A_ID)}"
    >
      Editar
    </button>


    <button
      class="btn ghost small"
      type="button"
      data-action="toggle-status"
      data-id="${escapeHTML(car.A_ID)}"
    >
      ${actionLabel}
    </button>


    <button
      class="btn danger small"
      type="button"
      data-action="delete"
      data-id="${escapeHTML(car.A_ID)}"
    >
      Eliminar
    </button>

  `;

}


function createVisitorActions(car, isSold) {

  if (isSold) {

    return `
      <span class="card-meta">
        Este automóvel já foi vendido.
      </span>
    `;

  }


  return `

    <button
      class="btn primary small"
      type="button"
      data-action="contact"
      data-id="${escapeHTML(car.A_ID)}"
    >
      Contactar vendedor
    </button>

  `;

}


/* =========================================================
   8. SESSÃO E NAVEGAÇÃO
========================================================= */

function renderUserNavigation() {

  const isLoggedIn = Boolean(currentUser);

  ELEMENTS.btnLogin.hidden = isLoggedIn;

  ELEMENTS.btnLogout.hidden = !isLoggedIn;

  ELEMENTS.btnMine.hidden = !isLoggedIn;


  if (isLoggedIn) {

    ELEMENTS.btnLogout.textContent =
      `Sair (${getUserName(currentUser)})`;

  }

}


function requireAuthentication() {

  if (currentUser) {
    return true;
  }

  window.location.href = "login.html";

  return false;

}


function logout() {

  localStorage.removeItem(STORAGE_KEYS.user);

  currentUser = null;

  showingOnlyMine = false;


  ELEMENTS.btnMine.textContent = "Os meus anúncios";

  renderUserNavigation();

  renderCars();

  showToast("Sessão terminada.");

}


/* =========================================================
   9. FORMULÁRIO DE ANÚNCIOS
========================================================= */

function openCarForm(car = null) {

  if (!requireAuthentication()) {
    return;
  }


  ELEMENTS.carForm.reset();

  ELEMENTS.modalTitle.textContent = car
    ? "Editar anúncio"
    : "Novo anúncio";


  FORM_FIELDS.id.value = car
    ? car.A_ID
    : "";


  if (car) {

    FORM_FIELDS.brand.value = car.A_marca || "";

    FORM_FIELDS.model.value = car.A_modelo || "";

    FORM_FIELDS.year.value = car.A_ano ?? "";

    FORM_FIELDS.kilometres.value = car.A_quilometros ?? "";

    FORM_FIELDS.price.value = car.A_preco ?? "";

    FORM_FIELDS.fuel.value = car.A_combustivel || "";

    FORM_FIELDS.gearbox.value = car.A_caixa || "";

    FORM_FIELDS.segment.value = car.A_segmento || "";

    FORM_FIELDS.engineCapacity.value = car.A_cilindrada ?? "";

    FORM_FIELDS.power.value = car.A_potencia ?? "";

    FORM_FIELDS.location.value = car.A_localidade || "";

    FORM_FIELDS.description.value = car.A_descricao || "";

    FORM_FIELDS.image.value = getPrimaryImage(car);

  }


  ELEMENTS.modal.showModal();

}


function readCarForm() {

  const formData = {

    A_marca: FORM_FIELDS.brand.value.trim(),

    A_modelo: FORM_FIELDS.model.value.trim(),

    A_ano: Number(FORM_FIELDS.year.value),

    A_quilometros: Number(FORM_FIELDS.kilometres.value),

    A_preco: Number(FORM_FIELDS.price.value),

    A_combustivel: FORM_FIELDS.fuel.value,

    A_caixa: FORM_FIELDS.gearbox.value,

    A_segmento: FORM_FIELDS.segment.value.trim() || null,

    A_cilindrada: FORM_FIELDS.engineCapacity.value === ""
      ? null
      : Number(FORM_FIELDS.engineCapacity.value),

    A_potencia: FORM_FIELDS.power.value === ""
      ? null
      : Number(FORM_FIELDS.power.value),

    A_localidade: FORM_FIELDS.location.value.trim(),

    A_descricao: FORM_FIELDS.description.value.trim() || null,

    imagens: []

  };


  const imageUrl = FORM_FIELDS.image.value.trim();


  if (imageUrl) {

    if (!isSafeImageUrl(imageUrl)) {

      throw new Error(
        "A fotografia deve utilizar um endereço HTTP ou HTTPS válido."
      );

    }


    formData.imagens = [

      {
        I_caminho: imageUrl,
        I_principal: true
      }

    ];

  }


  return formData;

}


/* =========================================================
   10. VALIDAÇÃO DOS DADOS
========================================================= */

function validateCarData(car) {

  const currentYear = new Date().getFullYear();


  if (!car.A_marca || !car.A_modelo || !car.A_localidade) {

    throw new Error(
      "Preencha a marca, o modelo e a localidade."
    );

  }


  if (
    !Number.isInteger(car.A_ano) ||
    car.A_ano < 1950 ||
    car.A_ano > currentYear
  ) {

    throw new Error(
      `O ano deve estar entre 1950 e ${currentYear}.`
    );

  }


  if (
    !Number.isFinite(car.A_quilometros) ||
    car.A_quilometros < 0
  ) {

    throw new Error(
      "Introduza um número de quilómetros válido."
    );

  }


  if (
    !Number.isFinite(car.A_preco) ||
    car.A_preco < 0
  ) {

    throw new Error(
      "Introduza um preço válido."
    );

  }


  if (
    car.A_cilindrada !== null &&
    car.A_cilindrada < 0
  ) {

    throw new Error(
      "A cilindrada não pode ser negativa."
    );

  }


  if (
    car.A_potencia !== null &&
    car.A_potencia < 0
  ) {

    throw new Error(
      "A potência não pode ser negativa."
    );

  }

}


/* =========================================================
   11. CRIAR E ATUALIZAR ANÚNCIOS
========================================================= */

function handleCarFormSubmit(event) {

  event.preventDefault();


  if (!ELEMENTS.carForm.reportValidity()) {
    return;
  }


  try {

    const carData = readCarForm();

    validateCarData(carData);


    const carId = FORM_FIELDS.id.value;


    if (carId) {

      updateCar(carId, carData);

    } else {

      createCar(carData);

    }


    ELEMENTS.modal.close();

    updateBrandOptions();

    renderCars();


  } catch (error) {

    showToast(
      error.message || "Não foi possível guardar o anúncio."
    );

  }

}


function createCar(carData) {

  const userId = getUserId(currentUser);


  if (userId === null) {

    showToast(
      "Não foi possível identificar o utilizador."
    );

    return;

  }


  const newCar = {

    A_ID: createId(),

    U_ID: userId,

    ...carData,

    A_estado: "Ativo",

    A_data_publicacao: new Date().toISOString()

  };


  if (carRepository.create(newCar)) {

    showToast("Anúncio publicado.");

  }

}


function updateCar(carId, carData) {

  const existingCar = carRepository.getAll().find(

    car => String(car.A_ID) === String(carId)

  );


  if (!existingCar || !isCarOwner(existingCar)) {

    showToast(
      "Não tem permissão para editar este anúncio."
    );

    return;

  }


  const updatedCar = {

    ...carData,

    // Preservar o estado e a data de publicação originais.
    A_estado: existingCar.A_estado,

    A_data_publicacao: existingCar.A_data_publicacao,

    U_ID: existingCar.U_ID,

    A_ID: existingCar.A_ID

  };


  if (carRepository.update(carId, updatedCar)) {

    showToast("Anúncio atualizado.");

  }

}


/* =========================================================
   12. AÇÕES DOS CARTÕES
========================================================= */

function handleGridClick(event) {

  const button = event.target.closest("button[data-action]");


  if (!button) {
    return;
  }


  const car = carRepository.getAll().find(

    item => String(item.A_ID) === String(button.dataset.id)

  );


  if (!car) {

    showToast(
      "O anúncio já não está disponível."
    );

    return;

  }


  const action = button.dataset.action;


  if (action === "contact") {

    contactSeller(car);

    return;

  }


  // A autorização definitiva terá de ser validada no backend.
  if (!isCarOwner(car)) {

    showToast(
      "Só o proprietário pode alterar este anúncio."
    );

    return;

  }


  if (action === "edit") {

    openCarForm(car);

    return;

  }


  if (action === "toggle-status") {

    toggleCarStatus(car);

    return;

  }


  if (action === "delete") {

    deleteCar(car);

  }

}


/* =========================================================
   13. CONTACTO DO VENDEDOR
========================================================= */

function contactSeller(car) {

  if (car.A_estado === "Vendido") {

    showToast(
      "Este automóvel já foi vendido."
    );

    return;

  }


  /*
   * A tabela Anuncios não guarda contacto.
   * O backend irá obter o telefone do proprietário através
   * da relação Anuncios.U_ID -> Utilizadores.U_ID.
   */

  const seller = String(car.U_ID) === String(getUserId(currentUser))
    ? currentUser
    : null;


  const phone = seller?.U_telefone ?? seller?.telefone ?? null;


  if (phone) {

    showToast(
      `Contacto do vendedor: ${phone}`
    );

    return;

  }


  showToast(
    "O contacto ficará disponível quando o backend estiver ligado."
  );

}


/* =========================================================
   14. ALTERAR ESTADO E ELIMINAR ANÚNCIOS
========================================================= */

function toggleCarStatus(car) {

  const newStatus = car.A_estado === "Vendido"
    ? "Ativo"
    : "Vendido";


  if (carRepository.update(car.A_ID, {
    A_estado: newStatus
  })) {

    showToast(

      newStatus === "Vendido"
        ? "Anúncio marcado como vendido."
        : "Anúncio reativado."

    );

    renderCars();

  }

}


function deleteCar(car) {

  const confirmed = window.confirm(

    "Tem a certeza de que pretende eliminar este anúncio? Esta ação não pode ser desfeita."

  );


  if (!confirmed) {
    return;
  }


  if (carRepository.delete(car.A_ID)) {

    updateBrandOptions();

    renderCars();

    showToast("Anúncio eliminado.");

  }

}


/* =========================================================
   15. EVENTOS
========================================================= */

function registerEventListeners() {

  // Atualizar anúncios quando os filtros mudam.
  ELEMENTS.filters.addEventListener(
    "input",
    renderCars
  );


  ELEMENTS.filters.addEventListener(
    "change",
    renderCars
  );


  ELEMENTS.filters.addEventListener("submit", event => {

    event.preventDefault();

  });


  // Limpar filtros.
  ELEMENTS.filters.addEventListener("reset", () => {

    window.setTimeout(renderCars, 0);

  });


  // Eventos dos cartões.
  ELEMENTS.grid.addEventListener(
    "click",
    handleGridClick
  );


  // Submissão do formulário.
  ELEMENTS.carForm.addEventListener(
    "submit",
    handleCarFormSubmit
  );


  // Criar anúncio.
  ELEMENTS.btnNew.addEventListener("click", () => {

    openCarForm();

  });


  // Mostrar apenas anúncios do utilizador.
  ELEMENTS.btnMine.addEventListener("click", () => {

    showingOnlyMine = !showingOnlyMine;


    ELEMENTS.btnMine.textContent = showingOnlyMine
      ? "Ver todos os anúncios"
      : "Os meus anúncios";


    renderCars();

  });


  // Terminar sessão.
  ELEMENTS.btnLogout.addEventListener(
    "click",
    logout
  );


  // Fechar modal.
  document.getElementById("c-cancel").addEventListener("click", () => {

    ELEMENTS.modal.close();

  });


  document.getElementById("btn-close-modal").addEventListener("click", () => {

    ELEMENTS.modal.close();

  });

}


/* =========================================================
   16. INICIALIZAÇÃO
========================================================= */

function initializeApp() {

  registerEventListeners();

  renderUserNavigation();

  updateBrandOptions();

  renderCars();

}


// Iniciar aplicação.
initializeApp();