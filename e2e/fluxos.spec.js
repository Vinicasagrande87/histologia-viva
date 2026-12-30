const { test, expect } = require('@playwright/test');

const SENHA = 'histologia123';

async function entrar(page, email, senha = SENHA) {
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(senha);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
}

// Janela separada, com os proprios cookies
async function outraPessoa(browser) {
  return (await browser.newContext()).newPage();
}

test('cadastro nao da acesso; administrador libera e depois revoga', async ({ page, browser }) => {
  await page.goto('/cadastro');
  await page.getByLabel('Nome').fill('Zilda Teste');
  await page.getByLabel('E-mail').fill('zilda@teste.com');
  await page.getByLabel(/^Senha/).fill('senha-da-zilda');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Sem acesso', { exact: true })).toBeVisible();
  await page.goto('/atlas');
  await expect(page.getByText('Você ainda não tem acesso vigente ao atlas')).toBeVisible();

  const adm = await outraPessoa(browser);
  adm.on('dialog', (d) => d.accept());
  await entrar(adm, 'admin@exemplo.com');
  await adm.getByRole('link', { name: 'Participantes', exact: true }).click();
  await adm.getByLabel('Buscar').fill('zilda');
  await adm.getByRole('button', { name: 'Buscar' }).click();
  await adm.getByRole('link', { name: 'Zilda Teste' }).click();
  await adm.getByLabel('Liberar pelo plano').selectOption({ label: 'Mensal (exemplo)' });
  await expect(adm.getByLabel(/Último dia/)).not.toHaveValue(''); // sugerido pela duracao do plano
  await adm.getByRole('button', { name: 'Liberar acesso' }).click();
  await expect(adm.getByText('Acesso liberado.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('link', { name: 'Rim' })).toBeVisible();

  await adm.getByRole('button', { name: 'Revogar' }).click();
  await expect(adm.getByText('Acesso revogado.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Você ainda não tem acesso vigente ao atlas')).toBeVisible();

  await adm.getByRole('link', { name: 'Histórico' }).click();
  await expect(adm.getByRole('row', { name: /Revogou o acesso.*Zilda Teste/ })).toBeVisible();
});

test('pre-cadastro: a pessoa cria a senha pelo convite e ve o plano autorizado', async ({ page, browser }) => {
  await entrar(page, 'admin@exemplo.com');
  await page.goto('/admin/participantes');
  await page.getByRole('button', { name: 'Pré-cadastrar em lote' }).click();
  await page.getByLabel(/Uma pessoa por linha/).fill('Igor Teste; igor@teste.com; Escola\nAna Repetida; ana@exemplo.com');
  await page.getByLabel('Já autorizar o plano').selectOption({ label: 'Semestral (exemplo)' });
  await page.getByRole('button', { name: 'Pré-cadastrar', exact: true }).last().click();
  await expect(page.getByText('Já existe um cadastro com este e-mail')).toBeVisible();
  const link = await page.locator('code').innerText();

  const igor = await outraPessoa(browser);
  await igor.goto(link);
  await igor.getByLabel(/Nova senha/).fill('senha-do-igor');
  await igor.getByRole('button', { name: 'Salvar e entrar' }).click();
  await expect(igor.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
  await expect(igor.getByText('Semestral (exemplo)')).toBeVisible();
  await expect(igor.getByRole('button', { name: 'Contratar' })).toBeDisabled();
});

test('participante nao abre a administracao e sair encerra a sessao', async ({ page }) => {
  await entrar(page, 'bento@exemplo.com');
  await page.goto('/admin/planos');
  await expect(page).toHaveURL(/\/conta$/);
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/\/entrar/);
  await page.goto('/conta');
  await expect(page).toHaveURL(/\/entrar\?voltar=/);
});

test('administrador cria e edita um plano', async ({ page }) => {
  await entrar(page, 'admin@exemplo.com');
  await page.goto('/admin/planos');
  await page.getByLabel('Nome').fill('Anual teste');
  await page.getByLabel('Preço (R$)').fill('299,90');
  await page.getByLabel(/Duração/).fill('365');
  await page.getByRole('button', { name: 'Criar plano' }).click();
  const linha = page.getByRole('row', { name: /Anual teste/ });
  await expect(linha).toContainText('299,90');
  await linha.getByRole('button', { name: 'Editar' }).click();
  await expect(page.getByLabel('Preço (R$)')).toHaveValue('299,90'); // formulario carregado
  await page.getByLabel('Preço (R$)').fill('250');
  await page.getByRole('button', { name: 'Salvar plano' }).click();
  await expect(linha).toContainText('250,00');
});

test('participante edita os dados e troca a senha', async ({ page }) => {
  await entrar(page, 'carla@exemplo.com');
  await page.getByLabel(/Instituição/).fill('Nova Escola');
  await page.getByRole('button', { name: 'Salvar dados' }).click();
  await expect(page.getByText('Dados salvos.')).toBeVisible();
  await page.getByLabel('Senha atual').fill(SENHA);
  await page.getByLabel(/Nova senha/).fill('senha-nova-carla');
  await page.getByRole('button', { name: 'Trocar senha' }).click();
  await expect(page.getByText(/Senha alterada/)).toBeVisible();
  await expect(page.getByLabel('Senha atual')).toHaveValue('');
});

// Todas as telas abrem sem erro no console e sem rolagem lateral, no computador e no celular.
// Com FOTOS=<pasta> tambem salva a imagem de cada uma.
for (const [nome, largura] of [['computador', 1280], ['celular', 375]]) {
  test(`telas em ${nome}`, async ({ page }) => {
    const erros = [];
    page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    page.on('pageerror', (e) => erros.push(e.message));
    await page.setViewportSize({ width: largura, height: 800 });
    const conferir = async (rota) => {
      await page.goto(rota);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `rolagem lateral em ${rota}`).toBe(true);
      if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/${nome}${rota.replaceAll('/', '-')}.png`, fullPage: true });
    };
    for (const rota of ['/', '/entrar', '/cadastro', '/convite/x']) await conferir(rota);
    await entrar(page, 'admin@exemplo.com');
    for (const rota of ['/admin', '/admin/revisao', '/admin/revisao/rim', '/admin/participantes', '/admin/participantes/2', '/admin/planos', '/admin/pedidos', '/admin/pagamentos', '/admin/historico', '/atlas', '/atlas/rim', '/atlas/rim/ultraestrutura', '/atlas/rim/nefron', '/atlas/rim/pratica']) await conferir(rota);
    await page.getByRole('button', { name: 'Sair' }).click();
    await entrar(page, 'ana@exemplo.com');
    await conferir('/conta');
    expect(erros).toEqual([]);
  });
}
