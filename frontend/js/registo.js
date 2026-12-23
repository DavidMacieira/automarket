// Obter o formulário de registo
const formulario = document.getElementById("register-form");

// Obter os campos das palavras-passe
const password = document.getElementById("password");
const confirmarPassword = document.getElementById("confirm-password");

// Verificar se o formulário existe
if (formulario) {

    // Detetar quando o utilizador submete o formulário
    formulario.addEventListener("submit", async (evento) => {

        // Impedir o comportamento normal do formulário
        evento.preventDefault();

        // Verificar se as palavras-passe coincidem
        if (password.value !== confirmarPassword.value) {   // Verificar se as palavras-passe coincidem
            alert("As palavras-passe não coincidem.");
            confirmarPassword.focus();
            return;
        }

        // Verificar se a data de nascimento não é futura, se for posterior à data atual, mostrar um alerta e impedir o envio do formulário
        const dataNascimento = new Date(
            document.getElementById("data_nascimento").value
        );

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        if (dataNascimento > hoje) {
            alert("A data de nascimento não pode ser futura.");
            return;
        }

        // Obter todos os dados e ficheiros do formulário
        const dadosFormulario = new FormData(formulario);

        try {

            // Enviar os dados para a API
            const resposta = await fetch(
                "http://127.0.0.1:3000/api/utilizadores/registo",
                {
                    method: "POST",
                    body: dadosFormulario
                }
            );

            // Converter a resposta para JSON
            const resultado = await resposta.json();

            // Verificar se o registo foi realizado
            if (resposta.ok) {

                alert(resultado.mensagem);

                // Limpar o formulário
                formulario.reset();

            } else {

                // Mostrar a mensagem de erro
                alert(resultado.mensagem);
            }

        } catch (erro) {

            console.error("Erro ao comunicar com o servidor:", erro);

            alert("Não foi possível comunicar com o servidor. Tenta novamente.");
        }
    });
}