import { flavors, money, options, priceFor } from './catalog.js'
import { initBag } from './bag.js'

const $ = selector => document.querySelector(selector)
const root = document.documentElement
const form = $('.custom')
const bag = initBag({ trigger: $('#bag'), count: $('#count'), flavors, priceFor })
const drinks = flavors.map(({ id }) => ({
  id, quantity: 1,
  ...Object.fromEntries(Object.entries(options).map(([key, group]) => [key, Object.keys(group.prices)[0]])),
}))
let active = 0
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches

function setMotion() {
  root.classList.toggle('paused', paused)
  $('#pause').setAttribute('aria-pressed', String(paused))
  $('#pause').title = paused ? 'Ativar animações' : 'Pausar animações'
  if (paused) document.getAnimations().filter(a => a.id === 'slide').forEach(a => a.finish())
}
setMotion()
$('#pause').onclick = () => { paused = !paused; setMotion() }

for (const [key, { label, prices }] of Object.entries(options)) {
  const group = document.createElement('fieldset')
  group.innerHTML = `<legend>${label}<small id="cost-${key}"></small></legend>
    <div class="pills">${Object.entries(prices).map(([value, cents]) => `
    <label title="${cents ? '+' + money(cents) : 'Incluso'}">
      <input type="radio" name="${key}" value="${value}"><span>${value}</span>
    </label>`).join('')}</div>`
  $('#choices').append(group)
}

function updateOrder() {
  const item = drinks[active]
  for (const [key, { prices }] of Object.entries(options)) {
    form.elements[key].value = item[key]
    const cents = prices[item[key]]
    $('#cost-' + key).textContent = cents ? '+ ' + money(cents) : ''
  }
  $('#qty').value = item.quantity
  $('#less').disabled = item.quantity === 1
  $('#more').disabled = item.quantity === 20
  $('#price').textContent = money(priceFor(item))
  $('#total').textContent = money(priceFor(item) * item.quantity)
}

form.onchange = ({ target }) => {
  drinks[active][target.name] = target.value
  updateOrder()
}
$('#more').onclick = () => { drinks[active].quantity++; updateOrder() }
$('#less').onclick = () => { drinks[active].quantity--; updateOrder() }
form.onsubmit = event => {
  event.preventDefault()
  const item = drinks[active]
  bag.add({ ...item, unitPrice: priceFor(item) })
  item.quantity = 1
  updateOrder()
}

function animateIn(element, transform, duration, delay = 0) {
  if (paused) return
  element.getAnimations().filter(a => a.id === 'slide').forEach(a => a.cancel())
  element.animate([{ opacity: 0, transform }, { opacity: 1, transform: 'none' }], {
    id: 'slide', duration, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.85,.25,1)',
  })
}

function select(index, initial = false) {
  const next = (index + flavors.length) % flavors.length
  if (next === active && !initial) return
  const direction = Math.sign(index - active)
  active = next
  const { name, image, fruit, description, palette } = flavors[active]
  const [title, subtitle] = name.split(' ')
  const colors = ['--base', '--light', '--ink', '--accent', '--chip']
  colors.forEach((key, i) => root.style.setProperty(key, palette[i]))
  $('meta[name="theme-color"]').content = palette[0]
  $('#number').textContent = String(active + 1).padStart(2, '0')
  $('h1 span').textContent = title
  $('h1 em').textContent = subtitle
  $('#description').textContent = description
  $('#product').src = image
  $('#floating').replaceChildren(...[0, 1, 0, 2, 1, 2, 2, 0].map((part, i) => {
    const layer = document.createElement('div')
    const obj = new Image()
    obj.alt = ''
    obj.src = fruit[part]
    layer.className = 'float f' + i
    layer.style.setProperty('--offset', -i * 1.7 + 's')
    layer.append(obj)
    if (!initial) animateIn(layer, `translate(${direction * (60 + i * 15)}px, 45px) scale(.48) rotate(45deg)`, 700, i * 24)
    return layer
  }))
  Array.from($('#flavors').children).forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === active))
  })
  if (!initial) {
    animateIn($('.drink'), `translateX(${direction * 48}%) rotate(${direction * 21}deg) scale(.82)`, 620)
    animateIn($('.copy'), `translateX(${direction * 28}px)`, 425)
  }
  updateOrder()
}

flavors.forEach(({ name, palette, image }, index) => {
  const button = document.createElement('button')
  button.className = 'flavor'
  button.style.setProperty('--swatch', palette[4])
  button.setAttribute('aria-label', name)
  button.title = name
  button.innerHTML = `<img src="${image}" alt="" draggable="false">`
  button.onclick = () => select(index)
  $('#flavors').append(button)
})
$('#prev').onclick = () => select(active - 1)
$('#next').onclick = () => select(active + 1)
$('#menu').onclick = () => select(0)
document.addEventListener('keydown', event => {
  if ($('dialog[open]') || event.target.matches('input') || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft') select(active - 1)
  if (event.key === 'ArrowRight') select(active + 1)
})

// Vertical gestures keep native scrolling. Horizontal motion previews the swipe.
const panel = $('.showcase')
let drag
panel.onpointerdown = e => {
  if (e.button !== 0 || !e.isPrimary || e.target.closest('button,form,a')) return
  panel.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
  panel.classList.add('dragging')
}
panel.onpointermove = e => {
  if (drag?.id !== e.pointerId || paused) return
  const dx = Math.max(-85, Math.min(85, e.clientX - drag.x))
  panel.style.setProperty('--drag', dx * 0.55 + 'px')
}
panel.onlostpointercapture = e => {
  if (drag?.id !== e.pointerId) return
  drag = null
  panel.classList.remove('dragging')
  panel.style.removeProperty('--drag')
}
panel.onpointerup = e => {
  if (drag?.id !== e.pointerId) return
  const dx = e.clientX - drag.x
  if (Math.abs(dx) > Math.max(38, Math.abs(e.clientY - drag.y))) select(active - Math.sign(dx))
}

const info = $('#info')
const titles = { faq: 'Dúvidas', about: 'Sobre a Sip Club', navigation: 'Menu', ingredients: 'Ingredientes' }
document.addEventListener('click', event => {
  const key = event.target.closest('[data-info]')?.dataset.info
  if (!key) return
  $('#info-heading').textContent = titles[key]
  if (key === 'ingredients') {
    const { name, ingredients } = flavors[active]
    $('#info-body').innerHTML = `<h3>${name}</h3><p>${ingredients}</p>
      <p>Receita original. Contém leite e derivados. Mesmo com outra opção de leite, o sorvete e o chantilly podem conter lactose.</p>`
  } else {
    $('#info-body').replaceChildren($('#' + key).content.cloneNode(true))
  }
  if (!info.open) info.showModal()
  $('#close-info').focus()
})
$('#close-info').onclick = () => info.close()
info.onclick = event => {
  if (event.target === info && !info.matches(':hover')) info.close()
}

select(0, true)
