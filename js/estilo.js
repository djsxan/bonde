// ESTILO: a cara de cada carro. Rodas, adesivos, escapamento e interior, tudo desenhado para este jogo.
// É só aparência e som: nada aqui deixa o carro mais rápido. A opção 0 é sempre o carro como ele veio.
const nada = ['Como veio'];
// roda: tipo, cor do metal e aro (parte do pneu que é metal)
const R = (nome, tipo, met, aro = .7, w = 1) => [nome, { tipo, met, aro, w }];
// pintura: adesivo da lateral e as cores que cobrem partes da lataria. listra: 1 dupla, 2 larga; faixa: altura na lateral; saia: metade de baixo
const A = (nome, o) => [nome, o];
// escape: mexe no jeito de tocar a gravação do motor e troca a ponteira. x: onde saem os canos; r: raio
const E = (nome, som, cano) => [nome, { som, cano }];
const mudo = (o = {}, c) => E(o.nome || 'Abafador novo', { rouco: 0, brilho: k => k * .55, corpo: k => k + 1, estalo: 0, vol: k => k * .92, ...o.som }, c || { x: [.45], r: .03, cor: '#8d9092' });
const reto = (nome, c, som = {}) => E(nome, { rouco: k => k + .9, saida: .27, brilho: k => k * 1.45, corpo: k => k + 2.5, estalo: .55, vol: k => k * 1.05, ...som }, c);
const I = (nome, o) => [nome, o];
export const GRUPOS = [['r', 'Rodas'], ['p', 'Adesivos'], ['e', 'Escapamento'], ['i', 'Interior']];
export const ESTILO = {
  marmita: {
    r: [nada, R('Calota achada na rua', 'calota', '#b9b6af', .68), R('Cinco pontas', 'raio5', '#c4c7c9', .74, 1.1), R('Ferro branco de fundo', 'prato', '#e4e0d6', .68, 1.2)],
    p: [nada, A('Quentinha na hora', { cel: 'e0', faixa: ['#efe6d0', .24, .62], teto: '#efe6d0' }), A('Corrida de bairro', { cel: 'e1', listra: 1, cor: '#efe9dc', saia: '#23262a' }), A('Barraca de feira', { cel: 'e2', capo: '#2f6b46', teto: '#efe6d0' })],
    e: [nada, mudo(), reto('Cano reto de fundo de quintal', { x: [.45], r: .05, cor: '#5b4a3c', fora: .07 })],
    i: [nada, I('Marrom da tia', { p: '#6b4a3a', p2: '#54392d', forro: '#e6dcc4', porta: '#a8876a', tinta: '#fff2cf', vol: 2, R: .182, fino: 1, pend: 'figa' }), I('Volante de corrida', { p: '#17181a', p2: '#22252a', forro: '#2b2d30', porta: '#3a1d1b', agu: '#ffd23a', vol: 3, R: .158, esp: 1, pend: 'dado' })] },
  laje: {
    r: [nada, R('Ferro preto de seis furos', 'seis', '#2b2d2f', .66, 1.15), R('Ferro amarelo de obra', 'prato', '#d9a21c', .66, 1.2), R('Liga de picape', 'raio5', '#a9adb0', .72, 1.2)],
    p: [nada, A('Obra sem fim', { cel: 'e3', saia: '#d9a21c', capo: '#d9a21c' }), A('Som na laje', { cel: 'e4', faixa: ['#4a2370', .36, .71], teto: '#4a2370' }), A('Tijolo e cimento', { cel: 'e5', teto: '#9a4a32', capo: '#9a4a32' })],
    e: [nada, mudo(), reto('Duas chaminés atrás da cabine', { x: [], r: .055, cor: '#c9ccce', alto: 1 }, { corpo: k => k + 1, meio: [180, 5] })],
    i: [nada, I('Couro de domingo', { p: '#4a3022', p2: '#5f3f2c', forro: '#c9b28c', porta: '#7a5238', tinta: '#ffe7b8', vol: 4, R: .184, pend: 'chave' }), I('Cabine do som', { p: '#1a1420', p2: '#2b1e38', forro: '#3a2b4a', porta: '#4a2f66', fundo: '#12081c', tinta: '#ff8ad0', agu: '#59e0ff', vol: 3, R: .17, esp: 1, pend: 'cd' })] },
  rabiola: {
    r: [nada, R('Tela dourada', 'malha', '#c79a3c', .79, 1.1), R('Turbina escovada', 'disco', '#aeb3b7', .8, 1.05), R('Cinco pontas brancas', 'raio5', '#eceae4', .8, 1.1)],
    p: [nada, A('Céu de pipa', { cel: 'e6', teto: '#dfe6ea', listra: 1, cor: '#dfe6ea' }), A('Linha de ouro', { cel: 'e7', listra: 2, cor: '#c9962c' }), A('Capô preto', { cel: 'e8', capo: '#101113', teto: '#101113', mala: '#101113' })],
    e: [nada, mudo({ nome: 'Quieto de garagem', som: { meio: [900, -3] } }, { x: [-.46, .46], r: .034, cor: '#8d9092' }), reto('Quatro bocas de inox', { x: [-.54, -.42, .42, .54], r: .046, cor: '#dedad0', fora: .06 }, { brilho: k => 13500, estalo: 1 })],
    i: [nada, I('Couro vinho', { p: '#1a0f10', p2: '#2a1416', forro: '#c8b8a4', porta: '#5a1c20', fundo: '#120c0c', tinta: '#ffe9d0', agu: '#ffb02e', vol: 3, R: .162, esp: 1, pend: 'dado' }), I('Pista: sem forro', { p: '#22262b', p2: '#2c3138', forro: '#7d8288', porta: '#5a6068', fundo: '#0c0d0f', tinta: '#e8f4ff', agu: '#39d0ff', vol: 3, R: .15, esp: 1, pend: 0 })] },
  fujao: {
    r: [nada, R('Calota de linha', 'calota', '#c9c5ba', .66), R('Ferro branco de seis furos', 'seis', '#e2ddd0', .66), R('Cromada de excursão', 'cromo', '#d8d4ca', .68)],
    p: [nada, A('Linha do Centro', { cel: 'e9', faixa: ['#1f5a8a', .36, .62] }), A('Excursão de praia', { cel: 'e10', saia: '#2f8a90', teto: '#efe6d0' }), A('Fujona', { cel: 'e11', faixa: ['#b8322a', .43, .71], capo: '#b8322a' })],
    e: [nada, mudo({ nome: 'Revisado na oficina' }), reto('Descarga alta', { x: [], r: .045, cor: '#6d6862', alto: 1 })],
    i: [nada, I('Lotação de luxo', { p: '#2a2320', p2: '#3a302a', forro: '#d8c9a8', porta: '#7a3a34', tinta: '#ffe7b8', vol: 4, R: .19, pend: 'apito' }), I('Praia toda sexta', { p: '#2a5a66', p2: '#356d7a', forro: '#e4dfcf', porta: '#7fb0a8', fundo: '#0a2026', tinta: '#e6fff8', agu: '#ffb02e', vol: 2, R: .194, pend: 'flor' })] },
  amarelinho: {
    r: [nada, R('Calota de praça', 'calota', '#dedbd2', .68), R('Raio fino', 'liga', '#cfd2d4', .72), R('Preta de aro fundo', 'prato', '#1f2123', .7, 1.15)],
    p: [nada, A('Praça antiga', { cel: 'e12', teto: '#17181a' }), A('Turno da noite', { cel: 'e13', saia: '#17181a', capo: '#17181a' }), A('Bandeira três', { cel: 'e14', listra: 1, cor: '#b8322a' })],
    e: [nada, mudo({ nome: 'Silencioso de verdade', som: { vol: k => k * .8 } }), reto('Escape de fim de turno', { x: [.4, .5], r: .036, cor: '#dedad0', fora: .05 }, { rouco: 1, saida: .3, vol: .95, meio: [600, 4] })],
    i: [nada, I('Marrom de praça', { p: '#3a2a20', p2: '#4a3628', forro: '#d9cbb0', porta: '#8a6a4a', fundo: '#0d0b08', tinta: '#ffd9a0', agu: '#ff5038', vol: 2, R: .182, pend: 'chave' }), I('Painel azul', { p: '#101a2a', p2: '#16243a', forro: '#5f6b7a', porta: '#23364f', fundo: '#03101f', tinta: '#7fd0ff', agu: '#ff4a2a', vol: 3, R: .164, esp: 1, pend: 'cd' })] },
  vovo: {
    r: [nada, R('Cinco pontas de época', 'raio5', '#b9bcbe', .66), R('Ferro creme de aro fundo', 'prato', '#ece4d0', .66, 1.2), R('Tela prata', 'malha', '#cfd2d4', .68, 1.1)],
    p: [nada, A('Verão de 68', { cel: 'e15', saia: '#efe6d0', teto: '#efe6d0' }), A('Rali da serra', { cel: 'e16', listra: 1, cor: '#b8322a' }), A('Florido', { cel: 'e17', saia: '#d9786a' })],
    e: [nada, mudo({ nome: 'Pipoqueira calada' }, { x: [-.2, .2], r: .022, cor: '#c9ccce' }), reto('Quatro canos para cima', { x: [-.2, -.1, .1, .2], r: .032, cor: '#dedad0', fora: .12, sobe: .1 }, { corpo: k => k + 5, estalo: .9 })],
    i: [nada, I('Madeira clara', { p: '#7a4f2c', p2: '#5a3a22', forro: '#e6d7b0', porta: '#c2a26c', fundo: '#f3ead2', tinta: '#2a1c10', vol: 3, R: .184, cromo: 1, fino: 1, pend: 'flor' }), I('Preto com cromado', { p: '#1b1b1d', p2: '#26262a', forro: '#33343a', porta: '#8a2a24', fundo: '#0c0c0d', tinta: '#f4efe2', agu: '#ff5038', vol: 3, R: .172, cromo: 1, pend: 'dado' })] },
  gato: {
    r: [nada, R('Disco fechado', 'disco', '#dfe3e6', .78), R('Tela grafite', 'malha', '#4a4f54', .78, 1.1), R('Cinco pontas verdes', 'raio5', '#39b36a', .78)],
    p: [nada, A('Curto-circuito', { cel: 'e18', capo: '#1d2226', teto: '#1d2226' }), A('Poste da esquina', { cel: 'e19', saia: '#1d2226' }), A('Verde quase', { cel: 'e20', listra: 2, cor: '#2f9a5a', faixa: ['#2f9a5a', .78, .93] })],
    e: [nada, E('Motor com capa', { brilho: .6, vol: k => k * .7 }, null), E('Motor à mostra', { brilho: 1.7, vol: k => k * 1.25 }, null)],
    i: [nada, I('Sala de casa', { p: '#7d8a80', p2: '#d9d2be', forro: '#e6e0d0', porta: '#b8a98a', vol: 2, R: .17, pend: 'flor' }), I('Oficina ambulante', { p: '#26292c', p2: '#c9501f', forro: '#4a4e52', porta: '#34383c', vol: 2, R: .158, chato: 1, pend: 'chave' })] },
  // viaturas do modo fuga: pintura inventada, só as cores lembram as da polícia do Rio
  executivo: { r: [nada], p: [nada, A('Ronda', { cel: 'e21', faixa: ['#1d3f7d', .02, .245], capo: '#1d3f7d', mala: '#1d3f7d' })], e: [nada], i: [nada] },
  jipao: { r: [nada], p: [nada, A('Ronda', { cel: 'e21', faixa: ['#1d3f7d', .02, .245], capo: '#1d3f7d', mala: '#1d3f7d' })], e: [nada], i: [nada] },
};
// cada rival roda com a cara dele
export const DORIVAL = { 'Dona Fumaça': [1, 2, 2, 1], 'Zé Caldeira': [2, 3, 2, 1], 'Maré Alta': [1, 1, 2, 2], 'Tia do Grave': [2, 1, 2, 1], 'Seu Bandeira': [3, 2, 2, 2] };
const lim = (id, a) => GRUPOS.map(([k], n) => { const v = a?.[n] | 0; return v > 0 && v < (ESTILO[id]?.[k].length || 0) ? v : 0; });
export const comEstilo = (m, a) => { const e = lim(m.id, a); return e.some(Boolean) ? { ...m, est: e } : m; };
export const chaveEst = m => m.est ? '|' + m.est.slice(0, 3).join('') : '';
export const pega = (m, k) => { const n = GRUPOS.findIndex(g => g[0] === k), v = m.est?.[n]; return v ? ESTILO[m.id][k][v][1] : null; };
// em rede o estilo viaja num número só
export const junta = a => (a || []).reduce((s, v, i) => s | (v & 3) << i * 2, 0), abre = n => [0, 2, 4, 6].map(k => (n | 0) >> k & 3);
// o motor com o escapamento escolhido
export const comEscape = (m, id, n) => { const s = n && ESTILO[id]?.e[n]?.[1].som; if (!s) return m; const o = { ...m }; for (const k in s) o[k] = typeof s[k] === 'function' ? s[k](m[k] || 0) : s[k]; return o; };

// ---------- desenhos dos adesivos: 21 faixas de 512 x 84 na folha da frota ----------
export const CELE = Object.fromEntries(Array.from({ length: 22 }, (_, i) => ['e' + i, [i % 2 * 512, 1112 + (i >> 1) * 84, 512, 84]]));
export function pintaEst(g0, c, t) {
  const F = 'Anton,Impact,Arial', pol = (g, cor, ...p) => { g.fillStyle = cor; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }, bola = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const xadrez = (g, x0, x1, y0, n, q, a, b) => { for (let j = 0; j < n; j++) for (let x = x0, k = 0; x < x1; x += q, k++) { const cor = (j + k) % 2 ? a : b; if (!cor) continue; g.fillStyle = cor; g.fillRect(x, y0 + j * q, Math.min(q, x1 - x), q); } };
  const d = (n, f) => c(n, (w, h) => f(g0, w, h));
  d('e0', g => { t('QUENTINHA NA HORA', 292, 45, `700 46px ${F}`, '#a3261e'); g.lineWidth = 5; g.strokeStyle = '#a3261e'; g.lineCap = 'round'; for (const x of [38, 58, 78]) { g.beginPath(); g.moveTo(x, 38); g.bezierCurveTo(x - 9, 28, x + 9, 20, x, 8); g.stroke(); } g.fillStyle = '#8d9092'; g.beginPath(); g.roundRect(18, 48, 80, 26, 6); g.fill(); g.fillStyle = '#c9ccce'; g.fillRect(12, 44, 92, 7); });
  d('e1', g => { bola(g, 256, 42, 40, '#efe9dc'); t('27', 256, 45, `700 52px ${F}`, '#17181a'); xadrez(g, 8, 196, 20, 3, 15, '#efe9dc', 0); xadrez(g, 316, 504, 20, 3, 15, '#efe9dc', 0); });
  d('e2', g => { for (let k = 0; k < 13; k++) { const x = 6 + k * 38.5, cor = k % 2 ? '#efe6d0' : ['#c0392b', '#2f6b46', '#d9a21c'][(k >> 1) % 3]; g.fillStyle = cor; g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 38.5, 6); g.lineTo(x + 38.5, 36); g.arc(x + 19.2, 36, 19.2, 0, Math.PI); g.closePath(); g.fill(); } t('FREGUÊS NÃO PAGA PRA OLHAR', 256, 71, '700 21px Arial', '#efe6d0'); });
  d('e3', g => { for (let k = -2; k < 24; k++) pol(g, k % 2 ? '#d9a21c' : '#17181a', [k * 24, 66], [k * 24 + 24, 66], [k * 24 + 46, 82], [k * 24 + 22, 82]); t('OBRA SEM FIM', 256, 34, `700 54px ${F}`, '#17181a'); });
  d('e4', g => { for (let k = 0; k < 42; k++) { const a = 10 + Math.abs(Math.sin(k * .9) * 34 + Math.sin(k * 2.3) * 24); for (let y = 0; y < a; y += 8) { g.fillStyle = y > 38 ? '#ff5aa8' : y > 20 ? '#ffb02e' : '#59e0c8'; g.fillRect(6 + k * 12, 74 - y, 9, 6); } } });
  d('e5', g => { for (let j = 0; j < 5; j++) for (let k = -1; k < 14; k++) { if (Math.sin(j * 7 + k * 3.7) > .72 || k > 10 + Math.sin(j * 5) * 2) continue; g.fillStyle = ['#a8543a', '#96472f', '#b3634a'][(j * 3 + k + 9) % 3]; g.fillRect(8 + k * 40 + (j % 2) * 20, 4 + j * 16, 36, 13); } });
  d('e6', g => { [[60, 44, '#d1392f', '#ffd23a'], [160, 34, '#2f8a6a', '#f4efe2'], [258, 50, '#ffb02e', '#1f4f9a'], [356, 34, '#8a3aa8', '#ffd23a'], [452, 46, '#f4efe2', '#d1392f']].forEach(([x, y, a, b], i) => { const s = 30; pol(g, a, [x, y - s], [x + s, y], [x, y]); pol(g, b, [x + s, y], [x, y + s], [x, y]); pol(g, a, [x, y + s], [x - s, y], [x, y]); pol(g, b, [x - s, y], [x, y - s], [x, y]); g.strokeStyle = '#dfe6ea'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 6, y + 24); g.bezierCurveTo(x + 26, y + 40, x + 30, y - 4, x + 62, y + 14); g.stroke(); }); });
  d('e7', g => { g.strokeStyle = '#d8ab45'; for (const [y, l] of [[18, 3], [27, 7], [66, 2.5]]) { g.lineWidth = l; g.beginPath(); g.moveTo(4, y + 6); g.bezierCurveTo(170, y + 6, 300, y - 8, 508, y - 4); g.stroke(); } t('na régua', 392, 50, 'italic 700 34px Georgia,serif', '#e9cf8c'); });
  d('e8', g => { pol(g, '#c0261c', [4, 60], [508, 50], [508, 58], [4, 68]); for (let k = 0; k < 16; k++) pol(g, k > 11 ? '#c0261c' : '#d8dadc', [20 + k * 30, 44 - k * .6], [32 + k * 30, 44 - k * .6], [40 + k * 30, 18 - k * .6], [28 + k * 30, 18 - k * .6]); });
  d('e9', g => { t('CENTRO', 88, 45, `700 50px ${F}`, '#ffd23a'); g.fillStyle = '#f4f1e6'; g.fillRect(186, 40, 310, 5); [[200, 'Lapa'], [290, 'Carioca'], [386, 'Candelária'], [482, 'Mauá']].forEach(([x, s]) => { bola(g, x, 42, 10, '#f4f1e6'); bola(g, x, 42, 5.5, '#1f5a8a'); t(s, Math.min(x, 474), 68, '700 19px Arial', '#f4f1e6'); }); });
  d('e10', g => { bola(g, 70, 56, 34, '#f0a02a'); for (let n = 0; n < 3; n++) { g.fillStyle = ['#2f8a90', '#58b3b0', '#efe6d0'][n]; g.beginPath(); g.moveTo(0, 84); for (let x = 0; x <= 512; x += 8) g.lineTo(x, 54 + n * 10 + Math.sin(x * .035 + n * 1.6) * 7); g.lineTo(512, 84); g.fill(); } t('IDA E VOLTA COM AREIA', 312, 26, `700 34px ${F}`, '#1c5a62'); });
  d('e11', g => { for (const [y, a, b] of [[14, 250, 508], [28, 300, 480], [58, 270, 508], [72, 330, 470]]) pol(g, '#ffd23a', [a, y - 3], [b, y - 1], [b, y + 1], [a, y + 3]); t('SEGURA!', 128, 46, `italic 700 64px ${F}`, '#fff6e0'); });
  d('e12', g => { xadrez(g, 0, 512, 18, 3, 16, '#17181a', '#f4efe2'); });
  d('e13', g => { t('RODA A NOITE TODA', 286, 45, `700 42px ${F}`, '#ffd23a'); bola(g, 54, 42, 28, '#ffd23a'); bola(g, 66, 34, 24, '#17181a'); });
  d('e14', g => { for (let k = 0; k < 3; k++) { const x = 28 + k * 46; g.fillStyle = '#17181a'; g.fillRect(x, 8, 4, 70); pol(g, '#b8322a', [x + 4, 10], [x + 38, 20], [x + 4, 34]); } t('BANDEIRA TRÊS', 336, 45, `700 46px ${F}`, '#b8322a'); });
  d('e15', g => { [['#d9592a', 12], ['#e8932f', 25], ['#f0c24a', 38], ['#4f9a8e', 51]].forEach(([k, y]) => { g.strokeStyle = k; g.lineWidth = 11; g.beginPath(); g.moveTo(0, y + 18); g.bezierCurveTo(130, y + 18, 170, y - 6, 300, y - 2); g.bezierCurveTo(400, y + 2, 440, y + 16, 512, y + 16); g.stroke(); }); });
  d('e16', g => { bola(g, 150, 42, 40, '#f4efe2'); t('68', 150, 45, `700 52px ${F}`, '#17181a'); pol(g, '#4a4e52', [220, 78], [286, 22], [318, 48], [366, 12], [430, 60], [456, 44], [500, 78]); pol(g, '#f4efe2', [286, 22], [270, 36], [284, 34], [298, 40], [299, 33]); pol(g, '#f4efe2', [366, 12], [349, 25], [364, 24], [380, 32], [384, 26]); });
  d('e17', g => { [[40, 44, 30, '#f4efe2', '#f0b02a'], [112, 30, 20, '#e2574a', '#ffe08a'], [178, 52, 27, '#f0c24a', '#a8432a'], [258, 34, 24, '#f4efe2', '#e2574a'], [330, 54, 25, '#e2574a', '#ffe08a'], [404, 32, 26, '#f0c24a', '#a8432a'], [470, 52, 26, '#f4efe2', '#f0b02a']].forEach(([x, y, r, a, b]) => { for (let k = 0; k < 6; k++) bola(g, x + Math.cos(k * 1.047) * r * .62, y + Math.sin(k * 1.047) * r * .62, r * .42, a); bola(g, x, y, r * .34, b); }); });
  d('e18', g => { pol(g, '#ffd23a', [6, 48], [150, 26], [138, 42], [270, 22], [254, 42], [400, 20], [384, 40], [508, 30], [366, 66], [382, 50], [240, 70], [256, 54], [120, 74], [134, 58]); });
  d('e19', g => { g.strokeStyle = '#1d2226'; g.fillStyle = '#1d2226'; for (const x of [70, 256, 442]) { g.fillRect(x - 3, 6, 7, 78); g.fillRect(x - 26, 12, 58, 5); g.fillRect(x - 20, 26, 46, 4); g.fillRect(x + 6, 32, 17, 22); } g.lineWidth = 2.2; for (const [y, s] of [[12, 16], [14, 26], [27, 18], [28, 32], [30, 24]]) for (const [a, b] of [[-116, 70], [70, 256], [256, 442], [442, 628]]) { g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + s, b, y); g.stroke(); } });
  d('e21', g => { t('POLÍCIA', 208, 45, `700 66px ${F}`, '#1d3f7d'); t('RONDA', 442, 26, '700 24px Arial', '#1d3f7d'); t('27-0416', 442, 56, `700 28px ${F}`, '#1d3f7d'); pol(g, '#1d3f7d', [18, 14], [38, 6], [58, 14], [56, 50], [38, 76], [20, 50]); pol(g, '#7fb2dc', [24, 19], [38, 13], [52, 19], [50, 47], [38, 67], [26, 47]); pol(g, '#e7e8e4', [28, 52], [38, 28], [48, 52]); g.fillStyle = '#7fb2dc'; g.fillRect(0, 78, 512, 6); });
  d('e20', g => { t('ENERGIA QUASE LIMPA', 292, 45, `700 41px ${F}`, '#1f7a44'); g.fillStyle = '#2f9a5a'; g.beginPath(); g.moveTo(20, 70); g.bezierCurveTo(10, 20, 50, 10, 96, 12); g.bezierCurveTo(98, 50, 70, 80, 20, 70); g.fill(); g.strokeStyle = '#eaf4e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 70); g.quadraticCurveTo(50, 40, 78, 26); g.stroke(); });
}
// penduricalho do retrovisor
export function pendura(gf, tipo, T) {
  gf.lu = .15; const y = -.095; if (tipo !== 'fita') gf.cil([0, 0, 0], [0, -.06, 0], .0012, .0012, 4, '#d8d2c4');
  if (tipo === 'dado') for (const [x, d, k] of [[-.017, 0, '#e8e2d4'], [.017, -.02, '#c0261c']]) { gf.cil([0, -.05, 0], [x, y + d + .014, 0], .001, .001, 4, '#d8d2c4').box(x, y + d, 0, .026, .026, .026, k, { ry: .5 + x * 20, rz: .3 }); }
  if (tipo === 'cd') { gf.lu = 1; gf.cil([0, y - .02, -.001], [0, y - .02, .001], .045, .045, 28, '#c4cdd6').cil([0, y - .02, -.0016], [0, y - .02, .0016], .012, .012, 16, '#6a5f8a'); }
  if (tipo === 'figa') { gf.lu = .5; gf.cil([0, -.06, 0], [0, -.085, 0], .007, .009, 9, '#c9a227').bola(0, -.1, 0, .013, .016, .011, '#7a1d18', 1).bola(.003, -.113, .009, .005, .007, .004, '#8f2a22', 1); }
  if (tipo === 'chave') { gf.lu = .9; gf.box(0, -.09, 0, .007, .05, .003, '#b9bec1').cil([0, -.068, -.002], [0, -.068, .002], .012, .012, 12, '#b9bec1').box(.006, -.108, 0, .009, .005, .003, '#b9bec1').box(-.012, -.095, .002, .006, .044, .003, '#8a5a34', { rz: .25 }); }
  if (tipo === 'apito') { gf.lu = .8; gf.cil([-.006, -.08, 0], [.006, -.08, 0], .012, .012, 14, '#c9ccce').box(.0, -.072, .014, .01, .008, .022, '#c9ccce'); }
  if (tipo === 'flor') { for (let k = 0; k < 6; k++) { const a = k * 1.047; gf.bola(Math.cos(a) * .015, -.09 + Math.sin(a) * .015, 0, .011, .011, .005, k % 2 ? '#e2574a' : '#f0866a', 1); } gf.bola(0, -.09, .003, .008, .008, .006, '#f0c419', 1); }
}
