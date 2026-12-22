const storageKey = 'sip-club:bag:v1'
const formatBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const money = cents => formatBRL.format(cents / 100)
const units = n => n === 1 ? '1 bebida' : `${n} bebidas`

export function bagTotals(items) {
  return items.reduce((totals, item) => ({
    quantity: totals.quantity + item.quantity,
    cents: totals.cents + item.quantity * item.unitPrice,
  }), { quantity: 0, cents: 0 })
}

function sameDrink(item, next) {
  return item.id === next.id && item.size === next.size && item.milk === next.milk &&
    item.extra === next.extra && item.unitPrice === next.unitPrice
}

export function mergeItem(items, next) {
  const same = items.find(item => sameDrink(item, next))
  if (!same) return [...items, next]
  return items.map(item => item === same
    ? { ...item, quantity: item.quantity + next.quantity }
    : item)
}

// Guardamos apenas os dados do pedido. Imagens e nomes vêm sempre do catálogo.
export function validateItem(raw, flavors, priceFor) {
  const flavor = flavors.find(entry => entry.id === raw?.id)
  if (!flavor) return null
  const { id, size, milk, extra, quantity, unitPrice } = raw
  if (![size, milk, extra].every(label => typeof label === 'string' && label.length <= 80)) return null
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99999) return null
  if (!Number.isSafeInteger(unitPrice) || unitPrice <= 0 || unitPrice > 100000) return null
  const item = { id, size, milk, extra, quantity, unitPrice }
  if (priceFor && unitPrice !== priceFor(item)) return null
  return item
}

function readItems(flavors, priceFor) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (!Array.isArray(saved)) return []
    return saved.map(item => validateItem(item, flavors, priceFor)).filter(Boolean)
  } catch {
    return []
  }
}

function icon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20">
    <path d="${path}"/></svg>`
}

const bagIcon = icon('M4 7h16l1 14H3L4 7ZM8 10V7a4 4 0 0 1 8 0v3')
const closeIcon = icon('m6 6 12 12M6 18 18 6')
const removeIcon = icon('M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7')
const checkIcon = icon('m4 12 5 5L20 6')

function renderItem(item, index, flavor) {
  const row = document.createElement('li')
  row.className = 'bag-row'
  row.dataset.index = index
  row.innerHTML = `
    <img alt="" class="bag-product" />
    <div class="bag-info">
      <h3 class="bag-name"></h3>
      <p class="bag-choices"></p>
      <div class="bag-controls">
        <div class="bag-quantity">
          <button type="button" data-bag="minus">${icon('M5 12h14')}</button>
          <span>${item.quantity}</span>
          <button type="button" data-bag="plus">${icon('M5 12h14M12 5v14')}</button>
        </div>
        <strong>${money(item.quantity * item.unitPrice)}</strong>
      </div>
    </div>
    <button type="button" data-bag="remove" class="bag-remove">${removeIcon}</button>`
  row.querySelector('img').src = flavor.image
  row.querySelector('.bag-name').textContent = flavor.name
  row.querySelector('.bag-choices').textContent = [item.size, item.milk, item.extra].filter(Boolean).join(' · ')
  const actions = { minus: 'Diminuir quantidade de', plus: 'Aumentar quantidade de', remove: 'Remover' }
  for (const button of row.querySelectorAll('button')) {
    const action = button.dataset.bag
    button.setAttribute('aria-label', `${actions[action]} ${flavor.name}`)
    if (action === 'minus') button.disabled = item.quantity === 1
  }
  return row
}

export function initBag({ trigger, count, flavors, priceFor }) {
  let items = readItems(flavors, priceFor)
  const dialog = document.createElement('dialog')
  dialog.className = 'bag-drawer'
  dialog.setAttribute('aria-labelledby', 'bag-title')
  dialog.innerHTML = `
    <header class="bag-header">
      <h2 id="bag-title">Sua sacola</h2>
      <button type="button" class="bag-close" data-bag="close" aria-label="Fechar sacola" autofocus>${closeIcon}</button>
    </header>
    <ul class="bag-list" aria-label="Bebidas na sacola"></ul>
    <div class="bag-message" role="status"></div>
    <footer class="bag-summary">
      <div class="bag-total" aria-live="polite" aria-atomic="true"></div>
      <button type="button" data-bag="order" class="bag-primary">Simular pedido</button>
      <p>Esta é uma demonstração. Nenhum valor será cobrado e nada será enviado.</p>
    </footer>
    <button type="button" data-bag="close" class="bag-back">Voltar aos sabores</button>`
  document.body.append(dialog)
  const list = dialog.querySelector('.bag-list')
  const message = dialog.querySelector('.bag-message')
  const summary = dialog.querySelector('.bag-summary')
  const close = dialog.querySelector('.bag-close')
  const total = dialog.querySelector('.bag-total')

  function render(receipt) {
    const totals = bagTotals(items)
    count.textContent = totals.quantity
    trigger.setAttribute('aria-label', `Abrir sacola, ${units(totals.quantity)}`)
    summary.hidden = list.hidden = items.length === 0
    message.hidden = items.length > 0
    list.replaceChildren(...items.map((item, index) =>
      renderItem(item, index, flavors.find(entry => entry.id === item.id))))
    total.innerHTML = `<span>Total · ${units(totals.quantity)}</span><strong>${money(totals.cents)}</strong>`
    if (!items.length) {
      const title = receipt ? 'Pedido simulado!' : 'Sua sacola está vazia'
      const detail = receipt
        ? `${units(receipt.quantity)} · ${money(receipt.cents)}<br>Simulação concluída sem cobrança ou envio.`
        : 'Escolha um sabor e monte sua bebida.'
      message.innerHTML = `<div class="bag-symbol">${receipt ? checkIcon : bagIcon}</div>
        <h3>${title}</h3><p>${detail}</p>`
    }
  }

  function save(receipt) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
    } catch {
      // A sacola continua funcionando na memória quando o navegador bloqueia a gravação.
    }
    render(receipt)
  }

  function open() {
    render()
    if (!dialog.open) dialog.showModal()
  }

  function add(raw) {
    const item = validateItem(raw, flavors, priceFor)
    if (!item) return false
    items = mergeItem(items, item)
    save()
    if (!dialog.open) dialog.showModal()
    const index = items.findIndex(entry => sameDrink(entry, item))
    list.children[index].scrollIntoView({ block: 'nearest' })
    return true
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) {
      dialog.close()
      return
    }
    const button = event.target.closest('[data-bag]')
    if (!button) return
    const action = button.dataset.bag
    if (action === 'close') return dialog.close()
    if (action === 'order') {
      const receipt = bagTotals(items)
      items = []
      save(receipt)
      dialog.querySelector('.bag-back').focus()
      return
    }

    const index = Number(button.closest('[data-index]').dataset.index)
    if (action === 'remove') items.splice(index, 1)
    else items[index].quantity += action === 'plus' ? 1 : -1
    save()
    const row = list.children[Math.min(index, items.length - 1)]
    const next = row?.querySelector(`[data-bag="${action}"]:enabled`) ||
      row?.querySelector('[data-bag="plus"]') || close
    next.focus({ preventScroll: true })
  })

  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.addEventListener('click', open)
  render()
  return { add, open }
}
