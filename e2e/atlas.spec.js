const { test, expect } = require('@playwright/test');

// Ana tem acesso vigente nos dados de exemplo
test.beforeEach(async ({ page }) => {
  await page.goto('/entrar?voltar=/atlas/rim');
  await page.getByLabel('E-mail').fill('ana@exemplo.com');
  await page.getByLabel('Senha', { exact: true }).fill('histologia123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Rim', level: 1 })).toBeVisible();
});

const zoom = (page) => page.getByLabel('Zoom', { exact: true });
const palco = (page) => page.locator('.palco').boundingBox();

test('visualizador: zoom, arrastar, enquadrar, contornos e lista ligada a imagem', async ({ page }) => {
  await expect.poll(() => page.locator('.palco img').evaluate((i) => i.naturalWidth)).toBe(1600); // imagem abriu
  await expect(page.getByText('Conteúdo em revisão.')).toBeVisible();
  await expect(zoom(page)).toHaveText('100%');
  await page.getByRole('button', { name: 'Aumentar o zoom' }).click();
  await expect(zoom(page)).toHaveText('140%');

  const area = page.locator('.area');
  await area.scrollIntoViewIfNeeded();
  const caixa = await area.boundingBox();
  const [x, y] = [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -300);
  await expect(zoom(page)).not.toHaveText('140%');

  // Arrastar comecando em cima de um contorno move a imagem e nao seleciona
  const triangulo = page.getByRole('button', { name: 'Triângulo' }).and(page.locator('polygon'));
  const alvo = await triangulo.boundingBox();
  const antes = await palco(page);
  const [tx, ty] = [alvo.x + alvo.width / 2, alvo.y + alvo.height * 0.6];
  await page.mouse.move(tx, ty);
  await page.mouse.down();
  await page.mouse.move(tx - 60, ty - 20, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Math.round((await palco(page)).x - antes.x)).toBe(-60);
  await expect(triangulo).toHaveAttribute('aria-pressed', 'false');

  // Clique na imagem marca na lista; clique na lista marca na imagem
  await triangulo.click();
  await expect(page.locator('.item.ativo')).toHaveText('Triângulo');
  await page.locator('.item', { hasText: 'Estrela' }).click();
  await expect(page.locator('polygon.selecionada')).toHaveAttribute('aria-label', 'Estrela');

  await page.getByRole('button', { name: 'Enquadrar' }).click();
  await expect(zoom(page)).toHaveText('100%');
  await page.getByRole('button', { name: 'Ocultar contornos' }).click();
  await expect(page.locator('polygon')).toHaveCount(0);

  await page.getByText('Fonte e licença').click();
  await expect(page.getByText('Uso interno, somente para testes')).toBeVisible();
});

test('visualizador funciona pelo teclado', async ({ page }) => {
  await page.locator('.area').focus();
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await expect(zoom(page)).toHaveText('196%');
  const antes = await palco(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Math.round((await palco(page)).x - antes.x)).toBe(-60);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('polygon.selecionada')).toHaveCount(1);
  await page.keyboard.press('0');
  await expect(zoom(page)).toHaveText('100%');
});

test('ultraestrutura: 6 preparacoes e comparacao entre normal e alterada', async ({ page }) => {
  await page.getByRole('link', { name: 'Ultraestrutura' }).click();
  const lista = page.getByRole('navigation', { name: 'Preparações' }).getByRole('link');
  await expect(lista).toHaveCount(6);
  await lista.nth(2).click();
  await expect(page).toHaveURL(/lamina=\d+/);
  await page.reload(); // o endereco guarda a preparacao aberta
  await expect(page.getByRole('heading', { name: 'Preparação de exemplo 3' })).toBeVisible();
  await page.getByRole('button', { name: 'Comparar normal e alterada' }).click();
  await expect(page.locator('app-visualizador')).toHaveCount(2);
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/comparacao.png`, fullPage: true });
});

test('nefron vivo: anima, pausa, muda a velocidade, a etapa e a vasopressina', async ({ page }) => {
  await page.getByRole('link', { name: 'Néfron vivo' }).click();
  const x = () => page.locator('.particula').first().getAttribute('cx');
  await expect(page.locator('.particula')).toHaveCount(28);
  const antes = await x();
  await expect.poll(x).not.toBe(antes);
  await page.getByRole('button', { name: 'Pausar' }).click();
  const parado = await x();
  await page.waitForTimeout(300);
  expect(await x()).toBe(parado);

  await page.getByLabel(/Velocidade/).fill('2');
  await expect(page.getByText('Velocidade: 2x')).toBeVisible();
  await expect(page.locator('.gota')).toHaveCount(0);
  await page.getByLabel('Com vasopressina').check();
  await expect(page.locator('.gota')).toHaveCount(8);
  await page.getByRole('button', { name: 'Próxima etapa' }).click();
  await expect(page.getByRole('heading', { name: 'Túbulo proximal' })).toBeVisible();
  await page.getByRole('button', { name: /Ducto coletor/ }).click();
  await expect(page.getByRole('button', { name: 'Próxima etapa' })).toBeDisabled();
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/nefron-coletor.png`, fullPage: true });
});

test('pratica: responde as 9 questoes e mostra o resultado', async ({ page }) => {
  await page.getByRole('link', { name: 'Prática' }).click();
  for (let i = 1; i <= 9; i += 1) {
    await expect(page.getByText(`Questão ${i} de 9`)).toBeVisible();
    // Nos exemplos, a resposta da questao e a 1a, a 2a e a 3a estrutura de cada lamina; erra a primeira de proposito
    const certa = (i - 1) % 3;
    await page.locator('polygon').nth(i === 1 ? 3 : certa).click();
    await page.getByRole('button', { name: 'Confirmar resposta' }).click();
    await expect(page.getByText(i === 1 ? 'Errada' : 'Certa', { exact: true })).toBeVisible();
    if (i === 1 && process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/pratica-errada.png`, fullPage: true });
    await page.getByRole('button', { name: i < 9 ? 'Próxima questão' : 'Ver resultado' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Você acertou 8 de 9' })).toBeVisible();
});
