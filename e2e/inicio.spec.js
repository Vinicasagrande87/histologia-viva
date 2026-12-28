const { test, expect } = require('@playwright/test');

test('pagina inicial: apresenta a plataforma e leva ao login e ao cadastro', async ({ page }) => {
  await page.goto('/');
  const topo = page.getByRole('navigation', { name: 'Acesso' });
  await topo.getByRole('link', { name: 'Fazer login' }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await topo.getByRole('link', { name: 'Cadastre-se' }).click();
  await expect(page).toHaveURL(/\/cadastro$/);
});

test('pagina inicial: lamina e questao de demonstracao funcionam sem login', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.campo img').evaluate((i) => i.decode().then(() => i.naturalWidth))).toBe(1100);
  const distal = page.getByRole('button', { name: 'Túbulo distal' });
  await distal.click();
  await expect(distal).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.alvo').nth(2).click(); // clique na propria lamina
  await expect(page.getByRole('button', { name: 'Túbulo proximal' })).toHaveAttribute('aria-pressed', 'true');

  await expect(page.getByText('É o filtro do rim')).toHaveCount(0); // a resposta so vem depois do clique
  await page.getByRole('button', { name: 'Revelar' }).click();
  await expect(page.getByText('É o filtro do rim')).toBeVisible();
  await page.getByRole('button', { name: 'Ver a próxima' }).click();
  await expect(page.getByRole('heading', { name: 'Que dedos são esses' })).toBeVisible();

  await page.getByRole('button', { name: 'Contorno 3' }).click();
  await expect(page.getByText('Ainda não.')).toBeVisible();
  await page.getByRole('button', { name: 'Contorno 2' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Certa.')).toBeVisible();
});
