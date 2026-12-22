import { test, expect } from '@playwright/test'

const strawberry = /Strawberry\s*Crush/i
const mango = /Mango\s*Sun/i

async function cents(locator) {
  const price = (await locator.innerText()).match(/(\d[\d.]*)\s*,\s*(\d{2})/)
  expect(price, 'O preço deve estar em reais com duas casas decimais').toBeTruthy()
  return Number(price[1].replaceAll('.', '') + price[2])
}

test.describe('Cardápio no computador', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('navega pelas setas e seleciona cada um dos seis sabores', async ({ page }) => {
    await page.goto('/')
    const heading = page.locator('h1')
    const flavors = page.locator('.flavor')
    await expect(heading).toHaveText(strawberry)
    await expect(flavors).toHaveCount(6)
    await page.locator('#next').click()
    await expect(heading).toHaveText(mango)
    await page.locator('#prev').click()
    await expect(heading).toHaveText(strawberry)

    const names = new Set()
    for (let i = 0; i < 6; i++) {
      await flavors.nth(i).click()
      await expect(flavors.nth(i)).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.flavor[aria-pressed="true"]')).toHaveCount(1)
      await expect.poll(async () => names.has(await heading.innerText())).toBe(false)
      names.add(await heading.innerText())
    }
    expect(names.size).toBe(6)
  })

  test('permite pausar e retomar o movimento', async ({ page }) => {
    await page.goto('/')
    const pause = page.locator('#pause')
    await expect(pause).toHaveAttribute('aria-pressed', 'false')
    await pause.click()
    await expect(pause).toHaveAttribute('aria-pressed', 'true')
    await pause.click()
    await expect(pause).toHaveAttribute('aria-pressed', 'false')
  })

  test('calcula o pedido, restaura a sacola e conclui a simulação', async ({ page }) => {
    await page.goto('/')
    const price = page.locator('#price')
    const sizes = page.locator('input[type=radio][name=size]')
    await expect(sizes).toHaveCount(3)
    const prices = []
    for (const size of ['300 ml', '400 ml', '500 ml']) {
      await page.locator('label').filter({ hasText: size }).click()
      await expect(page.getByRole('radio', { name: size })).toBeChecked()
      prices.push(await cents(price))
    }
    expect(prices[1]).toBeGreaterThan(prices[0])
    expect(prices[2]).toBeGreaterThan(prices[1])

    await page.locator('#more').click()
    expect(await cents(price)).toBe(prices[2])
    await page.locator('#add').click()
    const bag = page.getByRole('dialog', { name: 'Sua sacola' })
    const total = bag.locator('.bag-total')
    await expect(bag).toBeVisible()
    await expect(bag.locator('.bag-name')).toHaveText(strawberry)
    await expect(bag.locator('.bag-choices')).toContainText('500 ml')
    expect(await cents(total)).toBe(prices[2] * 2)

    await page.reload()
    await page.locator('#bag').click()
    await expect(bag.locator('.bag-row')).toHaveCount(1)
    expect(await cents(total)).toBe(prices[2] * 2)
    await bag.locator('[data-bag=plus]').click()
    expect(await cents(total)).toBe(prices[2] * 3)
    await bag.locator('[data-bag=minus]').click()
    expect(await cents(total)).toBe(prices[2] * 2)
    await bag.getByRole('button', { name: 'Simular pedido' }).click()
    await expect(bag.locator('.bag-message')).toContainText('Pedido simulado!')
    await page.keyboard.press('Escape')
    await expect(bag).toBeHidden()
    await page.reload()
    await page.locator('#bag').click()
    await expect(bag.locator('.bag-message')).toContainText('Sua sacola está vazia')
  })
})

test.describe('Cardápio no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

  test('troca a bebida por gesto mesmo com movimento reduzido', async ({ page }) => {
    await page.goto('/')
    const heading = page.locator('h1')
    await expect(heading).toHaveText(strawberry)
    const scene = page.locator('#scene')
    await scene.scrollIntoViewIfNeeded()
    const { x, y, width, height } = await scene.boundingBox()
    const swipe = async (start, end) => {
      await page.mouse.move(x + width * start, y + height / 2)
      await page.mouse.down()
      await page.mouse.move(x + width * end, y + height / 2, { steps: 12 })
      await page.mouse.up()
    }
    await swipe(.72, .28)
    await expect(heading).toHaveText(mango)
    await swipe(.28, .72)
    await expect(heading).toHaveText(strawberry)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflow).toBe(false)
  })
})
