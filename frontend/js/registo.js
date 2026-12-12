// Obter o formulário de registo
const formulario = document.getElementById("register-form");

// Verificar se o formulário existe
if (formulario) {

    // Detetar quando o utilizador submete o formulário
    formulario.addEventListener("submit", async (evento) => {

        // Impedir o comportamento normal do formulário
        evento.preventDefault();

        // Obter todos os dados e ficheiros do formulário
        const dadosFormulario = new FormData(formulario);

        try {

            // Enviar os dados para a API
            const resposta = await fetch(
                "http://localhost:3000/api/utilizadores/registo",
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