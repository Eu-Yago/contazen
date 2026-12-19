const CHAVE = "contazen-lancamentos";

const saldo = document.getElementById("saldo");
const formulario = document.getElementById("formulario");
const campoValor = document.getElementById("valor");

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

function mostrar() {
  let totalEmCentavos = 0;
  for (const item of carregar()) {
    totalEmCentavos += item.tipo === "ganho" ? item.centavos : -item.centavos;
  }
  saldo.textContent = formatar(totalEmCentavos / 100);
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const centavos = Math.round(campoValor.valueAsNumber * 100);
  if (!(centavos > 0)) {
    return;
  }
  const lancamentos = carregar();
  lancamentos.push({
    tipo: evento.submitter.dataset.tipo,
    centavos: centavos,
    data: new Date().toISOString()
  });
  salvar(lancamentos);
  campoValor.value = "";
  mostrar();
});

mostrar();
