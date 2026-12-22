import assert from 'node:assert/strict'
import test from 'node:test'
import { bagTotals, mergeItem, validateItem } from '../src/bag.js'

const flavors = [{ id: 'morango', price: 1790 }]
const drink = {
  id: 'morango',
  size: '300 ml',
  milk: 'Integral',
  extra: 'Chantilly',
  unitPrice: 1990,
  quantity: 2,
}

test('soma bebidas e preços em centavos, inclusive com a sacola vazia', () => {
  assert.deepEqual(bagTotals([]), { quantity: 0, cents: 0 })
  const items = [drink, { ...drink, unitPrice: 2150, quantity: 3 }]
  assert.deepEqual(bagTotals(items), { quantity: 5, cents: 10430 })
})

test('agrupa bebidas personalizadas iguais sem alterar a entrada', () => {
  const result = mergeItem([drink], { ...drink, quantity: 3 })
  assert.deepEqual(result, [{ ...drink, quantity: 5 }])
  assert.equal(drink.quantity, 2)
})

test('preserva itens de sabores, opções ou preços diferentes', () => {
  for (const change of [
    { id: 'manga' }, { size: '500 ml' }, { milk: 'Aveia' },
    { extra: 'Sem extra' }, { unitPrice: 2590 },
  ]) {
    const other = { ...drink, ...change }
    assert.deepEqual(mergeItem([drink], other), [drink, other])
  }
})

test('descarta preços inválidos, sabores ausentes e dados incompatíveis', () => {
  const priceFor = () => 1990
  assert.deepEqual(validateItem({ ...drink, ignored: true }, flavors, priceFor), drink)
  for (const change of [
    { unitPrice: -10 }, { unitPrice: 10 }, { unitPrice: 12.56 }, { unitPrice: '1990' },
    { quantity: 0 }, { quantity: -2 }, { quantity: 1.5 }, { quantity: Infinity },
    { id: 'ausente' }, { size: null }, { milk: [] }, { extra: {} },
  ]) {
    assert.equal(validateItem({ ...drink, ...change }, flavors, priceFor), null)
  }
})
