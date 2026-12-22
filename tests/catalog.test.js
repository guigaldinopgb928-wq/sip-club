import assert from 'node:assert/strict'
import test from 'node:test'
import { flavors, options, priceFor } from '../src/catalog.js'

test('calcula em centavos as 162 combinações do cardápio', () => {
  assert.equal(new Set(flavors.map(f => f.id)).size, 6)
  let combinations = 0
  for (const { id, price } of flavors) {
    for (const [size, s] of Object.entries(options.size.prices)) {
      for (const [milk, m] of Object.entries(options.milk.prices)) {
        for (const [extra, e] of Object.entries(options.extra.prices)) {
          assert.equal(priceFor({ id, size, milk, extra }), price + s + m + e)
          combinations++
        }
      }
    }
  }
  assert.equal(combinations, 162)
})

test('rejeita opções ou sabores inexistentes', () => {
  const drink = { id: 'strawberry', size: '400 ml', milk: 'Aveia', extra: 'Chocolate' }
  assert.equal(priceFor(drink), 2690)
  for (const key of Object.keys(drink)) {
    assert.equal(priceFor({ ...drink, [key]: 'inexistente' }), null)
  }
})
