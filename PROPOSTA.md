# Sistema de Cardápio Inteligente para Restaurantes

O sistema serve para criar e personalizar cardápios do restaurante, além de cadastrar receitas para calcular custos de igredientes e a margem de lucro de cada prato.

## Membros da equipe
**567680** - Victor Farias da Silva / Sistemas de informação

## Objetivo Geral
Centralizar os serviços de um restaurante.

- sistema de cardápio
- sistema de receitas

## Público-Alvo
Grandes Restaurantes

## Impacto Esperado
Descreva o impacto esperado do projeto em relação ao público alvo

## Papéis de usuário da aplicação

- Usuário não logado e todos os usuários
- Administrador - tem todos os privilegios
- Moderador - tem privilegios de organização e disponibilidade
- Cozinheiro - pode visualizar receitas
- CozinheiroModerador - pode alterar e criar receitas
- Designer - tem privilegios de organização e estilos

## Principais funcionalidades da aplicação

- todos os usuários podem acessar a página de cardápios do restaurante
- gerenciar cardápio
- gerenciar itens
- gerenciar tags dos itens
- gerenciar receitas
- gerenciar igredientes
- reordenar itens do cardápio
- filtrar itens do cardápio
- filtrar itens por tag
- modificar estilos do cardápio (cores, fontes, imagens)
- habilitar e desabilitar itens do cardápio
- calcular a margem de lucro dos itens do menu
- impressão de cardápios em alta resolução
- impressão de qrcode dos cardápios online

> gerenciar engloba todo o crud

## Entidades ou tabelas do sistema

Usuário`User` com uma coluna de tipo para atribuir papéis
Cardápio`Menu`
Item do Cardápio `MenuItem`
Tabela Associativa `Menu_MenuItem` contendo o preço, posição e categoria do item
Receita`Recipe`
Igredientes`Igredients`
Estilo do cardápio`MenuStyle` para o designer alterar a fonte e as cores
Tags`Tags`

![diagrama de relacionamentos entre entidades](./docs/erd.png)
