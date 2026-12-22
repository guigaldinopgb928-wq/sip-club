const image = key => `${import.meta.env?.BASE_URL ?? './'}images/${key}.webp`

// The palette, photography and copy change together as a single slide.
export const flavors = [
  {
    id: 'strawberry', name: 'Strawberry Crush', price: 1890,
    description: 'Morango fresco, sorvete de baunilha e uma generosa camada de chantilly com calda de morango.',
    ingredients: 'Morango, sorvete de baunilha, leite, chantilly e calda artesanal de morango.',
    palette: ['#f5aabe', '#ffe1e6', '#511528', '#b1234b', '#ef899f'],
    fruit: ['berry', 'half', 'mint'],
  },
  {
    id: 'mango', name: 'Mango Sun', price: 1990,
    description: 'Manga bem madura batida com creme de baunilha, um toque de limão e pedacinhos de fruta.',
    ingredients: 'Manga, sorvete de baunilha, leite, limão, chantilly e calda de manga.',
    palette: ['#ffbd59', '#ffefbd', '#5c2a0e', '#a43f10', '#f9af30'],
    fruit: ['cheek', 'cubes', 'tea'],
  },
  {
    id: 'matcha', name: 'Matcha Zen', price: 2190,
    description: 'O sabor intenso do chá verde japonês com a leveza da baunilha e uma nuvem de chantilly.',
    ingredients: 'Matcha, leite, sorvete de baunilha, chantilly e calda de chá verde.',
    palette: ['#adc982', '#ecf5cf', '#203818', '#395f28', '#a8c56a'],
    fruit: ['tea', 'mint', 'tea'],
  },
  {
    id: 'blueberry', name: 'Blueberry Bliss', price: 2090,
    description: 'Mirtilos frescos e uma calda levemente ácida dão o contraste perfeito ao creme de baunilha.',
    ingredients: 'Mirtilos, leite, sorvete de baunilha, chantilly e geleia de mirtilo.',
    palette: ['#bca7e5', '#f0e7ff', '#311e50', '#633f95', '#b5a0e6'],
    fruit: ['blues', 'blues', 'mint'],
  },
  {
    id: 'chocolate', name: 'Choco Melt', price: 2190,
    description: 'Uma dose dupla de chocolate com calda de cacau, raspas meio amargas e chantilly cremoso.',
    ingredients: 'Chocolate meio amargo, leite, sorvete de chocolate, chantilly e calda de cacau.',
    palette: ['#cb8968', '#fce1ca', '#42190f', '#752e1c', '#ae7153'],
    fruit: ['cocoa', 'cocoa', 'mint'],
  },
  {
    id: 'coconut', name: 'Coco Cloud', price: 1990,
    description: 'Coco gelado com creme de baunilha e uma chuva de lascas de coco fresco para finalizar.',
    ingredients: 'Leite, polpa de coco, sorvete de baunilha, chantilly e lascas de coco.',
    palette: ['#91d6d2', '#effbf2', '#133833', '#145b55', '#d3ece0'],
    fruit: ['coco', 'coco', 'tea'],
  },
].map(flavor => ({ ...flavor, image: image(flavor.id), fruit: flavor.fruit.map(image) }))

export const options = {
  size: { label: 'Tamanho', prices: { '300 ml': 0, '400 ml': 300, '500 ml': 600 } },
  milk: { label: 'Leite', prices: { Integral: 0, 'Sem lactose': 200, Aveia: 300 } },
  extra: { label: 'Cobertura', prices: { Original: 0, Chocolate: 200, Caramelo: 200 } },
}

export function priceFor(item) {
  const flavor = flavors.find(f => f.id === item.id)
  if (!flavor) return null
  let cents = flavor.price
  for (const [key, { prices }] of Object.entries(options)) {
    if (!Object.hasOwn(prices, item[key])) return null
    cents += prices[item[key]]
  }
  return cents
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = cents => brl.format(cents / 100)
