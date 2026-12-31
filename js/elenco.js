// ELENCO: o jeito de cada piloto. O mesmo rosto e a mesma roupa aparecem ao volante, na largada e no pódio.
// Só aparência; a história de cada um fica por conta de quem fez o jogo.
import { esculpir, depois, apressa } from './corpo.js';
import { T, Geo } from './geo.js';
import { tubo, pessoa, cabeca, tronco, braco, poe } from './gente.js';
const anel = (g, y, z, a, b, r, cor, n = 14, i = 0) => { const p = []; for (let k = 0; k <= n; k++) { const t = k / n * 6.2832; p.push([Math.cos(t) * a, y + Math.sin(t) * i, z + Math.sin(t) * b]); } tubo(g, p, p.map(() => r), 6, cor, 0); };
// estampa: que desenho o tecido leva (o shader escolhe pela semente)
const FAIXA = { listra: [0, .17], meio: [.17, .27], peito: [.27, .4], risca: [.4, .48], florida: [.48, .62], lisa: [.62, 1] };
export const semente = e => { const [a, b] = FAIXA[e || 'lisa']; for (let s = -.03; s > -1; s -= .013) { const r = Math.sin(s * 33.1 + 33.1) * 437.585, f = r - Math.floor(r); if (f > a + .01 && f < b - .01) return s; } return -.5; };
export const CARAS = {
  'Dona Fumaça': { fem: 1, pele: '#8a5638', cabelo: '#77726c', camisa: '#c3bba8', calca: '#2c3b52', manga: .6, cab: { corte: 'coque' },
    cabX(g) { g.lu = .1; tubo(g, [[0, .204, .006], [0, .222, .008], [0, .238, .01]], [[.081, .1], [.0815, .1], [.079, .096]], 14, '#a3261e', 0); g.lu = .5; for (const s of [-1, 1]) g.cil([s * .032, .243, -.074], [s * .034, .246, -.1], .026, .024, 12, '#3a3530').cil([s * .034, .246, -.1], [s * .034, .246, -.103], .019, .019, 12, '#c98a2c'); },
    extra(g) { g.lu = .06; const j = '#2c3b52'; g.box(0, 1.16, -.128, .2, .23, .02, j, { tx: .9 }).box(0, 1.17, -.141, .11, .09, .008, '#253347'); for (const s of [-1, 1]) tubo(g, [[s * .085, 1.26, -.13], [s * .1, 1.355, -.085], [s * .098, 1.39, 0], [s * .08, 1.3, .1], [s * .04, 1.05, .115]], [[.016, .006], [.016, .008], [.017, .008], [.016, .008], [.016, .008]], 6, j); g.lu = .8; g.box(.03, 1.21, -.15, .012, .1, .006, '#b9bec1', { rz: .2 }); } },
  'Zé Caldeira': { pele: '#b98362', cabelo: '#5f574e', barba: '#6f675e', forte: 1.16, barriga: .085, camisa: '#7c2f24', calca: '#33312f', manga: .62, pes: 'social', cab: { corte: 'curto', bone: '#39322a' }, estampa: 'risca',
    extra(g) { g.lu = .22; const c = '#5b4030'; tubo(g, [[0, .74, -.03], [0, .92, -.045], [0, 1.08, -.06], [0, 1.2, -.035]], [[.2, .15], [.205, .185], [.2, .186], [.15, .15]], 14, c, 0); g.lu = .1; anel(g, .985, -.03, .19, .17, .017, '#1d1712'); g.lu = .8; g.box(.2, .9, -.06, .02, .2, .02, '#a9aeb1', { rx: .1 }).box(.2, .81, -.06, .05, .035, .025, '#a9aeb1').box(-.2, .92, -.05, .025, .13, .025, '#c9501f'); } },
  'Maré Alta': { pele: '#a06a45', cabelo: '#c9a04a', camisa: '#e6e0d0', calca: '#1f7a86', baixo: 'curta', manga: 0, pes: 'chinelo', cab: { corte: 'curto', cachos: 1.02, oculos: 1 }, estampa: 'listra',
    extra(g) { g.lu = .06; for (const s of [-1, 1]) tubo(g, [[s * .088, 1.25, -.126], [s * .094, 1.33, -.112], [s * .098, 1.396, -.03], [s * .096, 1.376, .066], [s * .09, 1.25, .108]], [[.024, .006], [.02, .007], [.019, .008], [.02, .008], [.026, .006]], 7, '#e6e0d0'); g.lu = .5; anel(g, 1.385, -.014, .07, .075, .007, '#efe6d0', 18, -.03); g.bola(0, 1.345, -.094, .012, .016, .006, '#efe6d0', 1); g.lu = .2; for (const y of [.86, .875]) g.cil([-.235, y, -.03], [-.235, y + .008, -.03], .031, .031, 9, y > .87 ? '#c8432a' : '#e0b41c'); } },
  'Tia do Grave': { fem: 1, pele: '#5a3524', cabelo: '#17100d', camisa: '#b8326a', calca: '#1b1a22', manga: .4, forte: 1.12, barriga: .05, cab: { corte: 'curto', cachos: 1.3 }, estampa: 'florida',
    cabX(g) { g.lu = 1; for (const s of [-1, 1]) { const p = []; for (let k = 0; k <= 12; k++) { const t = k / 12 * 6.2832; p.push([s * .088, .118 + Math.cos(t) * .024, .004 + Math.sin(t) * .024]); } tubo(g, p, p.map(() => .0032), 5, '#d8ab45', 0); } },
    extra(g) { g.lu = .4; const p = []; for (let k = 0; k <= 12; k++) { const t = -.2 + k / 12 * 3.54; p.push([Math.cos(t) * .1, 1.395 + Math.sin(t) * .018, Math.sin(t) * .088]); } tubo(g, p, p.map(() => [.012, .008]), 6, '#1a1b1e'); for (const s of [-1, 1]) g.cil([s * .075, 1.365, -.075], [s * .098, 1.36, -.1], .042, .042, 14, '#1a1b1e').cil([s * .098, 1.36, -.1], [s * .101, 1.36, -.103], .03, .03, 14, '#ff5aa8'); } },
  'Seu Bandeira': { pele: '#c89a78', cabelo: '#d8d4cc', camisa: '#d9a92a', calca: '#474a50', manga: .55, pes: 'social', barriga: .035, cab: { corte: 'curto', bone: '#4a4f56' }, estampa: 'lisa',
    cabX(g) { g.lu = .1; for (const s of [-1, 1]) tubo(g, [[s * .004, .1235, -.106], [s * .02, .121, -.1035], [s * .036, .113, -.092]], [[.0055, .006], [.0065, .006], [.002, .003]], 6, '#dcd8d0'); },
    extra(g) { g.lu = .04; tubo(g, [[-.13, 1.13, -.13], [-.128, 1.3, -.105], [-.125, 1.372, -.03], [-.13, 1.36, .05], [-.13, 1.2, .118]], [[.045, .008], [.045, .009], [.045, .011], [.045, .011], [.045, .008]], 8, '#ece6d6'); for (let k = 0; k < 4; k++) g.box(0, 1.1 + k * .07, -.128, .011, .011, .006, '#5a4a2a'); g.lu = .3; g.box(.1, 1.24, -.124, .05, .06, .012, '#b8902a'); } },
};
// quem você é muda com o carro: o motorista de cada um sai do volante com a mesma roupa
const doCarro = m => ({ pele: m.pele || '#8a5a3e', cabelo: m.id === 'vovo' ? '#d8d4cc' : '#14100d', barba: m.id === 'laje' ? '#1a1410' : m.id === 'vovo' ? '#d8d4cc' : 0, camisa: m.roupa || m.cor2, calca: ['#26314a', '#2a2826', '#3a4654', '#4a4438'][m.id.length % 4], manga: .55, forte: m.id === 'laje' ? 1.1 : 1.02, cab: { corte: m.id === 'rabiola' ? 'black' : 'curto', bone: m.cap, oculos: m.id === 'rabiola' }, estampa: { marmita: 'peito', fujao: 'listra', vovo: 'risca', gato: 'meio' }[m.id] || 'lisa' });
export const cara = m => CARAS[m.quem] || doCarro(m);
const CORPO = {};
// macacão e avental: camada de pano por cima da camisa; a conta diz onde ela existe
const mxa = Math.max, abs = Math.abs;
export const MACACAO = cor => ({ cor, zona: 2, reg: (x, y, z) => { const a = abs(x); return Math.min(mxa(y - 1.262, a - .098 - (1.262 - y) * .2, z - .01), y - 1.004, mxa(abs(a - .085) - .0185, z < 0 ? 1.2 - y : .98 - y)); } });
const AVENTAL = cor => ({ cor, zona: 6, esp: .0085, caixa: [-.24, .74, -.24, .24, 1.3, .06], reg: (x, y, z) => mxa(y - 1.25, abs(x) - .1 - mxa(0, 1.2 - y) * .34, z + .005) });
// de cada cara, o que o escultor precisa saber
const JEITOS = { 'Dona Fumaça': { idade: .8, olho: '#3a2414', camadas: [MACACAO('#2c3b52')], pes: 'bota', nariz: 1.05 }, 'Zé Caldeira': { idade: .5, olho: '#4a3a22', camadas: [AVENTAL('#5b4030')], nariz: 1.18, queixo: 1.1, pes: 'bota' }, 'Maré Alta': { olho: '#4a5a3a', corte: 'cachos', nariz: 1.04, sombra: .7, tenis: '#1f7a86' }, 'Tia do Grave': { corte: 'cachos', labio: 1.5, nariz: 1.2, olho: '#24120a', tenis: '#e8e2d6' }, 'Seu Bandeira': { idade: 1, olho: '#5a6a6a', nariz: 1.12, liso: 1 } };
const receita = (m, o, x) => ({ fem: o.fem, pele: o.pele, cabelo: o.cabelo, camisa: o.camisa, calca: o.calca, jeans: 1, manga: o.manga, forte: o.forte, barriga: o.barriga, baixo: o.baixo, pes: o.pes, barba: o.barba, corte: o.cab?.corte, chapeu: o.cab?.bone ? 'aba' : 0, bone: o.cab?.bone, viseira: o.cab?.viseira, oculos: o.cab?.oculos, semente: k0(m), ...x });
const k0 = m => [...(m.quem || m.id || 'x')].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 97;
const chave = m => CARAS[m.quem] ? m.quem : m.id + m.cor2 + m.roupa;
const opcoes = m => { const o = cara(m), j = JEITOS[m.quem]; return receita(m, o, { sombra: m.quem ? 0 : .6, ...j, extra: g => { if (!j?.camadas) o.extra?.(g); else if (m.quem === 'Dona Fumaça') { g.lu = .8; g.box(.05, 1.2, -.137, .012, .1, .006, '#b9bec1', { rz: .2 }); } else { g.lu = .8; g.box(.2, .9, -.09, .02, .2, .02, '#a9aeb1', { rx: .1 }).box(.2, .81, -.09, .05, .035, .025, '#a9aeb1'); } if (o.cabX) { const a = g.p.length; o.cabX(g); poe(g, a, { y: 1.4, e: o.fem ? .955 : 1 }); } } }); };
const pedido = new Map(); let FINO = 1; export const finura = v => { FINO = v; };
const pronto = (m, g) => { g.userData.sem = semente(cara(m).estampa); return CORPO[chave(m)] = g; };
// corpo inteiro, em pé, já com as cores dele
export function corpoPiloto(m) { const q = pedido.get(chave(m)); if (q && !CORPO[chave(m)]) apressa(q); return CORPO[chave(m)] || pronto(m, esculpir(opcoes(m), FINO)); }
// deixa pronto nas folgas do menu, para a largada não esperar
export function adianta(m) { const k = chave(m); if (CORPO[k] || pedido.has(k)) return; pedido.set(k, depois(opcoes(m), FINO, g => CORPO[k] || pronto(m, g))); }
export const falta = m => !CORPO[chave(m)];
// o mesmo motorista sentado
export function sentado(c, m, { px, yo, z, vy, vz, N0, simples }) {
  const o = cara(m); let a = c.p.length; tronco(c, { camisa: o.camisa, pele: o.pele, forte: Math.min(1.1, o.forte || 1), n: N0 }); poe(c, a, { x: px, y: yo, z: z + .06, rx: -.1 });
  a = c.p.length; cabeca(c, { pele: o.pele, cabelo: o.cabelo, barba: o.barba, fem: o.fem, n: N0, ...o.cab }); if (!simples) o.cabX?.(c); poe(c, a, { x: px, y: yo + .49, z: z + .02, e: o.fem ? .97 : 1 });
  return s => braco(c, [px + s * .19, yo + .4, z + .03], [px + s * .25, yo + .18, z - .13], [px + s * .15, vy + .03, vz + .05], o.pele, o.camisa, s, Math.max(.06, o.manga));
}
