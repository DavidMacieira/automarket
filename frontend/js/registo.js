// ==========================================
// AUTOMARKET — REGISTO DE UTILIZADOR
// ==========================================


// Obter o formulário de registo.
const formulario = document.getElementById("register-form");

// Obter os campos das palavras-passe.
const password = document.getElementById("password");
const confirmarPassword = document.getElementById("confirm-password");

// Obter os campos de data e ficheiros.
const campoDataNascimento = document.getElementById("data_nascimento");
const fotografia = document.getElementById("fotografia");
const documento = document.getElementById("documento");


// Verificar se o formulário existe.
if (formulario) {

    // Detetar quando o utilizador submete o formulário.
    formulario.addEventListener("submit", async (evento) => {

        // Impedir o comportamento normal do formulário.
        evento.preventDefault();


        // ==========================================
        // VALIDAR PALAVRAS-PASSE
        // ==========================================

        if (password.value !== confirmarPassword.value) {

            alert("As palavras-passe não coincidem.");

            confirmarPassword.focus();

            return;
        }


        // ==========================================
        // VALIDAR DATA DE NASCIMENTO
        // ==========================================

        const dataNascimento = campoDataNascimento.value;

        const hoje = new Date().toISOString().split("T")[0];

        if (dataNascimento > hoje) {

            alert("A data de nascimento não pode ser futura.");

            campoDataNascimento.focus();

            return;
        }


        // ==========================================
        // VALIDAR FOTOGRAFIA
        // ==========================================

        const fotografiaSelecionada = fotografia.files[0];

        const formatosFotografia = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!fotografiaSelecionada) {

            alert("Deve selecionar uma fotografia.");

            fotografia.focus();

            return;
        }

        if (!formatosFotografia.includes(fotografiaSelecionada.type)) {

            alert("A fotografia deve estar em formato JPEG, PNG ou WebP.");

            fotografia.value = "";

            fotografia.focus();

            return;
        }

        if (fotografiaSelecionada.size > 5 * 1024 * 1024) {

            alert("A fotografia não pode ultrapassar 5 MB.");

            fotografia.value = "";

            fotografia.focus();

            return;
        }


        // ==========================================
        // VALIDAR DOCUMENTO
        // ==========================================

        const documentoSelecionado = documento.files[0];

        const formatosDocumento = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!documentoSelecionado) {

            alert("Deve selecionar um documento de identificação.");

            documento.focus();

            return;
        }

        if (!formatosDocumento.includes(documentoSelecionado.type)) {

            alert("O documento deve estar em formato PDF, JPEG ou PNG.");

            documento.value = "";

            documento.focus();

            return;
        }

        if (documentoSelecionado.size > 5 * 1024 * 1024) {

            alert("O documento não pode ultrapassar 5 MB.");

            documento.value = "";

            documento.focus();

            return;
        }


        // ==========================================
        // RECOLHER E ENVIAR DADOS
        // ==========================================

        const dadosFormulario = new FormData(formulario);

        try {

            const resposta = await fetch(
                "http://127.0.0.1:3000/api/utilizadores/registo",
                {
                    method: "POST",
                    body: dadosFormulario
                }
            );

            const resultado = await resposta.json();

            if (resposta.ok) {

                alert(resultado.mensagem);

                formulario.reset();

            } else {

                alert(resultado.mensagem || "Não foi possível realizar o registo.");

            }

        } catch (erro) {

            console.error("Erro ao comunicar com o servidor:", erro);

            alert("Não foi possível comunicar com o servidor. Tenta novamente.");

        }

    });

}