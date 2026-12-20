const CHAVE = "contazen-lancamentos";

const rotuloSaldo = document.getElementById("rotulo-saldo");
const saldo = document.getElementById("saldo");
const formulario = document.getElementById("formulario");
const campoValor = document.getElementById("valor");
const campoCategoria = document.getElementById("categoria");
const lista = document.getElementById("lista");
const vazio = document.getElementById("vazio");

function carregar() {
  const texto = localStorage.getItem(CHAVE);
  return texto ? JSON.parse(texto) : [];
}

function salvar(lancamentos) {
  localStorage.setItem(CHAVE, JSON.stringify(lancamentos));
}

function formatar(reais) {
  return reais.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mostrarSaldo(lancamentos) {
  let totalEmCentavos = 0;
  for (const item of lancamentos) {
    totalEmCentavos += item.tipo === "ganho" ? item.centavos : -item.centavos;
  }
  const faltou = totalEmCentavos < 0;
  rotuloSaldo.textContent = faltou ? "Quanto falta" : "Quanto sobra";
  saldo.classList.toggle("negativo", faltou);
  saldo.textContent = formatar(Math.abs(totalEmCentavos) / 100);
}

function mostrarLista(lancamentos) {
  lista.innerHTML = "";
  vazio.hidden = lancamentos.length > 0;
  for (const item of lancamentos.slice().reverse()) {
    const ehGanho = item.tipo === "ganho";
    const dia = new Date(item.data).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

    const linha = document.createElement("li");

    const nome = document.createElement("span");
    nome.textContent = (item.categoria || (ehGanho ? "Ganho" : "Gasto")) + " em " + dia;

    const valor = document.createElement("strong");
    valor.className = ehGanho ? "ganho-texto" : "gasto-texto";
    valor.textContent = (ehGanho ? "+ " : "− ") + formatar(item.centavos / 100);

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "excluir";
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", function () {
      excluirLancamento(item.data);
    });

    linha.append(nome, valor, excluir);
    lista.append(linha);
  }
}

function atualizar() {
  const lancamentos = carregar();
  mostrarSaldo(lancamentos);
  mostrarLista(lancamentos);
}

function excluirLancamento(identificador) {
  if (!confirm("Excluir este lançamento?")) {
    return;
  }
  salvar(carregar().filter(function (item) {
    return item.data !== identificador;
  }));
  atualizar();
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const centavos = Math.round(campoValor.valueAsNumber * 100);
  if (!(centavos > 0)) {
    return;
  }
  const tipo = evento.submitter.dataset.tipo;
  const lancamentos = carregar();
  lancamentos.push({
    tipo: tipo,
    categoria: tipo === "gasto" ? campoCategoria.value : "Ganho",
    centavos: centavos,
    data: new Date().toISOString()
  });
  salvar(lancamentos);
  campoValor.value = "";
  atualizar();
});

atualizar();
