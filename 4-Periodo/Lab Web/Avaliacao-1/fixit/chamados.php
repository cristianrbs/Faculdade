<?php
// Lista os chamados gravados no banco (une as tabelas com JOIN)
require "conexao.php";

$sql = "SELECT ch.protocolo, cl.nome AS cliente, ca.nome AS categoria,
               pr.nome AS prioridade, ch.assunto, ch.status, ch.data_abertura
          FROM chamados ch
          JOIN clientes cl    ON cl.id_cliente = ch.id_cliente
          JOIN categorias ca  ON ca.id_categoria = ch.id_categoria
          JOIN prioridades pr ON pr.id_prioridade = ch.id_prioridade
         ORDER BY ch.data_abertura DESC";
$resultado = $conn->query($sql);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FixIt - Chamados</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <main class="conteudo">
    <h1>Chamados registrados</h1>
    <p><a href="index.html">Voltar ao portal</a></p>
    <table>
      <thead>
        <tr>
          <th>Protocolo</th>
          <th>Cliente</th>
          <th>Categoria</th>
          <th>Prioridade</th>
          <th>Assunto</th>
          <th>Status</th>
          <th>Abertura</th>
        </tr>
      </thead>
      <tbody>
<?php while ($linha = $resultado->fetch_assoc()) { ?>
        <tr>
          <td><?php echo htmlspecialchars($linha["protocolo"]); ?></td>
          <td><?php echo htmlspecialchars($linha["cliente"]); ?></td>
          <td><?php echo htmlspecialchars($linha["categoria"]); ?></td>
          <td><?php echo htmlspecialchars($linha["prioridade"]); ?></td>
          <td><?php echo htmlspecialchars($linha["assunto"]); ?></td>
          <td><?php echo htmlspecialchars($linha["status"]); ?></td>
          <td><?php echo date("d/m/Y H:i", strtotime($linha["data_abertura"])); ?></td>
        </tr>
<?php } ?>
      </tbody>
    </table>
  </main>
</body>
</html>
