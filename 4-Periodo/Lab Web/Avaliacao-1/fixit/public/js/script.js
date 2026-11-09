// validação e interatividade 
const form = document.querySelector("form");
const nome = document.getElementById("nome");
const email = document.getElementById("email");
const categoria = document.getElementById("categoria");
const prioridade = document.getElementById("prioridade");
const assunto = document.getElementById("assunto");
const descricao = document.getElementById("descricao");
const contatoTelefone = document.getElementById("r-tel");
const termos = document.getElementById("termos");

const limite = 300;

form.noValidate = true;

// Cria o <span> onde a mensagem de erro de um campo vai aparecer
function criarErro(id) {
  const span = document.createElement("span");
  span.id = "erro-" + id;
  span.style.cssText = "display: block; color: red; font-size: 14px;";
  return span;
}

// Coloca um elemento novo logo depois de outro
function inserirDepois(novo, referencia) {
  referencia.parentNode.insertBefore(novo, referencia.nextSibling);
}

// Cria um bloco com label + input + espaço para o erro
function criarGrupo(id, textoLabel, placeholder) {
  const div = document.createElement("div");
  div.innerHTML =
    '<label for="' + id + '">' + textoLabel + "</label>" +
    '<input type="text" id="' + id + '" name="' + id + '" placeholder="' + placeholder + '">';
  div.appendChild(criarErro(id));
  return div;
}

// Espaço para erros nos campos que já existem
inserirDepois(criarErro("nome"), nome);
inserirDepois(criarErro("email"), email);
inserirDepois(criarErro("categoria"), categoria);
inserirDepois(criarErro("prioridade"), prioridade);
inserirDepois(criarErro("assunto"), assunto);
inserirDepois(criarErro("termos"), termos.parentNode);

// Descrição: limite de caracteres, contador e erro
descricao.maxLength = limite;
inserirDepois(criarErro("descricao"), descricao);
const contador = document.createElement("span");
contador.style.cssText = "display: block; color: gray; font-size: 14px;";
inserirDepois(contador, descricao);

// Campo de telefone 
inserirDepois(criarGrupo("telefone", "Telefone (com DDD):", "(32) 99999-9999"), document.getElementById("erro-email"));
const telefone = document.getElementById("telefone");

// Opções novas nos selects
categoria.add(new Option("Selecione", ""), 0);
categoria.add(new Option("Hardware", "hardware"), 1);
categoria.add(new Option("Software", "software"), 2);
categoria.value = "";
prioridade.add(new Option("Selecione", ""), 0);
prioridade.value = "";

// Campos que aparecem conforme o tipo de problema
const grupoHardware = criarGrupo("serie", "Número de série do equipamento:", "");
const grupoSoftware = criarGrupo("sistema", "Nome do software:", "");
grupoHardware.style.display = "none";
grupoSoftware.style.display = "none";
inserirDepois(grupoHardware, document.getElementById("erro-categoria"));
inserirDepois(grupoSoftware, grupoHardware);
const serie = document.getElementById("serie");
const sistema = document.getElementById("sistema");

// Mensagem de sucesso
const mensagem = document.createElement("p");
mensagem.style.cssText = "display: none; background-color: lightgreen; padding: 10px;";
form.parentNode.insertBefore(mensagem, form);

const campos = [nome, email, telefone, categoria, serie, sistema, prioridade, assunto, descricao, termos];

// Contador de caracteres restantes 
function contarCaracteres() {
  let restantes = limite - descricao.value.length;
  contador.textContent = "Restam " + restantes + " caracteres";

  if (restantes <= 30) {
    contador.style.color = "red";
  } else {
    contador.style.color = "gray";
  }
}

descricao.addEventListener("input", contarCaracteres);
contarCaracteres();

// Mostrar/ocultar campos conforme o tipo de problema
function mostrarCampos() {
  const tipo = categoria.value;

  if (tipo === "hardware") {
    grupoHardware.style.display = "block";
  } else {
    grupoHardware.style.display = "none";
    serie.value = "";
  }

  if (tipo === "software") {
    grupoSoftware.style.display = "block";
  } else {
    grupoSoftware.style.display = "none";
    sistema.value = "";
  }
}

categoria.addEventListener("change", mostrarCampos);

//  Validação 
// Mostra ou limpa a mensagem de erro de um campo
function mostrarErro(campo, texto) {
  document.getElementById("erro-" + campo.id).textContent = texto;
  if (texto === "") {
    campo.style.border = "";
  } else {
    campo.style.border = "2px solid red";
  }
}

// Mantém só os números
function somenteNumeros(texto) {
  return texto.replace(/\D/g, "");
}

function emailValido(valor) {
  const arroba = valor.indexOf("@");
  const ponto = valor.lastIndexOf(".");
  return arroba > 0 && ponto > arroba + 1 && ponto < valor.length - 1 && !valor.includes(" ");
}

function validar() {
  let valido = true;

  const valorNome = nome.value.trim();
  if (valorNome.length < 3 || !valorNome.includes(" ")) {
    mostrarErro(nome, "Informe nome e sobrenome.");
    valido = false;
  } else {
    mostrarErro(nome, "");
  }

  if (!emailValido(email.value.trim())) {
    mostrarErro(email, "Informe um e-mail válido (ex.: nome@empresa.com).");
    valido = false;
  } else {
    mostrarErro(email, "");
  }

  const numeros = somenteNumeros(telefone.value);
  const telefoneObrigatorio = prioridade.value === "critica" || contatoTelefone.checked;

  if (numeros === "" && telefoneObrigatorio) {
    mostrarErro(telefone, "Telefone obrigatório para prioridade crítica ou contato por telefone.");
    valido = false;
  } else if (numeros !== "" && numeros.length !== 10 && numeros.length !== 11) {
    mostrarErro(telefone, "Digite o telefone com DDD (10 ou 11 números).");
    valido = false;
  } else {
    mostrarErro(telefone, "");
  }

  if (categoria.value === "") {
    mostrarErro(categoria, "Selecione o tipo de problema.");
    valido = false;
  } else {
    mostrarErro(categoria, "");
  }

  if (categoria.value === "hardware" && serie.value.trim().length < 5) {
    mostrarErro(serie, "Informe o número de série (mínimo 5 caracteres).");
    valido = false;
  } else {
    mostrarErro(serie, "");
  }

  if (categoria.value === "software" && sistema.value.trim() === "") {
    mostrarErro(sistema, "Informe o nome do software.");
    valido = false;
  } else {
    mostrarErro(sistema, "");
  }

  if (prioridade.value === "") {
    mostrarErro(prioridade, "Selecione a prioridade.");
    valido = false;
  } else {
    mostrarErro(prioridade, "");
  }

  if (assunto.value.trim().length < 5) {
    mostrarErro(assunto, "O assunto deve ter pelo menos 5 caracteres.");
    valido = false;
  } else {
    mostrarErro(assunto, "");
  }

  if (descricao.value.trim().length < 20) {
    mostrarErro(descricao, "Descreva o problema com pelo menos 20 caracteres.");
    valido = false;
  } else {
    mostrarErro(descricao, "");
  }

  if (!termos.checked) {
    mostrarErro(termos, "Você precisa concordar para enviar.");
    valido = false;
  } else {
    mostrarErro(termos, "");
  }

  return valido;
}

// Apaga todas as mensagens de erro
function limparErros() {
  for (let i = 0; i < campos.length; i++) {
    mostrarErro(campos[i], "");
  }
}

// Envio do formulário 
form.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (validar()) {
    const protocolo = "FX-" + Math.floor(Math.random() * 90000 + 10000);
    mensagem.textContent = "Chamado aberto com sucesso! Protocolo: " + protocolo;
    mensagem.style.display = "block";

    form.reset();
  } else {
    mensagem.style.display = "none";
  }
});

// Quando o formulário é limpo volta tudo ao estado inicial
form.addEventListener("reset", function () {
  setTimeout(function () {
    contarCaracteres();
    mostrarCampos();
    limparErros();
  }, 0);
});
