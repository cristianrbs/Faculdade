DROP DATABASE IF EXISTS fixit;
CREATE DATABASE fixit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fixit;


-- 1) ESTRUTURA DAS TABELAS
-- Planos de suporte (os mesmos da tabela do site)
CREATE TABLE planos (
  id_plano     INT           NOT NULL AUTO_INCREMENT,
  nome         VARCHAR(30)   NOT NULL,
  atendimento  VARCHAR(60)   NOT NULL,
  preco        DECIMAL(8,2)  NOT NULL,
  PRIMARY KEY (id_plano),
  UNIQUE KEY uk_planos_nome (nome),
  CONSTRAINT ck_planos_preco CHECK (preco >= 0)
) ENGINE=InnoDB;

-- Clientes que abrem chamados
CREATE TABLE clientes (
  id_cliente     INT           NOT NULL AUTO_INCREMENT,
  nome           VARCHAR(100)  NOT NULL,
  email          VARCHAR(120)  NOT NULL,
  telefone       VARCHAR(11)   NULL,
  id_plano       INT           NOT NULL DEFAULT 1,
  data_cadastro  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cliente),
  UNIQUE KEY uk_clientes_email (email),
  CONSTRAINT fk_clientes_plano FOREIGN KEY (id_plano)
    REFERENCES planos (id_plano)
) ENGINE=InnoDB;

-- Tipos de problema
CREATE TABLE categorias (
  id_categoria  INT          NOT NULL AUTO_INCREMENT,
  codigo        VARCHAR(20)  NOT NULL,
  nome          VARCHAR(40)  NOT NULL,
  PRIMARY KEY (id_categoria),
  UNIQUE KEY uk_categorias_codigo (codigo)
) ENGINE=InnoDB;

-- Regra de negócio / SLA
CREATE TABLE prioridades (
  id_prioridade         INT          NOT NULL AUTO_INCREMENT,
  codigo                VARCHAR(20)  NOT NULL,
  nome                  VARCHAR(20)  NOT NULL,
  prazo_resposta_horas  INT          NOT NULL,
  PRIMARY KEY (id_prioridade),
  UNIQUE KEY uk_prioridades_codigo (codigo),
  CONSTRAINT ck_prioridades_prazo CHECK (prazo_resposta_horas > 0)
) ENGINE=InnoDB;

-- Técnicos que atendem os chamados
CREATE TABLE tecnicos (
  id_tecnico  INT           NOT NULL AUTO_INCREMENT,
  nome        VARCHAR(100)  NOT NULL,
  email       VARCHAR(120)  NOT NULL,
  ativo       TINYINT(1)    NOT NULL DEFAULT 1,
  PRIMARY KEY (id_tecnico),
  UNIQUE KEY uk_tecnicos_email (email)
) ENGINE=InnoDB;

-- Chamados abertos pelo formulário
CREATE TABLE chamados (
  id_chamado         INT           NOT NULL AUTO_INCREMENT,
  protocolo          VARCHAR(25)   NOT NULL,
  id_cliente         INT           NOT NULL,
  id_categoria       INT           NOT NULL,
  id_prioridade      INT           NOT NULL,
  id_tecnico         INT           NULL,      
  assunto            VARCHAR(100)  NOT NULL,
  descricao          VARCHAR(300)  NOT NULL,
  numero_serie       VARCHAR(50)   NULL,      
  nome_software      VARCHAR(80)   NULL,      
  contato_preferido  ENUM('email','telefone') NOT NULL DEFAULT 'email',
  aceitou_termos     TINYINT(1)    NOT NULL DEFAULT 1,
  status             ENUM('aberto','em_andamento','resolvido') NOT NULL DEFAULT 'aberto',
  data_abertura      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_resolucao     DATETIME      NULL,
  PRIMARY KEY (id_chamado),
  UNIQUE KEY uk_chamados_protocolo (protocolo),
  KEY idx_chamados_status (status),
  CONSTRAINT fk_chamados_cliente    FOREIGN KEY (id_cliente)    REFERENCES clientes (id_cliente),
  CONSTRAINT fk_chamados_categoria  FOREIGN KEY (id_categoria)  REFERENCES categorias (id_categoria),
  CONSTRAINT fk_chamados_prioridade FOREIGN KEY (id_prioridade) REFERENCES prioridades (id_prioridade),
  CONSTRAINT fk_chamados_tecnico    FOREIGN KEY (id_tecnico)    REFERENCES tecnicos (id_tecnico)
) ENGINE=InnoDB;

-- 2) DADOS DE TESTE
INSERT INTO planos (nome, atendimento, preco) VALUES
  ('Básico',   'Por e-mail',                 30.80),
  ('Médio',    'Por e-mail e chat',          85.00),
  ('Completo', 'Por e-mail, chat e telefone', 140.00);

INSERT INTO categorias (codigo, nome) VALUES
  ('hardware', 'Hardware'),
  ('software', 'Software'),
  ('acesso',   'Problema de acesso'),
  ('erro',     'Erro no sistema'),
  ('duvida',   'Dúvida');

INSERT INTO prioridades (codigo, nome, prazo_resposta_horas) VALUES
  ('baixa',   'Baixa',   72),
  ('media',   'Média',   24),
  ('alta',    'Alta',     8),
  ('critica', 'Crítica',  1);

INSERT INTO tecnicos (nome, email, ativo) VALUES
  ('Carlos Mendes',  'carlos.mendes@fixit.com.br',  1),
  ('Ana Beatriz Lima', 'ana.lima@fixit.com.br',     1),
  ('Roberto Souza',  'roberto.souza@fixit.com.br',  0);

INSERT INTO clientes (nome, email, telefone, id_plano, data_cadastro) VALUES
  ('Maria Silva',      'maria.silva@empresaa.com.br',   '32999990001', 3, '2026-01-10 09:00:00'),
  ('João Pereira',     'joao.pereira@empresab.com.br',  '32988880002', 2, '2026-01-15 10:30:00'),
  ('Fernanda Costa',   'fernanda.costa@empresac.com.br', NULL,         1, '2026-02-03 14:10:00'),
  ('Paulo Henrique Alves', 'paulo.alves@empresad.com.br', '3133330004', 2, '2026-02-20 08:45:00'),
  ('Luciana Rocha',    'luciana.rocha@empresae.com.br', '32977770005', 3, '2026-03-05 16:20:00'),
  ('Ricardo Gomes',    'ricardo.gomes@empresaf.com.br', NULL,          1, '2026-03-18 11:00:00');

INSERT INTO chamados
  (protocolo, id_cliente, id_categoria, id_prioridade, id_tecnico, assunto, descricao,
   numero_serie, nome_software, contato_preferido, status, data_abertura, data_resolucao)
VALUES
  ('FX-20260310-A1B2C3', 1, 1, 4, 1, 'Servidor sem energia',
   'O servidor principal da sala técnica desligou e não volta a ligar após a queda de energia.',
   'SRV-884412', NULL, 'telefone', 'resolvido', '2026-03-10 08:15:00', '2026-03-10 11:40:00'),
  ('FX-20260312-D4E5F6', 2, 2, 2, 2, 'Planilha trava ao salvar',
   'O Excel congela por alguns minutos sempre que tento salvar a planilha de vendas do mês.',
   NULL, 'Microsoft Excel', 'email', 'resolvido', '2026-03-12 09:30:00', '2026-03-13 10:00:00'),
  ('FX-20260315-070809', 3, 3, 3, 1, 'Não consigo entrar no sistema',
   'Aparece a mensagem de senha inválida mesmo depois de redefinir a senha pelo link recebido.',
   NULL, NULL, 'email', 'em_andamento', '2026-03-15 14:05:00', NULL),
  ('FX-20260318-0A0B0C', 4, 1, 2, 2, 'Impressora não imprime',
   'A impressora do financeiro liga normalmente, mas todos os documentos ficam na fila sem imprimir.',
   'IMP-220987', NULL, 'telefone', 'em_andamento', '2026-03-18 10:20:00', NULL),
  ('FX-20260320-0D0E0F', 5, 4, 3, NULL, 'Erro 500 ao emitir relatório',
   'Ao tentar emitir o relatório mensal de vendas o sistema exibe erro 500 e fecha a tela.',
   NULL, NULL, 'telefone', 'aberto', '2026-03-20 15:45:00', NULL),
  ('FX-20260322-101112', 6, 5, 1, NULL, 'Como exportar dados para PDF?',
   'Gostaria de saber onde fica a opção para exportar a lista de clientes em formato PDF.',
   NULL, NULL, 'email', 'aberto', '2026-03-22 09:10:00', NULL),
  ('FX-20260325-131415', 1, 2, 3, 1, 'Antivírus bloqueando o sistema',
   'O antivírus passou a bloquear o aplicativo de atendimento e não permite adicionar exceção.',
   NULL, 'Antivírus Corporativo', 'telefone', 'em_andamento', '2026-03-25 13:00:00', NULL),
  ('FX-20260327-161718', 2, 1, 1, NULL, 'Teclado com teclas falhando',
   'Algumas teclas do notebook da recepção não respondem, principalmente as letras da fileira de cima.',
   'NTB-559031', NULL, 'email', 'aberto', '2026-03-27 11:30:00', NULL),
  ('FX-20260328-19A1B1', 5, 3, 4, 2, 'Usuário bloqueado - equipe parada',
   'Toda a equipe de vendas está com o acesso bloqueado desde cedo e não consegue atender clientes.',
   NULL, NULL, 'telefone', 'resolvido', '2026-03-28 08:05:00', '2026-03-28 08:50:00'),
  ('FX-20260330-C1D1E1', 4, 5, 1, NULL, 'Prazo do plano Médio',
   'Quero confirmar qual é o tempo de resposta previsto para o meu plano de suporte atual.',
   NULL, NULL, 'email', 'aberto', '2026-03-30 16:40:00', NULL);
