// Confere se cada tela cabe nos iPhones mais usados, sem rolar (decisão de 23/12/2026).
// RAPIDO=1 confere só os tamanhos mais apertados de cada tipo; sem ele, os 18.
// Uso: node scripts/conferir-telas.js <pasta do build web>. Precisa do Playwright com Chromium.
const http = require('http');
const fs = require('fs');
const path = require('path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Falta o Playwright para conferir as telas: npm i -g playwright && npx playwright install chromium');
  process.exit(1);
}

// [aparelhos, largura, altura visível, área segura de cima, de baixo]
// Safari: altura que sobra com as barras do navegador. Ícone: tela cheia, pela Tela de Início.
const TELAS = [
  ['12, 13, 14 · Safari', 390, 664, 0, 0],
  ['16e, 17e · Safari', 390, 651, 0, 0],
  ['14 Pro, 15, 16 · Safari', 393, 659, 0, 0],
  ['16 Pro, 17, 17 Pro · Safari', 402, 681, 0, 0],
  ['11, XR · Safari', 414, 715, 0, 0],
  ['Air · Safari', 420, 719, 0, 0],
  ['Plus, 15 Pro Max · Safari', 430, 739, 0, 0],
  ['16 e 17 Pro Max · Safari', 440, 763, 0, 0],
  ['X, 11 Pro, minis · Safari', 375, 629, 0, 0],
  ['12, 13, 14, 16e, 17e · ícone', 390, 844, 47, 34],
  ['14 Pro, 15, 16 · ícone', 393, 852, 59, 34],
  ['16 Pro, 17, 17 Pro · ícone', 402, 874, 62, 34],
  ['11, XR · ícone', 414, 896, 48, 34],
  ['Air · ícone', 420, 912, 68, 34],
  ['Plus, 15 Pro Max · ícone', 430, 932, 59, 34],
  ['16 e 17 Pro Max · ícone', 440, 956, 62, 34],
  ['X, 11 Pro, minis · ícone', 375, 812, 50, 34],
  ['SE, 8 · ícone', 375, 667, 20, 0],
];
const APERTADAS = ['X, 11 Pro, minis · Safari', '16e, 17e · Safari', '16 Pro, 17, 17 Pro · Safari', 'X, 11 Pro, minis · ícone', '16 Pro, 17, 17 Pro · ícone', 'SE, 8 · ícone'];
const fotos = process.env.FOTOS; // pasta para guardar as imagens, se quiser olhar

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
function servir(pasta) {
  return new Promise((pronto) => {
    const s = http.createServer((q, r) => {
      let f = path.join(pasta, decodeURIComponent(q.url.split('?')[0]).replace(/^\/app-rumo/, ''));
      if (!f.startsWith(pasta) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(pasta, 'index.html');
      r.setHeader('content-type', TIPOS[path.extname(f)] ?? 'application/octet-stream');
      fs.createReadStream(f).pipe(r);
    });
    s.listen(0, '127.0.0.1', () => pronto(s));
  });
}

// Um WAV com intro, builds, drops e break, para a tela de importar.
function musica() {
  const taxa = 8000;
  const partes = [3, 12, 4, 25, 3, 12, 25, 4].flatMap((v) => Array(24 * taxa).fill(v * 1000));
  const b = Buffer.alloc(44 + partes.length * 2);
  b.write('RIFF', 0);
  b.write('WAVEfmt ', 8);
  [16, 0x10001, taxa, taxa * 2, 0x100002].forEach((v, i) => b.writeUInt32LE(v, 16 + i * 4));
  b.write('data', 36);
  b.writeUInt32LE(partes.length * 2, 40);
  partes.forEach((v, i) => b.writeInt16LE(i % 2 ? v : -v, 44 + i * 2));
  return b;
}

// Quanto a tela visível passa do tamanho, para baixo e para o lado.
const medir = () => {
  let y = 0;
  let x = 0;
  const meio = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  for (const e of document.querySelectorAll('*')) {
    if (e.tagName === 'TEXTAREA' || !meio || !e.contains(meio) || !/auto|scroll/.test(getComputedStyle(e).overflowY)) continue;
    y = Math.max(y, e.scrollHeight - e.clientHeight);
    x = Math.max(x, e.scrollWidth - e.clientWidth);
  }
  return { y, x };
};

async function percorrer(navegador, url, [nome, width, height, top, bottom]) {
  const ctx = await navegador.newContext({ viewport: { width, height }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', hasTouch: true, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  await (await ctx.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom } });
  await p.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  const falhas = [];
  let n = 0;
  const alvo = (papel, t) => p.getByRole(papel, { name: t }).filter({ visible: true }).last();
  const espera = (ms = 350) => p.waitForTimeout(ms);
  const tocar = async (t, papel = 'button') => {
    await alvo(papel, t).click();
    await espera();
  };
  const ver = async (tela) => {
    await espera(250);
    const m = await p.evaluate(medir);
    n++;
    if (m.y > 0 || m.x > 0) falhas.push(`${tela}: passa ${m.y} para baixo, ${m.x} para o lado`);
    if (fotos) await p.screenshot({ path: path.join(fotos, `${width}x${height}-${String(n).padStart(3, '0')}-${tela}.png`) });
  };
  const ir = async (rota) => {
    await p.goto(url + rota);
    await espera(1500);
  };
  const nova = async (track, entrega) => {
    await alvo('textbox', 'Nome da track').fill(track);
    await tocar('Continuar');
    if (entrega) await tocar(entrega, 'radio');
  };

  await ir('');
  await ver('inicio');
  await tocar('Importar uma que já comecei');
  await ver('importar');
  const [seletor] = await Promise.all([p.waitForEvent('filechooser'), alvo('button', 'Escolher o áudio').click()]);
  await seletor.setFiles({ name: 'uma track com nome bem comprido_v0.1.wav', mimeType: 'audio/wav', buffer: musica() });
  await alvo('radio', 'Mixagem').click();
  await ver('importada');
  await tocar(/^Continuar em 5/);
  await ver('importada-nome');
  await ir('');
  await tocar('Importar uma que já comecei');
  await tocar('Voltar');
  await tocar('Começar uma track');
  await ver('nova-1');
  await nova('Uma track com nome bem comprido');
  await ver('nova-2');
  await tocar(/Não sabe/);
  await ver('diagnostico');
  await tocar('Voltar');
  await tocar(/^Começar em/);

  for (let i = 1; i <= 10; i++) {
    await ver(`hoje-${i}`);
    await tocar('Ver os passos');
    await ver(`passos-${i}`);
    await tocar('Dicas', 'radio');
    await ver(`dicas-${i}`);
    if (i === 1) {
      await tocar('Sua lista', 'radio');
      await ver('lista');
      await tocar('Travei');
      await ver('travei');
      await tocar('Voltar');
    }
    await tocar('Voltar');
    await tocar(/^Começar 25/);
    for (let k = 0; k < 7; k++) {
      await ver(`bloco-${i}-passo-${k + 1}`);
      const seguinte = alvo('button', 'Próximo passo');
      if (await seguinte.isDisabled()) break;
      await seguinte.click();
    }
    await tocar('Terminei');
    if (i === 1) {
      await ver('esta-pronto');
      await tocar(/^Ainda não/);
      await ver('onde-parei');
      await alvo('textbox', 'Onde você parou').fill('Falta o fill antes do segundo drop, acertar o volume do hook e escolher outro som de clap para o final do break inteiro');
      await tocar('Salvar e sair');
      await ver('hoje-com-anotacao');
      await tocar(/^Começar 25/);
      await tocar('Terminei');
    }
    await tocar('Sim, está pronto');
    if (i < 10) {
      await ver(`entrega-${i}-feita`);
      await tocar(/^Ir para a entrega/);
    }
  }
  await ver('tudo-feito');
  await tocar('A track está no ar');
  await ver('conquistas');
  await tocar('Níveis', 'radio');
  await ver('conquistas-niveis');
  await tocar('No ar', 'radio');
  await ver('conquistas-no-ar');
  await tocar('Voltar');
  await ver('no-ar');

  // Várias tracks, bloco aberto em outra, prazo vencido e volta depois de dias.
  await tocar('Começar outra track');
  await nova('Arranjo que não acaba', /^3, /);
  await tocar(/^Começar em/);
  for (let d = 2; d <= 12; d++) {
    await p.clock.setSystemTime(new Date(Date.UTC(2026, 11, d, 12)));
    await tocar(/^Dia difícil/);
    if (d === 2) await ver('dia-dificil');
    await tocar('Terminei');
    await tocar('Fiz o dia difícil');
  }
  await p.clock.setSystemTime(new Date(Date.UTC(2026, 11, 13, 12)));
  await ir('hoje');
  await ver('hoje-prazo');
  await tocar(/^Começar 25/);
  await tocar('Voltar ao Hoje');
  await ver('hoje-bloco-aberto');
  for (const t of ['Terceira', 'Quarta']) {
    await tocar('Tracks', 'tab');
    await tocar('Nova track');
    await nova(t);
    await tocar(/^Começar em/);
  }
  await ver('hoje-bloco-de-outra');
  await tocar('Tracks', 'tab');
  await ver('tracks');
  await tocar('Nova track');
  await ver('qual-guardar');
  await tocar('Voltar');
  await tocar('Opções de Terceira');
  await ver('opcoes');
  await ir('');
  await ver('boas-vindas');
  await p.clock.setSystemTime(new Date(Date.UTC(2026, 11, 20, 12)));
  await ir('tracks');
  await tocar(/^Arranjo/);
  await ir('boas-vindas');
  await ver('volta-depois-de-dias');
  await ir('hoje');
  await ver('hoje-volta');
  for (const r of ['menu', 'guia', 'estudio', 'trilha', 'mapa', 'automacao', 'copia', 'problemas']) {
    await ir(r);
    await ver(r);
  }
  for (let i = 1; i <= 3; i++) {
    await alvo('textbox', 'Novo problema, com o minuto').fill(`${i}:32, o hook está alto demais e o clap some quando entra o segundo drop da música`);
    await tocar('Anotar');
  }
  await ver('problemas-com-lista');
  await ir('hoje');
  await tocar(/^(Começar 25|Voltar ao bloco)/);
  await p.clock.runFor(26 * 60 * 1000);
  await ver('fim-do-tempo');
  await ctx.close();
  return { nome, telas: n, falhas };
}

(async () => {
  const pasta = path.resolve(process.argv[2] ?? '');
  if (!fs.existsSync(path.join(pasta, 'index.html'))) {
    console.error('Diga a pasta do build web: node scripts/conferir-telas.js <pasta>');
    process.exit(1);
  }
  const servidor = await servir(pasta);
  const url = `http://127.0.0.1:${servidor.address().port}/app-rumo/`;
  const navegador = await chromium.launch();
  const fila = TELAS.filter(([nome]) => (!process.env.SO || nome.includes(process.env.SO)) && (!process.env.RAPIDO || APERTADAS.includes(nome)));
  let ruim = false;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let t = fila.shift(); t; t = fila.shift()) {
        const r = await percorrer(navegador, url, t).catch((e) => ({ nome: t[0], telas: 0, falhas: [`parou no meio: ${e.message.split('\n')[0]} ${/name: .*/.exec(e.message)?.[0] ?? ''}${(e.message.match(/getByRole.*/) ?? [''])[0]}`] }));
        if (r.falhas.length) ruim = true;
        console.log(`${r.falhas.length ? 'NÃO CABE' : 'cabe    '} ${r.nome} (${t[1]} × ${t[2]}, ${r.telas} telas)`);
        r.falhas.forEach((f) => console.log(`           ${f}`));
      }
    }),
  );
  await navegador.close();
  servidor.close();
  process.exit(ruim ? 1 : 0);
})();
