<?php
// Conexão com o banco de dados MySQL 
$host    = "localhost";
$usuario = "root";
$senha   = "";
$banco   = "fixit";

// Faz o mysqli lançar exceções quando houver erro
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli($host, $usuario, $senha, $banco);
    $conn->set_charset("utf8mb4");
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    die("Não foi possível conectar ao banco de dados. Verifique se o MySQL está ligado e se o script fixit.sql foi importado.");
}
