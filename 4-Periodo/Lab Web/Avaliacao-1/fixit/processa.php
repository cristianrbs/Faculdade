<?php

require "conexao.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: index.html");
    exit;
}

// 1. Pegando os dados enviados 
$nome       = trim($_POST["nome"] ?? "");
$email      = trim($_POST["email"] ?? "");
$telefone   = preg_replace("/\D/", "", $_POST["telefone"] ?? "");  // só números
$categoria  = $_POST["categoria"] ?? "";
$prioridade = $_POST["prioridade"] ?? "";
$serie      = trim($_POST["serie"] ?? "");
$sistema    = trim($_POST["sistema"] ?? "");
$assunto    = trim($_POST["assunto"] ?? "");
$descricao  = trim($_POST["descricao"] ?? "");
$contato    = $_POST["contato"] ?? "email";
$termos     = isset($_POST["termos"]) ? 1 : 0;

//  2. Validação no servidor
$erros = [];

if (mb_strlen($nome) < 3 || strpos($nome, " ") === false || mb_strlen($nome) > 100) {
    $erros[] = "Informe nome e sobrenome.";
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120) {
    $erros[] = "Informe um e-mail válido.";
}
if ($contato !== "email" && $contato !== "telefone") {
    $contato = "email";
}
if ($telefone === "" && ($prioridade === "critica" || $contato === "telefone")) {
    $erros[] = "Telefone obrigatório para prioridade crítica ou contato por telefone.";
}
if ($telefone !== "" && mb_strlen($telefone) !== 10 && mb_strlen($telefone) !== 11) {
    $erros[] = "Digite o telefone com DDD (10 ou 11 números).";
}
if ($categoria === "") {
    $erros[] = "Selecione o tipo de problema.";
}
if ($prioridade === "") {
    $erros[] = "Selecione a prioridade.";
}
if ($categoria === "hardware" && mb_strlen($serie) < 5) {
    $erros[] = "Informe o número de série do equipamento.";
}
if ($categoria === "software" && $sistema === "") {
    $erros[] = "Informe o nome do software.";
}
if (mb_strlen($assunto) < 5 || mb_strlen($assunto) > 100) {
    $erros[] = "O assunto deve ter entre 5 e 100 caracteres.";
}
if (mb_strlen($descricao) < 20 || mb_strlen($descricao) > 300) {
    $erros[] = "A descrição deve ter entre 20 e 300 caracteres.";
}
if ($termos !== 1) {
    $erros[] = "É preciso concordar em receber atualizações.";
}

$serie   = ($categoria === "hardware") ? $serie : null;
$sistema = ($categoria === "software") ? $sistema : null;
if ($telefone === "") {
    $telefone = null;
}

$protocolo = "";

// 3. Gravando no banco (se não houve erros) 
if (count($erros) === 0) {
    try {
        $conn->begin_transaction();

        $stmt = $conn->prepare("SELECT id_categoria FROM categorias WHERE codigo = ?");
        $stmt->bind_param("s", $categoria);
        $stmt->execute();
        $linha = $stmt->get_result()->fetch_assoc();
        if (!$linha) { throw new Exception("Categoria inválida."); }
        $idCategoria = $linha["id_categoria"];

        $stmt = $conn->prepare("SELECT id_prioridade FROM prioridades WHERE codigo = ?");
        $stmt->bind_param("s", $prioridade);
        $stmt->execute();
        $linha = $stmt->get_result()->fetch_assoc();
        if (!$linha) { throw new Exception("Prioridade inválida."); }
        $idPrioridade = $linha["id_prioridade"];

        // Procura pelo e-mail
        $stmt = $conn->prepare("SELECT id_cliente FROM clientes WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $linha = $stmt->get_result()->fetch_assoc();

        if ($linha) {
            $idCliente = $linha["id_cliente"];
            if ($telefone !== null) {
                $stmt = $conn->prepare("UPDATE clientes SET telefone = ? WHERE id_cliente = ?");
                $stmt->bind_param("si", $telefone, $idCliente);
                $stmt->execute();
            }
        } else {
            $stmt = $conn->prepare("INSERT INTO clientes (nome, email, telefone) VALUES (?, ?, ?)");
            $stmt->bind_param("sss", $nome, $email, $telefone);
            $stmt->execute();
            $idCliente = $conn->insert_id;
        }

        $protocolo = "FX-" . date("Ymd") . "-" . strtoupper(bin2hex(random_bytes(3)));

        $stmt = $conn->prepare(
            "INSERT INTO chamados
               (protocolo, id_cliente, id_categoria, id_prioridade, assunto, descricao,
                numero_serie, nome_software, contato_preferido, aceitou_termos)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->bind_param("siiisssssi", $protocolo, $idCliente, $idCategoria, $idPrioridade,
                          $assunto, $descricao, $serie, $sistema, $contato, $termos);
        $stmt->execute();

        $conn->commit();
    } catch (Exception $e) {
        $conn->rollback();
        $erros[] = "Não foi possível gravar o chamado. Tente novamente.";
        $protocolo = "";
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FixIt - Resultado do envio</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <main class="conteudo">
<?php if (count($erros) === 0) { ?>
    <h1>Chamado aberto com sucesso!</h1>
    <p>Protocolo: <strong><?php echo htmlspecialchars($protocolo); ?></strong></p>
    <p>Guarde este número para acompanhar o atendimento.</p>
<?php } else { ?>
    <h1>Não foi possível abrir o chamado</h1>
    <ul>
<?php foreach ($erros as $erro) { ?>
      <li><?php echo htmlspecialchars($erro); ?></li>
<?php } ?>
    </ul>
<?php } ?>
    <p><a href="index.html">Voltar ao portal</a> | <a href="chamados.php">Ver chamados</a></p>
  </main>
</body>
</html>
