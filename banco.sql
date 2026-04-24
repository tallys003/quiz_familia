drop table if exists resultados;
drop table if exists questoes;
drop table if exists formulario;

create table formulario (
  id serial primary key,
  titulo varchar(255) not null
);

create table questoes (
  id serial primary key,
  formulario_id int references formulario(id) on delete cascade,
  pergunta text not null,
  alternativa_a text not null,
  alternativa_b text not null,
  alternativa_c text not null,
  alternativa_d text not null,
  resposta_correta char(1) not null,
  peso int not null
);

create table resultados (
  id serial primary key,
  formulario_id int references formulario(id) on delete cascade,
  nome_usuario varchar(255) not null,
  nota int not null,
  criado_em timestamp default current_timestamp
);

insert into formulario (titulo)
values ('Quiz Família');

insert into questoes (
  formulario_id,
  pergunta,
  alternativa_a,
  alternativa_b,
  alternativa_c,
  alternativa_d,
  resposta_correta,
  peso
) values
(1, 'Qual o tamanho do meu pé?', '37', '40', '36', '46', 'A', 10),
(1, 'Qual é minha idade?', '15', '16', '17', '18', 'C', 10),
(1, 'Qual é minha cor favorita?', 'Azul', 'Vermelho', 'Roxo', 'Preto', 'B', 10),
(1, 'Qual é a cor dos meus olhos?', 'Azul', 'Verde', 'Castanho', 'Castanho esverdeado', 'C', 10),
(1, 'Qual é minha altura?', '1,75', '1,80', '1,86', '1,90', 'A', 10);