# Sip Club

Uma vitrine interativa de milk-shakes em que o cliente explora seis sabores, personaliza a bebida e confere o preço antes de adicioná-la à sacola.

[**Experimentar o cardápio**](https://sip-club-galdino.guigaldinopgb928.chatgpt.site) · [Ver no celular](docs/mobile.jpg) · [Ver outro sabor](docs/mango.jpg)

[![Tela do Strawberry Crush com seletor de sabores, ingredientes flutuantes e painel de personalização](docs/strawberry.jpg)](https://sip-club-galdino.guigaldinopgb928.chatgpt.site)

## Explore em um minuto

1. Arraste o copo para a esquerda ou use as setas do teclado. A cada troca, mudam a bebida, os ingredientes e a paleta de cores.
2. Volte ao **Strawberry Crush** e escolha **400 ml**, leite de **aveia** e cobertura de **chocolate**. O preço passa de R$ 18,90 para R$ 26,90.
3. Selecione duas unidades e adicione à sacola. Confira o total de **R$ 53,80**.
4. Recarregue a página, abra a sacola e selecione **Simular pedido**.

A Sip Club é uma marca fictícia. O fluxo termina em uma confirmação local, sem cadastro, cobrança, entrega ou envio de dados de compra.

## Decisões de implementação

| Desafio | Solução | Código |
| --- | --- | --- |
| Manter os seis cenários consistentes | Cada sabor reúne paleta, imagens, nome, descrição, ingredientes e preço em um único registro. | [Catálogo](src/catalog.js) |
| Trocar de sabor sem perder escolhas | Cada bebida mantém seu próprio estado de personalização durante a visita. O gesto horizontal usa Pointer Events e preserva a rolagem vertical no celular. | [Interações](src/main.js) |
| Calcular preços com precisão | Os cálculos usam centavos inteiros. A conversão para reais acontece apenas na apresentação, com `Intl.NumberFormat`. | [Preços](src/catalog.js) |
| Recuperar a sacola | Ao ler o `localStorage`, o código valida as opções e recalcula o valor esperado. Se o armazenamento estiver indisponível, a sacola funciona em memória. | [Sacola](src/bag.js) |
| Dar controle sobre o movimento | O site respeita `prefers-reduced-motion`, permite pausar animações e aceita teclado, toque e mouse. | [Estilos](src/style.css) |

A interface usa **HTML, CSS e JavaScript com módulos ES**. O Vite empacota os arquivos para hospedagem estática. As imagens WebP e as fontes ficam no próprio site.

## Como executar

Use Node.js 22.12 ou superior e npm.

```bash
git clone https://github.com/guigaldinopgb928-wq/sip-club.git
cd sip-club
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite no terminal. O projeto dispensa chaves de API e serviços externos.

## Testes e build

```bash
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

- Os [testes unitários](tests/catalog.test.js) percorrem as 162 combinações de sabor, tamanho, leite e cobertura. Os [testes da sacola](tests/bag.test.js) verificam agrupamento, totais e descarte de dados inválidos.
- Os [testes com Playwright](tests/shakes.spec.js) cobrem os seis sabores, pausa das animações, gesto em tela pequena, persistência e conclusão do pedido simulado.
- O build gera a pasta `dist/` com caminhos relativos, pronta para um servidor estático.

## Referência e créditos

Projeto de portfólio de [@guigaldinopgb928-wq](https://github.com/guigaldinopgb928-wq). A capa e a descrição do [Reel de @srii_tech_](https://www.instagram.com/reel/DgQE5V6t-Cs/) inspiraram a navegação e a composição da página. A identidade Sip Club, as imagens geradas com IA e o código foram desenvolvidos para esta demonstração com apoio do Codex.

Tipografia disponível via Fontsource em [Fraunces](https://fontsource.org/fonts/fraunces), [DM Sans](https://fontsource.org/fonts/dm-sans) e [Anton](https://fontsource.org/fonts/anton).
