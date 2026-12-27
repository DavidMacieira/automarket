-- Aqui selecionei a base de dados
USE automarket;

-- Criação da Tabela UTILIZADORES
-- Utilizei o comando NOT NULL, para os campos não ficaram vazios na autenticação e no registo.
-- Utilizei UNIQUE no campo email para que nao haja valores repetidos
-- DEFAULT CURRENT_TIMESTAMP foi utilizado para preencher automaticamento o dia e as horas atuais.

CREATE TABLE Utilizadores ( 
U_ID int auto_increment primary key,

U_nome varchar (100) NOT NULL,
U_data_nascimento date NOT NULL,
U_morada varchar (150) NOT NULL,
U_email varchar (150) NOT NULL UNIQUE,
U_telefone varchar (20),
U_Genero varchar (20) NOT NULL,
U_fotografia varchar (255),  -- Aqui guardo como varchar 255 porque estou a guardar o caminho do ficheiro e nao a imagem, igualemnto para o U_Documento
U_Documento varchar (255),
U_password varchar (255) NOT NULL,
U_data_registo DATETIME DEFAULT CURRENT_TIMESTAMP -- Apesar de nao ser necessario e pedido na ficha coloquei porque o campo permite saber quando foi criada a conta e a antiguidade da conta
);

DESCRIBE Utilizadores;
ALTER TABLE Utilizadores
MODIFY U_data_registo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Inserir Utilizadores

INSERT INTO Utilizadores (U_Nome, U_data_nascimento, U_morada, U_email, U_telefone, U_Genero,U_password) VALUES ('David Macieira', '2007-03-05', 'Rua das Flores, Porto', 'david@gmail.com', '919234786', 'Masculino', 'TesteDavid'),
('Mateus Silva', '2005-08-07', 'Avenida Central, Braga', 'mateus@gmail.com','965089777', 'Femenino', 'MateusTeste');

SELECT*FROM Utilizadores;

-- Consultar um utilizador pelo email
SELECT*FROM Utilizadores where U_email = 'david@gmail.com';

-- Consultar apenas o nome e email de todos os utilizadores
SELECT U_nome, U_email FROM Utilizadores;


-- Criação da tabela Anuncios (Foi criada para a pagina extra)

CREATE TABLE Anuncios (	
A_ID int auto_increment primary key,
U_ID int NOT NULL,
A_marca varchar (50) NOT NULL,
A_modelo varchar (80) NOT NULL,
A_ano YEAR NOT NULL,
A_quilometros INT NOT NULL,
A_preco DECIMAL (10,2) NOT NULL,
A_combustivel varchar (30) NOT NULL, 
A_caixa varchar (30) NOT NULL,
A_segmento varchar (40),
A_cilindrada INT,
A_potencia INT,
A_descricao TEXT,
A_localidade varchar (100) NOT NULL,
A_estado varchar(20) NOT NULL DEFAULT 'Ativo',
A_data_publicacao DATETIME NOT NULL DEFAULT current_timestamp,

foreign key (U_ID) REFERENCES Utilizadores (U_ID),

CHECK (A_preco >= 0),
CHECK (A_quilometros >= 0)
-- O check impede a inserção de valores negativos no preço e na quilometragem
);

DESCRIBE Anuncios;

INSERT INTO Anuncios (
    U_ID, A_marca, A_modelo, A_ano, A_quilometros,
    A_preco, A_combustivel, A_caixa, A_segmento,
    A_cilindrada, A_potencia, A_localidade
)
VALUES (
    1, 'Mercedes-Benz', 'CLA180', 2018, 162639,
    16000.00, 'Diesel', 'Manual', 'Carrinha',
    1461, 109, 'Porto'
);

SELECT * FROM Anuncios;

-- Criação da tabela Imagens_Anuncios, serve para por varias fotografias num anuncio

CREATE TABLE Imagens_Anuncios (
I_ID int auto_increment primary key,
A_ID INT NOT NULL,
I_caminho varchar (255) NOT NULL,
I_principal BOOLEAN NOT NULL DEFAULT FALSE,

foreign key (A_ID) 	REFERENCES Anuncios (A_ID)
);
DESCRIBE Imagens_Anuncios;

-- Limpeza da base de dados porque acabou a fase de testes
DELETE FROM Imagens_Anuncios WHERE I_ID > 0;
DELETE FROM Anuncios WHERE A_ID > 0;
DELETE FROM Utilizadores WHERE U_ID > 0;

-- Reniciei os identificadores
ALTER TABLE Utilizadores AUTO_INCREMENT = 1;
ALTER TABLE Anuncios AUTO_INCREMENT = 1;
ALTER TABLE Imagens_Anuncios AUTO_INCREMENT = 1;
ALTER TABLE sessions auto_increment =1;  -- esta tabela surgiu automaticamente por causa do sistema de sessões que implementei no backend

SELECT * FROM utilizadores;

SELECT * FROM Imagens_Anuncios;