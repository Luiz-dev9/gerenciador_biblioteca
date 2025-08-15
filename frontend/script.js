const API_URL = 'http://localhost:3000';

function formatarData(iso) {
    return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

if (document.getElementById("formUsuario")) {
    document.getElementById("formUsuario").addEventListener("submit", async function (e) {
        e.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();

        if (!nome || !email) {
            alert("Preencha todos os campos!");
            return;
        }

        try {
            const resp = await fetch(`${API_URL}/usuario`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nome, email })
            });

            const data = await resp.json();
            alert(data.message || data.error);

            if (resp.ok) this.reset();
        } catch (err) {
            alert("Erro ao conectar com o servidor. Por favor tente novamente");
        }
    });
}

if (document.getElementById("formLivro")) {
    document.getElementById("formLivro").addEventListener("submit", async function (e) {
        e.preventDefault();

        const titulo = document.getElementById("titulo").value.trim();
        const autor = document.getElementById("autor").value.trim();
        const categoria = document.getElementById("categoria").value.trim();
        const ano_public = document.getElementById("ano_public").value.trim();

        if (!titulo || !autor || !categoria || !ano_public) {
            alert("Preencha todos os campos!");
            return;
        }

        try {
            const resp = await fetch(`${API_URL}/livro`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ titulo, autor, categoria, ano_public })
            });

            const data = await resp.json();
            alert(data.message || data.error);

            if (resp.ok) this.reset();
        } catch (err) {
            alert("Erro ao conectar com o servidor. Por favor tente novamente");
        }
    });
}

if (document.getElementById("formEmprestimo")) {
    fetch(`${API_URL}/usuario`)
        .then(res => res.json())
        .then(usuarios => {
            const sel = document.getElementById("usuario");
            usuarios.forEach(u => {
                const opt = document.createElement("option");
                opt.value = u.cliente_id;
                opt.textContent = u.nome;
                sel.appendChild(opt);
            });
        })
        .catch(() => alert("Erro ao carregar usuários. Por favor tente novamente"));

    fetch(`${API_URL}/livro`)
        .then(res => res.json())
        .then(livros => {
            const sel = document.getElementById("livro");
            livros.forEach(l => {
                const opt = document.createElement("option");
                opt.value = l.livro_id;
                opt.textContent = l.titulo;
                sel.appendChild(opt);
            });
        })
        .catch(() => alert("Erro ao carregar livros. Por favor tente novamente"));

    document.getElementById("formEmprestimo").addEventListener("submit", async function (e) {
        e.preventDefault();

        const usuario_id = document.getElementById("usuario").value;
        const livro_id = document.getElementById("livro").value;
        const data_devolucao_prevista = document.getElementById("dataDevolucao").value;

        if (!usuario_id || !livro_id || !data_devolucao_prevista) {
            alert("Preencha todos os campos!");
            return;
        }

        try {
            const resp = await fetch(`${API_URL}/emprestimos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    cliente_id: usuario_id,
                    livro_id: livro_id,
                    data_emprestimo: new Date().toISOString().split('T')[0],
                    data_prevista: data_devolucao_prevista
                })
            });

            const data = await resp.json();
            alert(data.message || data.error);

            if (resp.ok) this.reset();
        } catch (err) {
            alert("Erro ao conectar com o servidor.");
        }
    });
}

if (document.getElementById("listaEmprestimos")) {
    async function carregarEmprestimos() {
        const res = await fetch(`${API_URL}/emprestimos`);
        const emprestimos = await res.json();
        const listaDiv = document.getElementById("listaEmprestimos");

        listaDiv.innerHTML = "";

        emprestimos.forEach(emp => {
            const div = document.createElement("div");
            div.classList.add("emprestimo");
             div.innerHTML = `
    <strong>${emp.usuario}</strong> - ${emp.livro} <br>
    📅 ${formatarData(emp.data_emprestimo)} → ${formatarData(emp.data_prevista)} <br>
    Status: <b class="${emp.status}">${emp.status}</b> <br>
    <label>
        <input type="checkbox" ${emp.status === 'devolvido' ? 'checked' : ''} 
            onchange="alterarStatus(${emp.empre_id}, this.checked ? 'devolvido' : 'ativo')">
        Marcado como devolvido
    </label>
    <button onclick="excluirEmprestimo(${emp.empre_id})">Excluir</button>
    <hr>`;

      listaDiv.appendChild(div);
    });   
}

    window.alterarStatus = async function (id, status) {
        try {
            await fetch(`${API_URL}/emprestimos/${id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            });
            carregarEmprestimos();
        } catch (err) {
            alert("Erro ao atualizar status. Por favor tente novamente");
        }
    };

    window.excluirEmprestimo = async function (id) {
        if (confirm("Tem certeza que voce deseja excluir este empréstimo?")) {
            try {
                await fetch(`${API_URL}/emprestimos/${id}`, { method: "DELETE" });
                carregarEmprestimos();
            } catch (err) {
                alert("Erro ao excluir empréstimo.");
            }
        }
    };

    carregarEmprestimos();
}