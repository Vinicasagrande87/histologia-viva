const { test, expect } = require('@playwright/test');

// Mexe so na preparacao 6 e na etapa do ducto coletor, que os outros testes nao conferem
test.beforeEach(async ({ page }) => {
  await page.goto('/entrar?voltar=/admin/revisao');
  await page.getByLabel('E-mail').fill('admin@exemplo.com');
  await page.getByLabel('Senha', { exact: true }).fill('histologia123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Rim', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Revisão: Rim' })).toBeVisible();
});

const item = (page, nome) => page.getByRole('navigation', { name: 'Itens para revisar' }).getByRole('button', { name: nome });

test('revisao: corrige um contorno, cria estrutura, avisa ao sair sem salvar e aprova', async ({ page }) => {
  const perguntas = [];
  let aceitar = false;
  page.on('dialog', (d) => { perguntas.push(d.message()); return aceitar ? d.accept() : d.dismiss(); });
  await item(page, 'Preparação de exemplo 6 (pendente)').click();
  const estruturas = page.locator('.lado .item');
  await expect(estruturas).toHaveCount(2);
  await estruturas.first().click();
  const pontos = page.locator('.ponto');
  await expect(pontos).toHaveCount(40);

  // Arrasta um ponto; a imagem fica parada
  const palco = () => page.locator('.palco').boundingBox();
  const parado = await palco();
  const pegar = async (alvo, dx, dy) => {
    const c = await alvo.boundingBox();
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await page.mouse.down();
    await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + dy, { steps: 4 });
    await page.mouse.up();
    return c;
  };
  await page.locator('.palco').scrollIntoViewIfNeeded();
  const antes = await pegar(pontos.nth(0), 0, -50);
  await expect.poll(async () => Math.round((await pontos.nth(0).boundingBox()).y - antes.y)).toBe(-50);
  expect((await palco()).x).toBe(parado.x);
  await pegar(page.locator('.meio').nth(0), 15, 0); // cria um ponto no lado que ficou longo
  await expect(pontos).toHaveCount(41);
  await pontos.nth(5).focus();
  await page.keyboard.press('Delete');
  await expect(pontos).toHaveCount(40);
  await pontos.nth(8).dblclick();
  await expect(pontos).toHaveCount(39);

  await page.getByRole('button', { name: 'Nova estrutura' }).click();
  await expect(pontos).toHaveCount(8);
  await page.getByLabel('Nome da estrutura').fill('Estrutura criada');
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/revisao.png`, fullPage: true });

  // Sair sem salvar pergunta; recusando, tudo continua na tela
  await item(page, 'Ducto coletor (pendente)').click();
  await page.getByRole('link', { name: 'Planos', exact: true }).click();
  expect(perguntas).toHaveLength(2);
  await expect(page.getByLabel('Nome da estrutura')).toHaveValue('Estrutura criada');

  await page.getByRole('button', { name: 'Salvar e aprovar' }).click();
  await expect(page.getByText('"Preparação de exemplo 6" aprovado')).toBeVisible();
  await page.reload();
  await item(page, 'Preparação de exemplo 6 (aprovado)').click();
  await expect(estruturas).toHaveCount(3);
  await estruturas.first().click();
  await expect(pontos).toHaveCount(39);

  // Remover e salvar sem aprovar
  aceitar = true;
  await estruturas.last().click();
  await page.getByRole('button', { name: 'Remover estrutura' }).click();
  await page.getByRole('button', { name: 'Salvar e voltar para pendente' }).click();
  await expect(page.getByText('O item continua pendente')).toBeVisible();
  await expect(estruturas).toHaveCount(2);
});

test('revisao: corrige o texto de uma etapa e ve a questao com a resposta marcada', async ({ page }) => {
  await item(page, 'Ducto coletor (pendente)').click();
  await page.getByLabel('Texto').fill('Texto corrigido na revisão.');
  await page.getByRole('button', { name: 'Salvar sem aprovar' }).click();
  await expect(page.getByText('Alterações salvas')).toBeVisible();
  await page.goto('/atlas/rim/nefron');
  await page.getByRole('button', { name: /Ducto coletor/ }).click();
  await expect(page.getByText('Texto corrigido na revisão.')).toBeVisible();

  await page.goto('/admin/revisao/rim');
  await item(page, /Selecione na imagem: triângulo/).first().click();
  await expect(page.locator('polygon.certa')).toHaveAttribute('aria-label', 'Triângulo');
  await page.locator('polygon[aria-label="Estrela"]').click();
  await expect(page.locator('select[name=resposta] option:checked')).toHaveText('Estrela');
});
