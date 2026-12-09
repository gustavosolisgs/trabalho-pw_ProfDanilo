# vendas-web2if-frontend

Disciplina: Programação para Web 2 - Prof. Danilo Souza Almeida.

Frontend da atividade avaliativa de Programação Web 2 (Angular + PrimeNG), consumindo a API do `vendas-web2if-backend`.

## Tecnologias

- Angular 21
- PrimeNG 21 + PrimeIcons (tema Aura)
- HttpClient

## Funcionalidades

- Menu com as telas de **Produtos** e **Vendas**
- Cadastro de categoria (modal na tela de produtos)
- Listagem, cadastro, edição e exclusão de produtos
- Nova venda: escolher produtos e quantidade, com subtotal e total calculados na hora
- Histórico de vendas com os detalhes de cada venda
- Mensagens de sucesso/erro com Toast

## Estrutura

- `src/app/models` - interfaces (Categoria, Produto, Venda)
- `src/app/services` - CategoriaService, ProductService e VendaService
- `src/app/pages/produtos` - tela de produtos
- `src/app/pages/vendas` - tela de vendas

## Como rodar

O backend precisa estar rodando na porta 8085.

Instalar as dependências:

```
npm install
```

Rodar o projeto:

```
ng serve --proxy-config proxy.conf.json
```

Depois é só abrir http://localhost:4200

O `proxy.conf.json` serve para redirecionar as requisições `/api` para o backend (localhost:8085), porque o backend só libera CORS para a porta 5501.

Obs: só o proxy do PDF não foi suficiente, os GET funcionavam mas os POST davam erro 403. Isso acontece porque o navegador manda o cabeçalho `Origin: http://localhost:4200` e o Spring recusa. Por isso coloquei no proxy o `headers` trocando o Origin para `http://localhost:5501`, que é a origem liberada no `@CrossOrigin` dos controllers.

## Problema encontrado no backend

Depois de fazer a primeira venda, o `GET /api/vendas` passa a retornar erro 500 (`Cannot lazily initialize collection ... Venda.itens`). Isso é por causa do `spring.jpa.open-in-view=false` junto com a lista de itens carregada como LAZY. Para testar o histórico eu alterei na entidade `Venda` do backend:

```java
@OneToMany(mappedBy = "venda", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
private List<ItemVenda> itens = new ArrayList<>();
```
