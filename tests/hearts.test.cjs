const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '..', 'js', 'js.js'), 'utf8');

function montarPagina() {
  const coracoes = [];
  const intervalos = new Map();
  const remocoes = [];
  let proximoId = 0;
  const botao = {
    textContent: 'Soltar Corações!',
    addEventListener(event, handler) { this[event] = handler; },
  };
  const document = {
    hidden: false,
    getElementById: () => botao,
    createElement: () => ({ style: {}, remove() { this.removido = true; } }),
    body: { appendChild: coracao => coracoes.push(coracao) },
  };
  runInNewContext(source, {
    document,
    window: { innerWidth: 320 },
    setInterval(handler, delay) {
      const id = ++proximoId;
      intervalos.set(id, { handler, delay });
      return id;
    },
    clearInterval: id => intervalos.delete(id),
    setTimeout: (handler, delay) => remocoes.push({ handler, delay }),
  });
  return { botao, document, intervalos, remocoes, coracoes };
}

test('cria corações decorativos e agenda a remoção', () => {
  const { botao, intervalos, remocoes, coracoes } = montarPagina();
  botao.click();
  const [intervalo] = intervalos.values();
  assert.equal(intervalo.delay, 150);
  intervalo.handler();
  const [coracao] = coracoes;
  assert.equal(coracao.alt, '');
  assert.ok(parseFloat(coracao.style.left) + parseFloat(coracao.style.width) <= 320);
  assert.equal(remocoes[0].delay, 5000);
  remocoes[0].handler();
  assert.equal(coracao.removido, true);
});

test('evita criar corações na aba oculta e mantém um intervalo ao retomar', () => {
  const { botao, document, intervalos, coracoes } = montarPagina();
  botao.click();
  document.hidden = true;
  [...intervalos.values()][0].handler();
  assert.equal(coracoes.length, 0);
  botao.click();
  assert.equal(intervalos.size, 0);
  assert.equal(botao.textContent, 'Soltar Corações!');
  document.hidden = false;
  botao.click();
  assert.equal(intervalos.size, 1);
  [...intervalos.values()][0].handler();
  assert.equal(coracoes.length, 1);
});
