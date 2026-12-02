# FixIt - Parte 3 (PHP / MySQL)

## Conteúdo
- `index.html` - portal (formulário envia para `processa.php`)
- `js/script.js` - validação em JavaScript (envia ao PHP só se estiver tudo certo)
- `processa.php` - recebe o formulário, valida de novo e grava no banco
- `chamados.php` - lista os chamados gravados (JOIN entre as tabelas)
- `conexao.php` - dados de conexão com o MySQL
- `banco/fixit.sql` - script completo (tabelas + dados de teste + consultas de validação)
- `banco/diagrama_er.png` / `.svg` - diagrama entidade-relacionamento (`.dot` = código-fonte)

## Como rodar (XAMPP)
1. Copie esta pasta para `C:\xampp\htdocs\fixit` (o `css/styles.css` do seu projeto também).
2. No painel do XAMPP, inicie **Apache** e **MySQL**.
3. Abra http://localhost/phpmyadmin > aba **Importar** > escolha `banco/fixit.sql` > **Executar**.
4. Acesse http://localhost/fixit/index.html, abra um chamado e depois veja em http://localhost/fixit/chamados.php.

Importante: o PHP precisa do Apache. O Live Server e o `npm start` (Node) não executam PHP.

Se o seu MySQL tiver senha no usuário root, altere `conexao.php`.
