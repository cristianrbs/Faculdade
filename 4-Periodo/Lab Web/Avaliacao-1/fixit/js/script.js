// ===== FixIt - Parte 3: validação e interatividade (envia para o PHP) =====
// Este script usa o HTML que você já tem (ids: nome, email, categoria,
// prioridade, assunto, descricao, r-tel e termos) e cria sozinho o que falta:
// campo de telefone, campos de Hardware/Software, contador e mensagens de erro.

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

// Desliga a validação padrão do navegador (vamos usar a nossa)
form.noValidate = true;

// ===== Funções auxiliares para montar a página =====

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

// ===== Montando o que falta na página =====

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

// Campo de telefone (depois do e-mail)
inserirDepois(criarGrupo("telefone", "Telefone (com DDD):", "(32) 99999-9999"), document.getElementById("erro-email"));
const telefone = document.getElementById("telefone");

// Opções novas nos selects (a primeira fica vazia, para obrigar a escolher)
categoria.add(new Option("Selecione", ""), 0);
categoria.add(new Option("Hardware", "hardware"), 1);
categoria.add(new Option("Software", "software"), 2);
categoria.value = "";
prioridade.add(new Option("Selecione", ""), 0);
prioridade.value = "";

// Campos que aparecem conforme o tipo de problema (começam escondidos)
const grupoHardware = criarGrupo("serie", "Número de série do equipamento:", "");
const grupoSoftware = criarGrupo("sistema", "Nome do software:", "");
grupoHardware.style.display = "none";
grupoSoftware.style.display = "none";
inserirDepois(grupoHardware, document.getElementById("erro-categoria"));
inserirDepois(grupoSoftware, grupoHardware);
const serie = document.getElementById("serie");
const sistema = document.getElementById("sistema");

const campos = [nome, email, telefone, categoria, serie, sistema, prioridade, assunto, descricao, termos];

// ===== 1. Contador de caracteres restantes =====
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

// ===== 2. Mostrar/ocultar campos conforme o tipo de problema =====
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

// ===== 3. Validação =====

// Mostra (ou limpa) a mensagem de erro de um campo
function mostrarErro(campo, texto) {
  document.getElementById("erro-" + campo.id).textContent = texto;
  if (texto === "") {
    campo.style.border = "";
  } else {
    campo.style.border = "2px solid red";
  }
}

// Mantém só os números (ex.: "(32) 99999-9999" vira "32999999999")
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

  // Nome: nome e sobrenome
  const valorNome = nome.value.trim();
  if (valorNome.length < 3 || !valorNome.includes(" ")) {
    mostrarErro(nome, "Informe nome e sobrenome.");
    valido = false;
  } else {
    mostrarErro(nome, "");
  }

  // E-mail
  if (!emailValido(email.value.trim())) {
    mostrarErro(email, "Informe um e-mail válido (ex.: nome@empresa.com).");
    valido = false;
  } else {
    mostrarErro(email, "");
  }

  // Telefone: regra de negócio -> obrigatório se a prioridade for crítica
  // ou se o cliente preferir ser contatado por telefone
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

  // Tipo de problema
  if (categoria.value === "") {
    mostrarErro(categoria, "Selecione o tipo de problema.");
    valido = false;
  } else {
    mostrarErro(categoria, "");
  }

  // Campos extras (só são validados quando aparecem)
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

  // Prioridade
  if (prioridade.value === "") {
    mostrarErro(prioridade, "Selecione a prioridade.");
    valido = false;
  } else {
    mostrarErro(prioridade, "");
  }

  // Assunto
  if (assunto.value.trim().length < 5) {
    mostrarErro(assunto, "O assunto deve ter pelo menos 5 caracteres.");
    valido = false;
  } else {
    mostrarErro(assunto, "");
  }

  // Descrição
  if (descricao.value.trim().length < 20) {
    mostrarErro(descricao, "Descreva o problema com pelo menos 20 caracteres.");
    valido = false;
  } else {
    mostrarErro(descricao, "");
  }

  // Termos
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

// ===== 4. Envio do formulário =====
// Se houver erro, impede o envio. Se estiver tudo certo, o navegador
// envia os dados para o processa.php (que grava no banco de dados).
form.addEventListener("submit", function (evento) {
  if (!validar()) {
    evento.preventDefault();
  }
});

// Quando o formulário é limpo (botão "Limpar"),
// volta tudo ao estado inicial
form.addEventListener("reset", function () {
  setTimeout(function () {
    contarCaracteres();
    mostrarCampos();
    limparErros();
  }, 0);
});
