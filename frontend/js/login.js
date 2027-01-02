// ==========================================
// AUTOMARKET — LOGIN
// ==========================================

// Obter o formulário de login.
const formulario = document.getElementById("login-form");

// Verificar se o formulário existe.
if (formulario) {

    // Detetar o envio do formulário.
    formulario.addEventListener("submit", async (evento) => {

        // Impedir o carregamento normal da página.
        evento.preventDefault();

        // Obter os dados introduzidos.
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {

            // Enviar os dados para o backend.
            const resposta = await fetch(
                "http://127.0.0.1:3000/api/utilizadores/login",
                {
                    method: "POST",
                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            // Converter a resposta para JSON.
            const resultado = await resposta.json();

            // Verificar se o login foi bem-sucedido.
            if (resposta.ok) {

                alert(resultado.mensagem);

                // Redirecionar para o marketplace.
                window.location.href = "marketplace.html";

            } else {

                // Apresentar mensagem de erro.
                alert(resultado.mensagem || "Dados de acesso inválidos.");

            }

        } catch (erro) {

            console.error("Erro no login:", erro);

            alert("Não foi possível comunicar com o servidor.");

        }

    });

}
