// Testes do text field (D22 em docs/DOCS-PORTIFA.md): o CSS do pacote e a página da documentação.
// Rodar na raiz, depois de `npm run build`:
//   node --test "tests/portifa-docs/*.test.mjs"
// Os testes "Chromium" usam uma página montada só com tokens.css e text-field.css (o que um app importa) e a página de
// dist/. Procuram Playwright e Chromium na máquina (PLAYWRIGHT_DIR e CHROMIUM_PATH, ou os caches) e PULAM, com o
// motivo, se não os acharem.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const semBuild = !existsSync('dist') && 'rode npm run build antes';
const css = readFileSync('src/styles/components/text-field.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const DENSIDADES = ['comfortable', 'standard', 'compact'];

// ---------- estáticos ----------

test('CSS: todo var() existe em tokens.css ou é variável local; nenhuma cor literal; nada do Base UI', () => {
  const definidas = new Set([...`${tokens}\n${css}`.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const usadas = new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
  assert.deepEqual([...usadas].filter((v) => !definidas.has(v)), []);
  assert.deepEqual([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]).filter((v) => !v.startsWith('--_')), [], 'nenhum token novo');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch|oklab|lab|lch|color)a?\(/i);
  assert.doesNotMatch(css, /data-(invalid|disabled|focused|filled|dirty|touched|valid|pressed)\b/);
  assert.deepEqual([...new Set([...css.matchAll(/\[(data-[\w-]+)/g)].map((m) => m[1]))].sort(), ['data-tone', 'data-type']);
});

test('CSS: [hidden] vem depois de toda outra regra de display; o pacote exporta o arquivo', () => {
  const fim = css.indexOf('.uai-text-field[hidden], .uai-text-field [hidden] { display: none; }');
  assert.ok(fim > 0);
  const depois = css.slice(fim).replace('display: none', '');
  assert.doesNotMatch(depois, /display\s*:/);
  assert.doesNotMatch(css, /display\s*:[^;]*!important/);
  assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).exports['./components/text-field.css'], './src/styles/components/text-field.css');
});

test('HTML gerado: os seis exemplos, com rótulo, mensagem ligada, atributos do código e nomes do botão', { skip: semBuild }, () => {
  const html = readFileSync('dist/componentes/text-field/index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((v, i) => ids.indexOf(v) !== i), [], 'nenhum id repetido');
  const inputs = [...html.matchAll(/<input class="uai-text-field__input"[^>]*>/g)].map((m) => m[0]);
  assert.equal(inputs.length, 7, 'seis exemplos; o desativado tem dois campos');
  for (const i of inputs) {
    const id = /\sid="([^"]+)"/.exec(i)[1];
    assert.ok(html.includes(`<label class="uai-text-field__label" for="${id}">`), `${id}: label`);
    const msg = /aria-describedby="([^"]+)"/.exec(i)?.[1];
    if (msg) assert.ok(ids.includes(msg), `${id}: a mensagem existe`);
    if (/aria-invalid/.test(i)) assert.ok(html.includes(`id="${msg}" data-tone="error"`), `${id}: mensagem de erro`);
  }
  const codigos = inputs.filter((i) => /id="codigo/.test(i));
  assert.equal(codigos.length, 2);
  for (const c of codigos) for (const a of ['inputmode="numeric"', 'autocomplete="one-time-code"', 'maxlength="6"']) assert.ok(c.includes(a), a);
  for (const t of ['A senha precisa ter pelo menos 12 caracteres.', 'Use o código que apareceu para o Meu App.', 'Código incorreto ou vencido. Digite o código que aparece agora.']) assert.ok(html.includes(t), t);
  const botoes = [...html.matchAll(/<button class="uai-text-field__action"[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(botoes.map((b) => /aria-label="([^"]+)"/.exec(b)[1]), ['Mostrar senha', 'Mostrar nova senha', 'Mostrar senha']);
  for (const b of botoes) { assert.match(b, /type="button"/); assert.doesNotMatch(b, /aria-pressed/); }
  for (const t of ['readonly', 'aria-live="polite"', 'DM Sans 400 e 600', 'JetBrains Mono 400 e 700']) assert.ok(html.includes(t) || html.includes(t.replace(/"/g, '&quot;')), t);
});

// ---------- Chromium ----------

const achar = (candidatos) => candidatos.find((p) => p && existsSync(p));
const nos = (dir, filtro) => (existsSync(dir) ? readdirSync(dir).filter(filtro).map((n) => join(dir, n)) : []);
const pwDir = achar([process.env.PLAYWRIGHT_DIR, ...nos(join(homedir(), '.npm/_npx'), () => true).map((d) => join(d, 'node_modules/playwright'))]);
const chromePath = achar([
  process.env.CHROMIUM_PATH,
  ...nos(join(homedir(), '.cache/ms-playwright'), (n) => n.startsWith('chromium-')).map((d) => join(d, 'chrome-linux64/chrome')),
]);
const semNavegador = (!semBuild && !pwDir && 'playwright não encontrado (defina PLAYWRIGHT_DIR)') || (!semBuild && !chromePath && 'Chromium não encontrado (defina CHROMIUM_PATH)') || semBuild;

const icone = '<svg class="uai-text-field__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>';
const botao = (texto = 'Mostrar', attrs = '') => `<button class="uai-text-field__action" type="button" aria-label="${texto} senha" ${attrs}>${texto}</button>`;
const campo = (id, { attrs = '', antes = '', fim = '', msg = '', raiz = '' } = {}) => `<div class="uai-text-field" id="${id}" ${raiz}>
  <label class="uai-text-field__label" for="${id}-i">Campo</label>
  <div class="uai-text-field__field">${antes}<input class="uai-text-field__input" id="${id}-i" value="valor" ${attrs}>${fim}</div>${msg}
</div>`;
const erroMsg = '<p class="uai-text-field__message" data-tone="error"><svg class="uai-text-field__message-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L22 20H2z"/></svg><span>Erro no campo.</span></p>';
// Só tokens.css e text-field.css: o que um app importa.
const fixture = `<!doctype html><html lang="pt-BR" data-theme="light"><head><meta charset="utf-8"><title>t</title>
<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/text-field.css">
<style>body { margin: 24px; width: 320px; background: var(--ui-bg-page); } .uai-text-field { margin-bottom: 24px; }</style></head><body>
${campo('normal', { msg: '<p class="uai-text-field__message">Ajuda.</p>' })}
${campo('senha', { attrs: `type="password"`, fim: botao() })}
${campo('esconder', { fim: botao('Esconder') })}
${campo('erro', { attrs: 'aria-invalid="true"', fim: botao(), msg: erroMsg })}
${campo('icones', { attrs: 'aria-invalid="true"', antes: icone, fim: icone, msg: erroMsg })}
${campo('codigo', { raiz: 'data-type="code"', attrs: 'maxlength="6" placeholder="000000"' })}
${campo('off', { attrs: 'disabled', fim: botao('Mostrar', 'disabled') })}
${campo('aria', { attrs: 'aria-disabled="true" readonly', fim: botao('Mostrar', 'aria-disabled="true"') })}
</body></html>`;

let server, browser, base;
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.xml': 'application/xml' };
before(async () => {
  if (semNavegador) return;
  const extras = { '/fixture.html': fixture, '/tokens.css': tokens, '/text-field.css': readFileSync('src/styles/components/text-field.css', 'utf8') };
  server = createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (extras[p]) { res.writeHead(200, { 'content-type': tipos[extname(p)] }).end(extras[p]); return; }
    if (p.endsWith('/')) p += 'index.html';
    const f = join('dist', p);
    if (!existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': tipos[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}`;
  const { chromium } = await import(pathToFileURL(join(pwDir, 'index.mjs')).href);
  browser = await chromium.launch({ executablePath: chromePath });
});
after(async () => {
  await browser?.close();
  await new Promise((ok) => (server ? server.close(ok) : ok()));
});

const abrir = async (rota, opcoes = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 800, height: 1400 }, ...opcoes })).newPage();
  await page.goto(base + rota);
  return page;
};
const densidade = (page, d) => page.evaluate((v) => { document.documentElement.dataset.density = v; }, d);
const caixa = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);
const estilo = (page, sel, props, pseudo) => page.evaluate(([s, ps, pe]) => { const c = getComputedStyle(document.querySelector(s), pe); return Object.fromEntries(ps.map((p) => [p, c[p]])); }, [sel, props, pseudo]);
const cor = (page, token) => page.evaluate((t) => { const e = document.createElement('i'); e.style.color = `var(${t})`; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; }, token);
/** Pontos do primeiro ao último pixel inteiro da caixa, com as bordas (o mouse anda em pixels inteiros). */
const pontos = (c, nx = 9, ny = 5) => {
  const passo = (ini, tam, n) => { const a = Math.ceil(ini); const z = Math.ceil(ini + tam) - 1; return Array.from({ length: n }, (_, i) => Math.round(a + (i * (z - a)) / (n - 1))); };
  return passo(c.x, c.w, nx).flatMap((x) => passo(c.y, c.h, ny).map((y) => [x, y]));
};

test('Chromium: altura do campo, largura do botão (mínimo de 44px) e área de toque por clique real nas três densidades', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  const alturas = { comfortable: 54, standard: 46, compact: 44 };
  for (const d of DENSIDADES) {
    await densidade(page, d);
    for (const id of ['senha', 'esconder', 'erro']) {
      const f = await caixa(page, `#${id} .uai-text-field__field`);
      const b = await caixa(page, `#${id} .uai-text-field__action`);
      assert.equal(f.h, alturas[d], `${d} ${id}: altura`);
      assert.ok(b.w >= 44, `${d} ${id}: botão com ${b.w}px`);
      assert.equal(b.r, f.r - 2, `${d} ${id}: encosta na borda do fim`);
      // Área de toque = botão mais a borda do campo (em cima, embaixo e no fim).
      const alvo = { x: b.x, y: f.y, w: f.r - b.x, h: f.h };
      assert.ok(alvo.w >= 44 && alvo.h >= 44, `${d} ${id}: ${alvo.w} × ${alvo.h}`);
      await page.evaluate((s) => { window.cliques = 0; document.querySelector(s).onclick = () => { window.cliques += 1; }; }, `#${id} .uai-text-field__action`);
      const ps = pontos(alvo);
      for (const [x, y] of ps) await page.mouse.click(x, y);
      assert.equal(await page.evaluate(() => window.cliques), ps.length, `${d} ${id}: todo ponto da área clica no botão`);
      console.log(`${d.padEnd(11)} ${id.padEnd(8)} campo ${f.h}px | botão ${b.w.toFixed(1)} × ${b.h}px | toque ${alvo.w.toFixed(1)} × ${alvo.h}px, ${ps.length}/${ps.length} cliques`);
    }
    await page.evaluate(() => { const b = document.querySelector('#senha .uai-text-field__action'); b.textContent = 'X'; });
    assert.equal((await caixa(page, '#senha .uai-text-field__action')).w, 44, `${d}: mínimo de 44px com texto curto`);
    await page.evaluate(() => { document.querySelector('#senha .uai-text-field__action').textContent = 'Mostrar'; });
  }
});

test('Chromium: clicar em qualquer ponto da caixa, fora do botão, foca o input, também com erro e com ícones', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  // A cada clique: tira o foco antes de ele agir e anota quem ficou com o foco depois.
  await page.evaluate(() => {
    window.registro = [];
    addEventListener('mousedown', () => document.activeElement.blur(), true);
    addEventListener('click', (e) => window.registro.push(`${document.activeElement.id}@${e.clientX},${e.clientY}`), true);
  });
  for (const d of DENSIDADES) {
    await densidade(page, d);
    for (const id of ['normal', 'senha', 'erro', 'icones']) {
      const f = await caixa(page, `#${id} .uai-text-field__field`);
      const b = await page.$(`#${id} .uai-text-field__action`) ? await caixa(page, `#${id} .uai-text-field__action`) : { x: f.r };
      let n = 0;
      for (const [x, y] of pontos({ ...f, w: b.x - f.x }, 13, 7)) {
        await page.mouse.click(x, y);
        n += 1;
      }
      const focos = await page.evaluate(() => window.registro.splice(0));
      assert.equal(focos.length, n, `${d} ${id}: todos os cliques chegaram`);
      assert.deepEqual(focos.filter((v) => !v.startsWith(`${id}-i@`)), [], `${d} ${id}: cliques que não focaram o input`);
    }
  }
  assert.equal((await estilo(page, '#erro .uai-text-field__field', ['pointerEvents'], '::after')).pointerEvents, 'none');
});

test('Chromium: com erro, a linha interna aparece inteira, por cima do fundo de hover do botão; digitar e clicar funcionam', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  for (const tema of ['light', 'dark']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    const b = await caixa(page, '#erro .uai-text-field__action');
    const f = await caixa(page, '#erro .uai-text-field__field');
    await page.mouse.move(b.x + b.w / 2, b.y + b.h / 2);
    await page.waitForTimeout(250);
    const erro = await cor(page, '--text-field-border-error');
    assert.equal((await estilo(page, '#erro .uai-text-field__action', ['backgroundColor'])).backgroundColor, await cor(page, '--interface-function-ghost-action-background'), 'o botão está em hover');
    const png = (await page.screenshot({ clip: { x: f.x, y: f.y, width: f.w, height: f.h } })).toString('base64');
    const px = await page.evaluate(async ([src, pts]) => {
      const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0);
      return pts.map(([x, y]) => { const [r, g, bl] = c.getImageData(x, y, 1, 1).data; return `rgb(${r}, ${g}, ${bl})`; });
    }, [png, [0, 1, 2, 3].flatMap((n) => [[f.w - 1 - n, f.h / 2], [f.w - 20, n], [f.w - 20, f.h - 1 - n], [n, f.h / 2]])]);
    const ctx = await page.evaluate((v) => { const c = new OffscreenCanvas(1, 1).getContext('2d'); c.fillStyle = v; c.fillRect(0, 0, 1, 1); const [r, g, b2] = c.getImageData(0, 0, 1, 1).data; return `rgb(${r}, ${g}, ${b2})`; }, erro);
    assert.deepEqual([...new Set(px)], [ctx], `${tema}: 4px de borda nos quatro lados`);
  }
  await page.click('#erro-i');
  await page.keyboard.press('End');
  await page.keyboard.type('123');
  assert.equal(await page.inputValue('#erro-i'), 'valor123');
});

test('Chromium: [hidden] esconde a raiz, a mensagem, o botão, os ícones e o resto, em qualquer estado e em alto contraste', { skip: semNavegador }, async () => {
  for (const forcedColors of ['none', 'active']) {
    const page = await abrir('/fixture.html', { forcedColors });
    const r = await page.evaluate(() => {
      const todos = [...document.querySelectorAll('.uai-text-field, .uai-text-field__label, .uai-text-field__field, .uai-text-field__icon, .uai-text-field__input, .uai-text-field__action, .uai-text-field__message, .uai-text-field__message-icon, .uai-text-field__message > span')];
      const falhas = [];
      for (const e of todos) {
        e.hidden = true; e.setAttribute('hidden', '');
        if (getComputedStyle(e).display !== 'none' || e.getClientRects().length) falhas.push(`${e.closest('.uai-text-field').id} ${e.getAttribute('class')}`);
        e.removeAttribute('hidden');
      }
      return { n: todos.length, falhas };
    });
    console.log(`[hidden] em ${r.n} elementos (forced-colors: ${forcedColors})`);
    assert.deepEqual(r.falhas, []);
    // Sem o ícone e sem o botão, o input volta a ocupar o espaço deles.
    await page.evaluate(() => document.querySelectorAll('#icones .uai-text-field__icon, #senha .uai-text-field__action').forEach((e) => e.setAttribute('hidden', '')));
    const pad = await estilo(page, '#icones-i', ['paddingLeft', 'paddingRight']);
    assert.deepEqual(pad, { paddingLeft: '16px', paddingRight: '16px' });
    assert.equal((await caixa(page, '#senha-i')).w, (await caixa(page, '#senha .uai-text-field__field')).w);
  }
});

test('Chromium: foco, erro com foco e foco do botão (o campo não mostra o anel dele)', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  const anel = async (sel) => { await page.waitForTimeout(150); return estilo(page, sel, ['outlineStyle', 'outlineWidth', 'outlineOffset', 'borderTopColor']); };
  await page.focus('#normal-i');
  assert.deepEqual(await anel('#normal .uai-text-field__field'), { outlineStyle: 'solid', outlineWidth: '2px', outlineOffset: '2px', borderTopColor: await cor(page, '--text-field-border-focus') });
  assert.equal((await anel('#normal-i')).outlineStyle, 'none', 'um anel só');
  await page.focus('#erro-i');
  assert.deepEqual(await anel('#erro .uai-text-field__field'), { outlineStyle: 'solid', outlineWidth: '2px', outlineOffset: '2px', borderTopColor: await cor(page, '--text-field-border-error') });
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.className), 'uai-text-field__action');
  const b = await anel('#erro .uai-text-field__action');
  assert.deepEqual([b.outlineStyle, b.outlineWidth, b.outlineOffset], ['solid', '2px', '-4px'], 'anel por dentro');
  assert.equal((await anel('#erro .uai-text-field__field')).outlineStyle, 'none');
});

test('Chromium: desativado (disabled e aria-disabled), código, ícones, e texto que nunca passa sob o botão', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  for (const id of ['off', 'aria']) {
    await page.hover(`#${id} .uai-text-field__action`, { force: true });
    await page.waitForTimeout(150);
    assert.deepEqual(await estilo(page, `#${id} .uai-text-field__field`, ['color', 'backgroundColor', 'borderTopColor']), { color: await cor(page, '--text-field-disabled-txtOn'), backgroundColor: await cor(page, '--text-field-disabled-background'), borderTopColor: await cor(page, '--text-field-disabled-border') }, id);
    assert.deepEqual(await estilo(page, `#${id} .uai-text-field__action`, ['color', 'backgroundColor']), { color: await cor(page, '--text-field-disabled-txtOn'), backgroundColor: 'rgba(0, 0, 0, 0)' }, `${id}: botão`);
  }
  const c = await estilo(page, '#codigo-i', ['fontFamily', 'fontWeight', 'letterSpacing', 'textTransform']);
  assert.deepEqual(c, { fontFamily: '"JetBrains Mono", monospace', fontWeight: '400', letterSpacing: '4px', textTransform: 'none' });
  assert.equal((await estilo(page, '#codigo-i', ['letterSpacing'], '::placeholder')).letterSpacing, '4px');
  for (const d of DENSIDADES) {
    await densidade(page, d);
    const r = await page.evaluate(() => {
      const fim = (s) => { const e = document.querySelector(s); const k = getComputedStyle(e); return e.getBoundingClientRect().right - parseFloat(k.paddingRight) - parseFloat(k.borderRightWidth); };
      const ini = (s) => { const e = document.querySelector(s); const k = getComputedStyle(e); return e.getBoundingClientRect().left + parseFloat(k.paddingLeft) + parseFloat(k.borderLeftWidth); };
      const [a, z] = [...document.querySelectorAll('#icones .uai-text-field__icon')].map((e) => e.getBoundingClientRect());
      return { botao: document.querySelector('#esconder .uai-text-field__action').getBoundingClientRect().left - fim('#esconder-i'), inicio: ini('#icones-i') - a.right, final: z.left - fim('#icones-i'), fonte: parseFloat(getComputedStyle(document.querySelector('#normal-i')).fontSize) };
    });
    const esperado = d === 'comfortable' ? { botao: 16, inicio: 12, final: 12, fonte: 18 } : { botao: 12, inicio: 8, final: 8, fonte: 16 };
    assert.deepEqual(r, esperado, d);
  }
});

test('Chromium: o preenchimento automático mantém o fundo e a cor do tema, no claro e no escuro', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#normal-i' });
  await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] });
  assert.equal(await page.evaluate(() => document.querySelector('#normal-i').matches(':autofill')), true);
  for (const tema of ['light', 'dark']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    await page.waitForTimeout(150);
    const s = await estilo(page, '#normal-i', ['boxShadow', 'webkitTextFillColor']);
    assert.ok(s.boxShadow.startsWith(await cor(page, '--text-field-background')) && s.boxShadow.endsWith('inset'), `${tema}: ${s.boxShadow}`);
    assert.equal(s.webkitTextFillColor, await cor(page, '--text-field-txtOn'), tema);
    const f = await caixa(page, '#normal .uai-text-field__field');
    const alvo = await page.screenshot({ clip: { x: f.x, y: f.y, width: f.w, height: f.h } });
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
    const sem = await page.screenshot({ clip: { x: f.x, y: f.y, width: f.w, height: f.h } });
    assert.ok(alvo.equals(sem), `${tema}: a imagem é igual com e sem preenchimento automático`);
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] });
  }
});

test('Chromium: em alto contraste, erro (borda dupla) e desativado (GrayText) continuam distintos do normal', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html', { forcedColors: 'active' });
  const sis = (k) => page.evaluate((v) => { const e = document.createElement('i'); e.style.cssText = `forced-color-adjust:none;color:${v}`; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; }, k);
  const borda = async (id) => (await estilo(page, `#${id} .uai-text-field__field`, ['borderTopColor'])).borderTopColor;
  const interna = async (id) => (await estilo(page, `#${id} .uai-text-field__field`, ['content', 'borderTopWidth'], '::after'));
  assert.equal(await borda('normal'), await sis('CanvasText'));
  assert.equal(await borda('erro'), await sis('CanvasText'));
  assert.equal(await borda('off'), await sis('GrayText'));
  assert.equal(await borda('aria'), await sis('GrayText'));
  assert.notEqual(await sis('GrayText'), await sis('CanvasText'));
  assert.deepEqual(await interna('erro'), { content: '""', borderTopWidth: '2px' });
  assert.equal((await interna('normal')).content, 'none');
  assert.equal((await estilo(page, '#normal-i', ['borderTopColor'])).borderTopColor, 'rgba(0, 0, 0, 0)', 'a borda do input segue transparente');
  await page.focus('#normal-i');
  await page.waitForTimeout(150);
  assert.equal((await estilo(page, '#normal .uai-text-field__field', ['outlineColor'])).outlineColor, await sis('Highlight'));
});

test('Chromium: sem transição com prefers-reduced-motion', { skip: semNavegador }, async () => {
  const page = await abrir('/fixture.html', { reducedMotion: 'reduce' });
  for (const s of ['.uai-text-field__field', '.uai-text-field__action']) assert.equal((await estilo(page, s, ['transitionProperty'])).transitionProperty, 'none', s);
});

test('Chromium: Mostrar / Esconder na página, com Enter, Espaço e mouse: type, texto e aria-label trocam juntos; valor e foco ficam', { skip: semNavegador }, async () => {
  const page = await abrir('/componentes/text-field/');
  const ler = (id) => page.evaluate((i) => { const e = document.getElementById(i); const b = e.parentElement.querySelector('button'); return [e.type, e.value, b.textContent, b.getAttribute('aria-label'), document.activeElement === b]; }, id);
  await page.focus('#nova-senha');
  await page.keyboard.press('Tab');
  assert.deepEqual(await ler('nova-senha'), ['password', 'exemplo', 'Mostrar', 'Mostrar nova senha', true]);
  await page.keyboard.press('Enter');
  assert.deepEqual(await ler('nova-senha'), ['text', 'exemplo', 'Esconder', 'Esconder nova senha', true]);
  await page.keyboard.press('Space');
  assert.deepEqual(await ler('nova-senha'), ['password', 'exemplo', 'Mostrar', 'Mostrar nova senha', true]);
  await page.click('#nova-senha ~ button');
  assert.deepEqual(await ler('nova-senha'), ['text', 'exemplo', 'Esconder', 'Esconder nova senha', true]);
  await page.click('#senha ~ button');
  assert.deepEqual(await ler('senha'), ['text', 'exemplo1234', 'Esconder', 'Esconder senha', true]);
});

test('Chromium: na página, a moldura não troca o anel do text field: um só, na caixa ou por dentro do botão', { skip: semNavegador }, async () => {
  const page = await abrir('/componentes/text-field/');
  const anel = async (sel) => Object.values(await estilo(page, sel, ['outlineStyle', 'outlineOffset']));
  await page.focus('#nova-senha');
  assert.equal((await anel('#nova-senha'))[0], 'none');
  assert.deepEqual(await anel('.uai-text-field__field:has(#nova-senha)'), ['solid', '2px']);
  await page.keyboard.press('Tab');
  assert.deepEqual(await anel('#nova-senha ~ button'), ['solid', '-4px']);
  assert.equal((await anel('.uai-text-field__field:has(#nova-senha)'))[0], 'none');
  await page.focus('[data-copy]');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid', 'o resto da moldura segue com anel');
});

test('Chromium: a 320px, com texto a 200% e com o espaçamento da WCAG 1.4.12, nada sai do campo nem rola na horizontal', { skip: semNavegador }, async () => {
  const casos = { normal: '', 'texto a 200%': 'html{font-size:200% !important}', '1.4.12': '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}' };
  for (const [nome, extra] of Object.entries(casos)) {
    for (const d of DENSIDADES) {
      const page = await abrir('/fixture.html', { viewport: { width: 320, height: 900 } });
      await densidade(page, d);
      await page.addStyleTag({ content: `body{margin:0 !important;width:auto !important}${extra}` });
      await page.evaluate(() => { const b = document.querySelector('#senha .uai-text-field__action'); b.textContent = 'Esconder'; });
      const r = await page.evaluate(() => {
        const f = document.querySelector('#senha .uai-text-field__field').getBoundingClientRect();
        const b = document.querySelector('#senha .uai-text-field__action');
        const t = document.createRange(); t.selectNodeContents(b); const texto = t.getBoundingClientRect(); const cb = b.getBoundingClientRect();
        const i = document.querySelector('#senha-i'); const k = getComputedStyle(i);
        return { hs: document.documentElement.scrollWidth - document.documentElement.clientWidth, campo: f.width, botao: b.getBoundingClientRect().width, cabe: texto.left >= cb.left && texto.right <= cb.right && texto.top >= cb.top && texto.bottom <= cb.bottom, dentro: b.getBoundingClientRect().right <= f.right, livre: i.clientWidth - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight) };
      });
      console.log(`320px, ${nome.padEnd(12)} ${d.padEnd(11)} campo ${r.campo} | botão ${r.botao.toFixed(1)} | livre para digitar ${r.livre.toFixed(1)}px`);
      assert.ok(r.hs === 0 && r.cabe && r.dentro && r.livre >= 44, `${nome} ${d}: ${JSON.stringify(r)}`);
      await page.context().close();
    }
  }
});
