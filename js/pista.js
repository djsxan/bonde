// PISTAS: os três percursos, as zonas da cidade e os atalhos. Para mudar a corrida, mexa aqui.
import { RUAS, CENTRO } from './ruas.js';
import { TRACO, MAPA } from './rio.js';
import { TRACO_ORLA, MAPA_ORLA } from './orla.js';
import { TRACO_GAVEA, MAPA_GAVEA } from './gavea.js';
TRACO.orla = TRACO_ORLA; TRACO.gavea = TRACO_GAVEA;
export const PASSO = 4; // metros entre amostras
export const G = 17;
export const Z = { LAPA: 0, SANTA: 1, PRAZERES: 2, FLORESTA: 3, CASCATA: 4, VISTA: 5, CONDO: 6, ROCINHA: 7, COPA: 8, IPANEMA: 9, NIEMEYER: 10, CONRADO: 11, JOA: 12, BARRA: 13, RECREIO: 14, VERMELHA: 15, BRASIL: 16, AMARELA: 17, TUNEL: 18, JACARE: 19, COPAIN: 20, RAMOS: 21, IPAIN: 22, PONTE: 23, PORTO: 24, MAUA: 25, RIOBRANCO: 26, MARCO: 27, CASTELO: 28, BEIRAMAR: 29, CINE: 30, CHILE: 31, ARCOS: 32, LAVRADIO: 33, SAARA: 34, SAL: 35, LEBLON: 36, SCONRADO: 37, GAVEA: 38 };
// rua = largura da calçada de cada lado (dá para subir nela); sem muro, quem limita são as fachadas
// piso, muro [cor, cor, altura], t = inclinação do terreno [esquerda, direita], c = cor do chão [esquerda, direita]
export const ZONAS = [
  { nome: 'Lapa', frase: 'Samba num bar, funk no outro, e o bonde passando por cima.', piso: 'rua', muro: ['#cfc4ae', '#c4b8a1', 1.1], t: [.01, .01], c: ['#6f675a', '#6f675a'], rua: 3 },
  { nome: 'Santa Teresa', frase: 'Ladeira, paralelepípedo e casarão virado ateliê.', piso: 'pedra', muro: ['#b9a88f', '#a89880', .9], t: [.42, -.26], c: ['#5d6a3a', '#5d6a3a'], rua: 1.5 },
  { nome: 'Morro dos Prazeres', frase: 'Aqui a rua é a laje. E a laje é de todo mundo.', piso: 'trilho', muro: ['#96593f', '#8a5038', .9], t: [.5, -.34], c: ['#7a6048', '#7a6048'], rua: 1.2 },
  { nome: 'Floresta da Tijuca', frase: 'A mata foi replantada por gente escravizada. Respeita.', piso: 'mata', muro: ['#5a4a35', '#4d402e', .55], t: [.55, -.36], c: ['#35502a', '#35502a'], mato: 1 },
  { nome: 'Cascata', frase: 'A água nasce aqui. Só não chega em todo lugar.', piso: 'mata', muro: ['#6a6256', '#5f584d', .7], t: [.7, -.3], c: ['#35522c', '#35522c'], mato: 1 },
  { nome: 'Vista Chinesa', frase: 'Lá embaixo, dois Rios separados por um muro.', piso: 'mata', muro: ['#8d8678', '#827b6e', .8], t: [.36, -.5], c: ['#3a582c', '#3a582c'], mato: 1 },
  { nome: 'Residencial Paraíso', frase: 'Água 24 horas, segurança armada, visita só com convite.', piso: 'asfalto', muro: ['#e6e6df', '#dcdcd4', .7], t: [.05, -.12], c: ['#4c8a34', '#4c8a34'] },
  { nome: 'Rocinha', frase: 'Doze dias sem água. O baile segue de pé.', piso: 'beco', muro: ['#96593f', '#a4684a', .9], t: [.5, -.4], c: ['#7a6048', '#7a6048'], rua: 1.5 },
  { nome: 'Avenida Atlântica', frase: 'Copacabana: do cinco estrelas ao vendedor de mate, a mesma calçada.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.085, .01], c: ['#d9c294', '#6d6a62'], mar: 1, rua: 4 },
  { nome: 'Ipanema', frase: 'O metro quadrado mais caro. O pôr do sol ainda é de graça.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.085, .01], c: ['#d9c294', '#6d6a62'], mar: 1, rua: 4 },
  { nome: 'Avenida Niemeyer', frase: 'Penhasco de um lado, Vidigal do outro.', piso: 'asfalto', muro: ['#a39a89', '#978e7e', .75], t: [-.8, .75], c: ['#4a5a34', '#3c5a2c'], mar: 1 },
  { nome: 'São Conrado', frase: 'Asa-delta no céu, Rocinha na encosta.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.085, .3], c: ['#d9c294', '#456a34'], mar: 1, rua: 3.5 },
  { nome: 'Elevado do Joá', frase: 'Pista pendurada sobre o mar. Metade já caiu.', piso: 'asfalto', muro: ['#b0aa9c', '#a49e91', .8], t: [-.7, .75], c: ['#4f5a3a', '#3c5a2c'], mar: 1 },
  { nome: 'Barra da Tijuca', frase: 'Reta longa. Aqui quem anda a pé é que está errado.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.07, .004], c: ['#d9c294', '#58743e'], mar: 1, rua: 3.5 },
  { nome: 'Recreio', frase: 'Onde a cidade quase acaba e o baile começa.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.07, .02], c: ['#d9c294', '#4d7038'], mar: 1, rua: 3 },
  { nome: 'Linha Vermelha', frase: 'Puseram painel para o turista não ver a Maré. A Maré vê tudo.', piso: 'rodovia', muro: ['#b0aba0', '#a5a095', .85], t: [.01, -.1], c: ['#75695a', '#6d6a5a'] },
  { nome: 'Avenida Brasil', frase: 'Três horas de ônibus por dia. Hoje, dois minutos.', piso: 'rodovia', muro: ['#b0aba0', '#a5a095', .85], t: [.02, .02], c: ['#6f675a', '#6f675a'] },
  { nome: 'Linha Amarela', frase: 'Pedágio para atravessar a própria cidade.', piso: 'rodovia', muro: ['#c0b89c', '#b2aa90', .85], t: [.22, .16], c: ['#5c6a40', '#5c6a40'] },
  { nome: 'Túnel da Covanca', frase: 'Dentro da serra, o grave bate mais forte.', piso: 'rodovia', muro: ['#c9c2ae', '#bdb6a3', .9], t: [.5, .5], c: ['#3a582c', '#3a582c'] },
  { nome: 'Jacarepaguá', frase: 'Da serra para a planície, sem freio.', piso: 'rodovia', muro: ['#b0aba0', '#a5a095', .85], t: [.3, .2], c: ['#476a34', '#476a34'] },
  { nome: 'Copacabana, por dentro', frase: 'Farmácia, padaria, farmácia, camelô, farmácia.', piso: 'rua', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.045, .005], c: ['#d9c294', '#6d6a62'], rua: 3 },
  { nome: 'Ramos e Bonsucesso', frase: 'Subúrbio: cadeira na calçada e todo mundo se conhece.', piso: 'rua', muro: ['#b9a88f', '#a89880', .9], t: [.01, .01], c: ['#75695a', '#6f675a'], rua: 2.6 },
  { nome: 'Ipanema, por dentro', frase: 'Dois quarteirões da praia, dez salários de aluguel.', piso: 'rua', muro: ['#cfcabd', '#c4bfb2', .28], t: [.005, .005], c: ['#6d6a62', '#6d6a62'], rua: 3 },
  { nome: 'Ponte Rio–Niterói', frase: 'Treze quilômetros de mar. A cidade inteira na sua frente.', piso: 'rodovia', muro: ['#c9c3b4', '#beb8a9', 0.85], t: [-.1, -.1], c: ['#6d6a5a', '#6d6a5a'] },
  { nome: 'Zona Portuária', frase: 'Armazém, guindaste e mural. O porto virou passeio.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [-.05, .002], c: ['#6d6a62', '#6d6a62'], rua: 3.5 },
  { nome: 'Praça Mauá', frase: 'Onde a cidade acaba e a baía começa.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [-.012, .002], c: ['#a39c8e', '#7a746a'], rua: 4 },
  { nome: 'Avenida Rio Branco', frase: 'Cem anos derrubando prédio para subir outro.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#7a746a', '#7a746a'], rua: 4.5 },
  { nome: 'Rua Primeiro de Março', frase: 'Igreja, banco e sobrado. O Rio começou aqui.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#7a746a', '#7a746a'], rua: 3.4 },
  { nome: 'Avenida Antônio Carlos', frase: 'Ministério de um lado, tribunal do outro.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#7a746a', '#7a746a'], rua: 4 },
  { nome: 'Avenida Beira-Mar', frase: 'Era beira. Aterraram o mar.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [-.002, .002], c: ['#58743e', '#7a746a'], rua: 4 },
  { nome: 'Cinelândia', frase: 'Teatro, biblioteca e protesto na mesma praça.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#a39c8e', '#7a746a'], rua: 4.5 },
  { nome: 'Avenida Chile', frase: 'Concreto, vidro e petróleo.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#6a7450', '#6a7450'], rua: 4 },
  { nome: 'Arcos da Lapa', frase: 'Aqueduto, bonde, samba. Nessa ordem.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#8a8274', '#8a8274'], rua: 3.2 },
  { nome: 'Rua do Lavradio', frase: 'Antiquário de dia, gafieira de noite.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#8a8274', '#8a8274'], rua: 3.2 },
  { nome: 'Saara', frase: 'Tem de tudo. E se não tiver, o vizinho arruma.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#8a8274', '#8a8274'], rua: 3.2 },
  { nome: 'Pedra do Sal', frase: 'Pequena África: o samba nasceu nesta esquina.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', 0.2], t: [.002, .002], c: ['#8a8274', '#8a8274'], rua: 3.2 },
  { nome: 'Leblon', frase: 'Novela das nove, pôr do sol e Dois Irmãos no fim da rua.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [-.085, .01], c: ['#d9c294', '#6d6a62'], mar: 1, rua: 4 },
  { nome: 'São Conrado', frase: 'Shopping de um lado, Rocinha do outro. A subida começa agora.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.005, .005], c: ['#5b6b3c', '#5b6b3c'], rua: 3.5 },
  { nome: 'Gávea', frase: 'Aqui se corria Grande Prêmio nos anos 30. O apelido era Trampolim do Diabo.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#4d6334', '#4d6334'], rua: 3 },
];
const LP = TRACO.lapa.da, parte = (n, a, b) => { RUAS['lapa_' + n] = { da: LP.slice(a, b), dy: [] }; return ['lapa_' + n, 0, 0]; }; RUAS.largo = { da: TRACO.largo.da, dy: TRACO.largo.da.map((_, i, a) => i > a.length - 88 ? 24 * Math.min(1, (i - a.length + 88) / 14) : 0) };
// Orla em tamanho real: plana até o fim do Leblon, depois a Niemeyer sobe pelo costão
const OD = TRACO_ORLA.da, OF = TRACO_ORLA.fim, parteO = (n, a, b, ...r) => { b = Math.min(b, OD.length); RUAS['orla_' + n] = { da: OD.slice(a, b), dy: Array.from({ length: b - a }, (_, i) => { const u = a + i - OF; return 100 * (u < 8 ? 0 : u < 150 ? .27 * Math.min(1, (u - 8) / 24, (150 - u) / 24) : .05 * Math.sin((u - 150) / 34)); }) }; return ['orla_' + n, 0, 0, ...r]; };
const GD = TRACO_GAVEA, parteG = (n, a, b, ...r) => { b = Math.min(b, GD.da.length); RUAS['gav_' + n] = { da: GD.da.slice(a, b), dy: GD.dy.slice(a, b) }; return ['gav_' + n, 0, 0, ...r]; };
const reais = n => TRACO[n].ramos.map(r => ({ ...r, abre: 1, larg: 9.5, piso: 'rua', porta: 'aberta' }));
// trecho = [comprimento, curva em graus (+ direita), desnível, largura, zona, altura livre embaixo, tipo]
// ou [nome em ruas.js, , , largura, zona, altura livre]: rua real, com o desenho e a subida de verdade
// 'vao' na via principal é só um lugar marcante (ponte, mirante): a rua passa inteira. Pulo de verdade só nos caminhos alternativos (salto)
const NIE = (() => { const n = RUAS.niemeyer, k = Math.round(n.da.length * .42), m = i => (n.dy[i] || 0) / 100; let y = 9; for (let i = 0; i < k; i++) y += m(i); RUAS.niemeyer2 = { da: n.da.slice(k), dy: n.dy.slice(k) }; return { y, k }; })();
export const PISTAS = [
  { id: 'morro', nome: 'Do Morro ao Baile', titulo: ['Do Morro', 'ao Baile'], sub: 'Lapa, Santa Teresa, Floresta, Rocinha', cidade: 'largo', rumo: TRACO.largo.rumo * 180 / Math.PI, y: 14, mar: -26, hora: [.3, .95],
    mapa: [...MAPA.largo,[-43.1831,-22.9162],[-43.1841,-22.916],[-43.1846,-22.9166],[-43.1845,-22.9178],[-43.1833,-22.9185],[-43.1835,-22.9192],[-43.1848,-22.92],[-43.1848,-22.9211],[-43.1857,-22.9216],[-43.1865,-22.9217],[-43.1876,-22.922],[-43.1879,-22.9225],[-43.1876,-22.9236],[-43.1877,-22.9243],[-43.1883,-22.9243],[-43.1891,-22.9249],[-43.1898,-22.9247],[-43.1908,-22.9257],[-43.1917,-22.9264],[-43.1927,-22.9273],[-43.2416,-22.9658],[-43.2419,-22.9664],[-43.2425,-22.9672],[-43.2436,-22.9671],[-43.244,-22.9668],[-43.2445,-22.9665],[-43.2452,-22.9663],[-43.2458,-22.9657],[-43.2464,-22.9658],[-43.2467,-22.967],[-43.2466,-22.9675],[-43.2471,-22.968],[-43.2477,-22.9682],[-43.2483,-22.9676],[-43.2492,-22.9673],[-43.2493,-22.9678],[-43.2496,-22.9681],[-43.2506,-22.9678],[-43.2513,-22.9679],[-43.2518,-22.9689],[-43.2526,-22.9688],[-43.2534,-22.9688],[-43.2542,-22.9691],[-43.2541,-22.9699],[-43.2555,-22.9705],[-43.2554,-22.9709],[-43.2546,-22.9712],[-43.254,-22.9715],[-43.2532,-22.972],[-43.2523,-22.9727],[-43.251,-22.9727],[-43.2502,-22.973],[-43.2488,-22.9813],[-43.2478,-22.9817],[-43.2467,-22.9815],[-43.2456,-22.9823],[-43.2463,-22.9824],[-43.2476,-22.9828],[-43.2471,-22.9832],[-43.246,-22.9839],[-43.2452,-22.9848],[-43.244,-22.9855],[-43.2432,-22.9858],[-43.2435,-22.9859],[-43.2445,-22.986],[-43.2454,-22.9864],[-43.2455,-22.9868],[-43.2474,-22.9865],[-43.2476,-22.9866],[-43.2465,-22.9871],[-43.2458,-22.9874],[-43.2454,-22.9876],[-43.245,-22.9879],[-43.2455,-22.9878],[-43.2462,-22.9876],[-43.247,-22.9881],[-43.2481,-22.988],[-43.2489,-22.9885],[-43.2498,-22.989],[-43.2511,-22.9894],[-43.2516,-22.9893],[-43.2517,-22.9894],[-43.2515,-22.9895],[-43.2523,-22.9896],[-43.2522,-22.9899],[-43.2524,-22.9908],[-43.2533,-22.9913],[-43.2539,-22.992]],
    trechos: [
      ['largo', 0, 0, 19, 0, 0, ''],
      ['murtinho', 0, 0, 15, 1, 0, ''], ['alexandrino', 0, 0, 15, 2, 0, ''], [110, 30, 8, 15, 3, 0, ''],
      ['horto', 0, 0, 16, 3, 0, ''], [60, 0, 3, 16, 4, 1, ''], [20, 0, 1, 16, 4, 13, 'vao'], [60, 0, 3, 16, 4, 0, ''], ['castorina', 0, 0, 16, 3, 0, ''], ['mirante', 0, 0, 16, 5, 0, ''],
      [40, 0, 0, 16, 5, 1, ''], [24, 0, -1, 16, 5, 14, 'vao'], [140, 30, -20, 17, 6, 0, ''], ['gavea', 0, 0, 17, 6, 0, ''], [60, 0, -2, 16, 6, 2, ''], [20, 0, -2, 15, 7, 12, 'vao'], [50, 0, -5, 15, 7, 3, ''],
      ['rocinha', 0, 0, 15, 7, 0, ''], [180, 0, -4, 17, 7, 0, ''], [170, 0, 0, 17, 7, 0, 'fim']],
    atalhos: [] },
  { id: 'orla', nome: 'Do Copa ao Vidigal', titulo: ['Do Copa', 'ao Vidigal'], sub: 'Copacabana, Arpoador, Ipanema, Leblon, Vidigal', rumo: TRACO_ORLA.rumo * 180 / Math.PI, y: 7, mar: 0, hora: [.12, .72], cidade: 'orla', orla: 1, mapa: MAPA_ORLA,
    trechos: [parteO('copa', 0, 636, 24, 8, 0, ''), parteO('otaviano', 636, 774, 20, 20, 0, ''), parteO('ipanema', 774, 1318, 23, 9, 0, ''), parteO('leblon', 1318, OF, 23, 36, 0, ''), parteO('niemeyer', OF, OD.length - 50, 15.5, 10, 0, ''), parteO('fim', OD.length - 50, OD.length, 17, 10, 0, 'fim')],
    atalhos: [] },
  { id: 'linhas', nome: 'Linhas de Fuga', titulo: ['Linhas', 'de Fuga'], sub: 'Linha Vermelha, Bonsucesso, Av. Brasil, Linha Amarela', rumo: 345, y: 22, mar: 0, hora: [.4, .85],
    mapa: [[-43.2152,-22.8926],[-43.2158,-22.8903],[-43.2169,-22.8891],[-43.2212,-22.8888],[-43.2233,-22.8879],[-43.2262,-22.885],[-43.2273,-22.8846],[-43.2296,-22.8826],[-43.2321,-22.8783],[-43.2322,-22.8752],[-43.2332,-22.8659],[-43.2338,-22.8633],[-43.2322,-22.8607],[-43.2328,-22.8596],[-43.248,-22.856],[-43.254,-22.863],[-43.2735,-22.8758],[-43.2764,-22.8769],[-43.2784,-22.8793],[-43.284,-22.8819],[-43.2891,-22.8833],[-43.2926,-22.8868],[-43.2989,-22.892],[-43.299,-22.892],[-43.2989,-22.892],[-43.3019,-22.8975],[-43.305,-22.9055],[-43.3072,-22.907],[-43.3096,-22.9069],[-43.3124,-22.9068],[-43.3146,-22.9081],[-43.3183,-22.914],[-43.3272,-22.9195],[-43.3321,-22.9222],[-43.3402,-22.9258],[-43.3372,-22.9374],[-43.3394,-22.9385],[-43.3422,-22.9394],[-43.3437,-22.9404],[-43.3443,-22.9409],[-43.3451,-22.9411],[-43.3461,-22.9439],[-43.3466,-22.9459],[-43.3484,-22.9494],[-43.3497,-22.9516],[-43.354,-22.9527],[-43.3566,-22.9535],[-43.3576,-22.9545],[-43.3583,-22.9566],[-43.3585,-22.9593],[-43.3581,-22.9653],[-43.3591,-22.9686],[-43.3614,-22.9709],[-43.3638,-22.9738],[-43.3652,-22.9774],[-43.366,-22.9808],[-43.3661,-22.9836],[-43.3661,-22.9836]],
    trechos: [
      ['vermelha', 0, 0, 20, 15, 10, ''], [150, -26, -9, 19, 15, 1, ''], [56, -78, 0, 20, 21, 0, 'esq'], [120, 0, 0, 18, 21, 0, ''], [56, 84, 0, 20, 21, 0, 'esq'], [150, -10, 0, 18, 21, 0, ''], [56, -84, 0, 20, 21, 0, 'esq'], [110, 0, 0, 18, 21, 0, ''], [56, 80, 0, 20, 21, 0, 'esq'], [90, 0, 0, 18, 21, 0, ''], [260, -30, 0, 22, 16, 0, ''], [300, 10, 0, 22, 16, 0, ''], [210, -52, 4.9, 20, 16, 1, ''], [120, -10, 6, 19, 17, 1, ''], ['amarela', 0, 0, 19, 17, 0, ''], [120, 0, 7, 19, 17, 0, ''], [120, 0, 0, 18, 18, 0, ''], [240, -26, -4, 18, 18, 0, ''], [240, 22, -6, 18, 18, 0, ''], ['jacare', 0, 0, 18, 19, 0, ''], [70, 0, 3.3, 18, 19, 5, ''], [20, 0, -2.2, 18, 19, 12, 'vao'], [16, 0, -1.8, 18, 19, 0, ''], [250, -10, -4, 19, 19, 0, ''], [260, 8, 0, 25, 13, 0, ''], [56, 82, 0, 22, 13, 0, 'esq'], [110, 0, 0, 20, 13, 0, ''], [56, -82, 0, 22, 13, 0, 'esq'], [170, 0, 0, 22, 13, 0, ''], [170, 0, 0, 22, 13, 0, 'fim']],
    atalhos: [] },
  { id: 'centro', nome: 'Centro Velho', titulo: ['Centro', 'Velho'], sub: 'Ponte, Praça Mauá, Candelária, Praça XV, Cinelândia, Lapa', rumo: 219.66, y: 27, mar: 0, hora: [.12, .62], centro: 1, cidade: 'centro',
    mapa: [[-43.17,-22.877],[-43.199,-22.885],[-43.201,-22.8915],[-43.1897,-22.893],[-43.1892,-22.8932],[-43.1886,-22.8933],[-43.1881,-22.8935],[-43.1876,-22.8936],[-43.1871,-22.8938],[-43.1866,-22.894],[-43.1861,-22.8942],[-43.1856,-22.8944],[-43.1851,-22.8946],[-43.1846,-22.8948],[-43.1841,-22.895],[-43.1836,-22.8952],[-43.1831,-22.8954],[-43.1826,-22.8956],[-43.1821,-22.8958],[-43.1815,-22.896],[-43.1811,-22.8963],[-43.1808,-22.8967],[-43.1806,-22.8971],[-43.1803,-22.8976],[-43.1801,-22.8981],[-43.18,-22.8985],[-43.1798,-22.899],[-43.1796,-22.8995],[-43.1795,-22.9],[-43.1793,-22.9005],[-43.1792,-22.901],[-43.1787,-22.9012],[-43.1782,-22.9012],[-43.1776,-22.9012],[-43.1771,-22.901],[-43.1766,-22.9011],[-43.1764,-22.9016],[-43.1761,-22.902],[-43.1758,-22.9025],[-43.1755,-22.9029],[-43.1752,-22.9033],[-43.1749,-22.9037],[-43.1746,-22.9041],[-43.1743,-22.9046],[-43.1741,-22.905],[-43.1738,-22.9054],[-43.1735,-22.9059],[-43.1733,-22.9064],[-43.1732,-22.9069],[-43.173,-22.9073],[-43.1729,-22.9078],[-43.1727,-22.9083],[-43.1725,-22.9088],[-43.1724,-22.9093],[-43.1722,-22.9098],[-43.1721,-22.9102],[-43.1719,-22.9107],[-43.172,-22.9112],[-43.1723,-22.9116],[-43.1728,-22.9119],[-43.1732,-22.9122],[-43.1736,-22.9125],[-43.1741,-22.9128],[-43.1746,-22.9128],[-43.1749,-22.9125],[-43.1751,-22.912],[-43.1753,-22.9115],[-43.1754,-22.911],[-43.1756,-22.9105],[-43.1758,-22.9101],[-43.1759,-22.9096],[-43.1761,-22.9091],[-43.1762,-22.9086],[-43.1765,-22.9082],[-43.177,-22.9081],[-43.1775,-22.9083],[-43.178,-22.9084],[-43.1785,-22.9085],[-43.1791,-22.9086],[-43.1796,-22.9088],[-43.1801,-22.909],[-43.1801,-22.9095],[-43.1799,-22.91],[-43.1798,-22.9105],[-43.1796,-22.9109],[-43.1794,-22.9114],[-43.1793,-22.9119],[-43.1791,-22.9124],[-43.1791,-22.9129],[-43.1795,-22.9132],[-43.1801,-22.9132],[-43.1806,-22.9131],[-43.1811,-22.9131],[-43.1817,-22.913]],
    trechos: [
      [820, -6, -4, 21, 23, 24, ''], [240, -60, -13, 20, 23, 8, ''], [240, -4, -7, 22, 16, 1, ''], [140, -42, 0, 23, 16, 0, ''],
      ['porto', 0, 0, 24, 24, 0, ''], ['maua', 0, 0, 25, 25, 0, ''], ['riobranco', 0, 0, 26, 26, 0, ''], ['vargas', 0, 0, 26, 26, 0, ''], ['marco', 0, 0, 21, 27, 0, ''], ['castelo', 0, 0, 27, 28, 0, ''], ['beiramar', 0, 0, 26, 29, 0, ''], ['cinelandia', 0, 0, 25, 30, 0, ''], ['chile', 0, 0, 26, 31, 0, ''], ['lapa', 0, 0, 20, 32, 0, ''], ['lapafim', 0, 0, 20, 32, 0, 'fim']],
    atalhos: [] },
  { id: 'lapa', nome: 'Lapa até o Porto', titulo: ['Lapa', 'até o Porto'], sub: 'Lavradio, Tiradentes, Pedra do Sal, Praça Mauá, Rio Branco inteira', rumo: TRACO.lapa.rumo * 180 / Math.PI, y: 4, mar: 0, hora: [.16, .78], cidade: 'lapa', mapa: MAPA.lapa,
    trechos: [[...parte('a', 0, 78), 21, 32, 0, ''], [...parte('b', 78, 243), 20, 33, 0, ''], [...parte('c', 243, 449), 21, 34, 0, ''], [...parte('d', 449, 736), 20, 35, 0, ''], [...parte('e', 736, 786), 24, 25, 0, ''], [...parte('f', 786, 1140), 26, 26, 0, ''], [...parte('g', 1140, 1262), 26, 30, 0, ''], [...parte('h', 1262, 1326), 22, 32, 0, ''], [...parte('i', 1326, LP.length), 22, 32, 0, 'fim']], atalhos: reais('lapa') },
  { id: 'barra', orla: 1, nome: 'Costa da Barra', titulo: ['Costa', 'da Barra'], sub: 'Niemeyer, São Conrado, Joá, Barra, Recreio', rumo: 232, y: NIE.y, mar: 0, hora: [.12, .72],
    mapa: [[-43.235,-22.995],[-43.236,-22.9964],[-43.2375,-22.9972],[-43.2398,-22.9979],[-43.2414,-23.0],[-43.2435,-23.0],[-43.244,-23.0006],[-43.246,-23.0006],[-43.246,-23.0006],[-43.2707,-22.9991],[-43.2724,-22.9995],[-43.2734,-23.0002],[-43.2751,-23.002],[-43.2777,-23.0038],[-43.28,-23.0055],[-43.2838,-23.0072],[-43.2861,-23.0083],[-43.2874,-23.0096],[-43.2877,-23.0099],[-43.3,-23.0118],[-43.33,-23.0112],[-43.367,-23.0107],[-43.3954,-23.0132],[-43.4196,-23.0168],[-43.4398,-23.0205],[-43.4595,-23.0256]],
    trechos: [
      ['niemeyer2', 0, 0, 15, 10, 0, ''], [60, 0, -4, 15, 10, 2, ''], [20, 0, -1, 15, 10, 10, 'vao'], [120, 0, -8, 16, 10, 0, ''], [220, -22, 0, 23, 11, 0, ''], [140, 0, 16, 16, 12, 10, ''], ['joa', 0, 0, 16, 12, 20, ''], [24, 0, 0, 16, 12, 18, 'vao'], [150, 0, -14, 16, 12, 8, ''], [330, -10, 0, 25, 13, 0, ''], [280, 8, 0, 25, 13, 0, ''], [240, -14, 0, 25, 13, 0, ''], [180, 16, 0, 22, 14, 0, ''], [56, 80, 0, 20, 14, 0, 'esq'], [80, 0, 0, 20, 14, 0, ''], [56, -80, 0, 20, 14, 0, 'esq'], [130, 0, 0, 20, 14, 0, ''], [170, 0, 0, 20, 14, 0, 'fim']],
    atalhos: [] },
  { id: 'rocinha', nome: 'Trampolim do Diabo', titulo: ['Trampolim', 'do Diabo'], sub: 'São Conrado, Rocinha, Estrada da Gávea, Marquês de São Vicente', rumo: GD.rumo * 180 / Math.PI, y: GD.y, mar: 0, hora: [.25, .85], cidade: 'gavea', mapa: MAPA_GAVEA,
    trechos: [parteG('sc', 0, 440, 19, 37, 0, ''), parteG('roc', 440, 985, 13, 7, 0, ''), parteG('alto', 985, 1140, 14, 38, 0, ''), parteG('gavea', 1140, GD.da.length - 46, 17, 38, 0, ''), parteG('fim', GD.da.length - 46, GD.da.length, 17, 38, 0, 'fim')],
    atalhos: [] },
];
// de/ate em amostras da pista principal
PISTAS[0].atalhos = [
  { de: 259, ate: 367, lado: -1, abre: 1.05, onda: 12, larg: 9.5, nome: 'Ladeira do Castro', piso: 'pedra', porta: 'aberta' },
  { de: 309, ate: 417, lado: 1, abre: 1.05, onda: 12, larg: 9.5, nome: 'Rua Triunfo', piso: 'pedra', porta: 'aberta' },
  { de: 479, ate: 579, lado: -1, abre: 1.05, onda: -12, sobe: 3, livre: 5, salto: 12, nome: 'De Laje em Laje', piso: 'laje', porta: 'tabua' },
  { de: 539, ate: 647, lado: 1, abre: 1.05, onda: -12, nome: 'Viela do Varal', piso: 'beco', porta: 'pano' },
  { de: 684, ate: 744, lado: 1, abre: 1.05, onda: -12, nome: 'Grota Funda', piso: 'terra', porta: 'mata' },
  { de: 709, ate: 817, lado: -1, abre: 1.05, onda: 12, salto: 12, nome: 'Trilha do Aqueduto', piso: 'terra', porta: 'mata' },
  { de: 779, ate: 879, lado: 1, abre: 1.05, onda: -12, larg: 9.5, nome: 'Caminho do Horto', piso: 'terra', porta: 'aberta' },
  { de: 934, ate: 1002, lado: -1, abre: 1.05, onda: -12, nome: 'Trilha da Onça', piso: 'terra', porta: 'mata' },
  { de: 959, ate: 1043, lado: 1, abre: 1.05, onda: -12, nome: 'Trilha do Bambuzal', piso: 'terra', porta: 'mata' },
  { de: 1064, ate: 1156, lado: -1, abre: 1.05, onda: -12, nome: 'Picada da Neblina', piso: 'terra', porta: 'mata' },
  { de: 1124, ate: 1200, lado: 1, abre: 1.05, onda: 12, salto: 16, nome: 'Rampa do Mirante', piso: 'terra', porta: 'mata' },
  { de: 1234, ate: 1334, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Rua dos Fundos', piso: 'asfalto', porta: 'aberta' },
  { de: 1294, ate: 1378, lado: -1, abre: 1.05, onda: -12, nome: 'Entrada de Serviço', piso: 'pedra', porta: 'tabua' },
  { de: 1399, ate: 1507, lado: 1, abre: 1.05, onda: 12, nome: 'Beco do Mototáxi', piso: 'beco', porta: 'aberta' },
  { de: 1419, ate: 1463, lado: -1, abre: 1.05, onda: -12, nome: 'Quebrada do Grave', piso: 'laje', porta: 'pano' },
  { de: 1544, ate: 1628, lado: 1, abre: 1.05, onda: 12, sobe: 3, livre: 5, salto: 12, nome: 'Caminho do Boiadeiro', piso: 'laje', porta: 'tabua' },
  { de: 1584, ate: 1700, lado: -1, abre: 1.05, onda: 12, nome: 'Travessa da Roupa Suja', piso: 'beco', porta: 'pano' },
  { de: 1664, ate: 1748, lado: 1, abre: 1.05, onda: -12, nome: 'Laje da Escolinha', piso: 'laje', porta: 'tabua' },
];
PISTAS[1].atalhos = [...TRACO_ORLA.ramos.map((r, i) => ({ ...r, abre: 1, larg: 9.5, zona: i < 2 ? Z.COPAIN : Z.IPAIN, piso: 'rua', porta: 'aberta' })),
  { de: OF + 60, ate: OF + 160, lado: 1, abre: 1.05, onda: -12, nome: 'Subida do Vidigal', piso: 'beco', porta: 'aberta' },
  { de: OF + 130, ate: OF + 236, lado: -1, abre: 1.05, onda: 12, salto: 12, nome: 'Costão do Vidigal', piso: 'terra', porta: 'mata' },
  { de: OF + 190, ate: OF + 320, lado: 1, abre: 1.05, onda: 12, nome: 'Beco da Vista', piso: 'beco', porta: 'pano' },
];
const ANT = [
  { de: 95, ate: 203, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Rua Barata Ribeiro', piso: 'rua', porta: 'aberta' },
  { de: 265, ate: 357, lado: 1, abre: 1.05, onda: -12, nome: 'Galeria do Posto', piso: 'pedra', porta: 'pano' },
  { de: 445, ate: 569, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Beira do Canal', piso: 'rua', porta: 'aberta' },
  { de: 480, ate: 516, lado: 1, abre: 1.3, nome: 'Beco do Arpoador', piso: 'pedra', porta: 'pano' },
  { de: 695, ate: 803, lado: 1, abre: 1.05, onda: -12, nome: 'Subida do Vidigal', piso: 'beco', porta: 'aberta' },
  { de: 765, ate: 873, lado: -1, abre: 1.05, onda: 12, salto: 12, nome: 'Costão do Vidigal', piso: 'terra', porta: 'mata' },
  { de: 845, ate: 985, lado: 1, abre: 1.05, onda: 12, nome: 'Beco da Vista', piso: 'beco', porta: 'pano' },
  { de: 915, ate: 1071, lado: -1, abre: 1.05, onda: 12, livre: 7, nome: 'Passarela do Costão', piso: 'laje', porta: 'mata' },
  { de: 1125, ate: 1201, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Estrada do Joá', piso: 'asfalto', porta: 'aberta' },
  { de: 1145, ate: 1245, lado: -1, abre: 1.05, onda: 12, livre: 10, salto: 16, nome: 'Obra Parada', piso: 'laje', porta: 'tabua' },
  { de: 1285, ate: 1369, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Estrada das Canoas', piso: 'asfalto', porta: 'aberta' },
  { de: 1390, ate: 1490, lado: -1, abre: 1.05, onda: 12, livre: 10, salto: 12, nome: 'Ponte Velha', piso: 'terra', porta: 'tabua' },
  { de: 1525, ate: 1601, lado: -1, abre: 1.05, onda: 12, nome: 'Rua do Quebra-Mar', piso: 'asfalto', porta: 'aberta' },
  { de: 1570, ate: 1654, lado: 1, abre: 1.05, onda: 12, nome: 'Fundos do Shopping', piso: 'pedra', porta: 'tabua' },
  { de: 1695, ate: 1795, lado: 1, abre: 1.05, onda: 12, larg: 9.5, nome: 'Rua do Pontal', piso: 'rua', porta: 'aberta' },
  { de: 1740, ate: 1816, lado: -1, abre: 1.05, onda: -12, nome: 'Rua da Reserva', piso: 'asfalto', porta: 'mata' },
];

PISTAS[2].atalhos = [
  { de: 55, ate: 131, lado: -1, abre: 1.05, onda: 12, larg: 9.5, livre: 8, salto: 16, nome: 'Alça Inacabada', piso: 'rodovia', porta: 'tabua' },
  { de: 90, ate: 214, lado: 1, abre: 1.05, onda: -12, livre: 8, nome: 'Acostamento do Caju', piso: 'rodovia', porta: 'aberta' },
  { de: 255, ate: 331, lado: 1, abre: 1.05, onda: -12, nome: 'Beco da Maré', piso: 'laje', porta: 'pano' },
  { de: 300, ate: 400, lado: -1, abre: 1.05, onda: -12, nome: 'Rampa da Vila', piso: 'beco', porta: 'pano' },
  { de: 365, ate: 457, lado: 1, abre: 1.05, onda: -12, larg: 10, nome: 'Rua do Coreto', piso: 'rua', porta: 'aberta' },
  { de: 435, ate: 503, lado: -1, abre: 1.05, onda: 12, nome: 'Beco da Feira', piso: 'rua', porta: 'pano' },
  { de: 605, ate: 697, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Pista Lateral', piso: 'asfalto', porta: 'aberta' },
  { de: 645, ate: 793, lado: -1, abre: 1.05, onda: 12, nome: 'Fábrica Fechada', piso: 'laje', porta: 'tabua' },
  { de: 735, ate: 899, lado: 1, abre: 1.05, onda: 12, larg: 10, nome: 'Rua Dois de Maio', piso: 'asfalto', porta: 'aberta' },
  { de: 770, ate: 862, lado: 1, abre: 1.05, onda: 12, sobe: 2, salto: 14, nome: 'Barranco do Encantado', piso: 'terra', porta: 'mata' },
  { de: 835, ate: 919, lado: -1, abre: 1.05, onda: -12, nome: 'Fura-Pedágio', piso: 'terra', porta: 'mata' },
  { de: 970, ate: 1054, lado: 1, abre: 1.05, onda: 12, nome: 'Pátio das Sucatas', piso: 'laje', porta: 'tabua' },
  { de: 1245, ate: 1337, lado: 1, abre: 1.05, onda: -12, larg: 10, nome: 'Estrada Velha', piso: 'asfalto', porta: 'aberta' },
  { de: 1290, ate: 1382, lado: -1, abre: 1.05, onda: 12, salto: 12, nome: 'Trilha da Serra', piso: 'terra', porta: 'mata' },
  { de: 1420, ate: 1496, lado: -1, abre: 1.05, onda: 12, sobe: 2, salto: 14, nome: 'Barranco do Pau-Ferro', piso: 'terra', porta: 'mata' },
  { de: 1520, ate: 1620, lado: 1, abre: 1.05, onda: 12, nome: 'Fundos do Shopping', piso: 'pedra', porta: 'tabua' },
  { de: 1565, ate: 1649, lado: -1, abre: 1.05, onda: 12, nome: 'Rua do Quebra-Mar', piso: 'asfalto', porta: 'aberta' },
];
PISTAS[3].atalhos = [...reais('centro'),
  { de: 970, ate: 1046, lado: -1, abre: 1.05, onda: 12, nome: 'Obra do Metrô', piso: 'laje', porta: 'tabua', sobe: 3, livre: 5, salto: 12 },
  { de: 1105, ate: 1173, lado: -1, abre: 1.05, onda: 12, larg: 10, nome: 'Pista do Aterro', piso: 'asfalto', porta: 'aberta' },
  { de: 1450, ate: 1526, lado: -1, abre: 1.3, onda: 0, nome: 'Beco do Rato', piso: 'beco', porta: 'pano' },
];
// atalhos da costa: os mesmos da pista antiga, contados a partir do novo começo
{ const antes = (() => { let n = 0; for (const [L] of [['atlantica1'], [56], [100], [56], [250], [56], [90], [56], ['atlantica2'], [170], [190], [56], [90], [56], [210], [56], [90], [56], [150]]) n += RUAS[L] ? RUAS[L].da.length : Math.round(L / PASSO); return n + NIE.k; })(); PISTAS[5].atalhos = ANT.map(a => ({ ...a, de: a.de - antes, ate: a.ate - antes })).filter(a => a.de > 36); }
PISTAS[6].atalhos = GD.ramos.map((r, i) => ({ ...r, larg: i < 2 ? 8 : 9, zona: i < 2 ? Z.ROCINHA : Z.GAVEA, piso: i < 2 ? 'beco' : 'rua', porta: 'aberta' }));
export const P = {};
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
export function carregar(k, extra) {
  const T = PISTAS[k], V = ['x', 'y', 'z', 'a', 'k', 'b', 'sl', 'w', 'zona', 'vao', 'livre', 'tipo', 'ramo', 'eq', 'rua']; for (const v of V) P[v] = []; P.n = 0; P.vaos = []; P.marcos = []; P.ramos = []; P.pista = T; P.num = k; P.orla = !!T.orla; P.plana = k === 3 || k === 4; P.ab = [[], []];
  let a = T.rumo * Math.PI / 180, x = 0, z = 0, dys = [], run = [], r = 0; P.ini = [];
  for (const [L, curva, dy, w, zona, livre, tipo] of T.trechos) {
    const real = RUAS[L], n = real ? real.da.length : Math.round(L / PASSO), pe = []; let soma = 0; P.ini.push(P.n);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = Math.min(1, Math.min(t, 1 - t) / (tipo === 'esq' ? .2 : .3)); pe.push(q); soma += q; }
    if (tipo === 'vao') P.marcos.push({ i0: P.n, i1: P.n + n }); if (tipo === 'fim') P.fim = P.n;
    for (let i = 0; i < n; i++) { const da = real ? real.da[i] * Math.PI / 1800 : curva * Math.PI / 180 * pe[i] / soma; a += da; P.x.push(x); P.z.push(z); P.a.push(a); P.k.push(da / PASSO); P.w.push(w); P.zona.push(zona); P.livre.push(livre); P.tipo.push(tipo === 'vao' ? '' : tipo); P.vao.push(false); P.ramo.push(-1); P.rua.push(tipo === 'vao' || livre > 2.5 || tipo === 'escada' ? 0 : ZONAS[zona].rua || 0); P.eq.push(P.n); dys.push(real ? (real.dy[i] || 0) / 100 : dy / n); run.push(r); x += Math.sin(a) * PASSO; z -= Math.cos(a) * PASSO; P.n++; }
  }
  const n = P.n, suav = (v, m, reps) => { for (let q = 0; q < reps; q++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) if (run[j] === run[i]) { s += o[j]; c++; } v[i] = s / c; } } };
  P.ct = T.cidade || ''; P.cfim = 0; P.i0 = 0; if (T.centro) { P.i0 = P.zona.indexOf(Z.PORTO); P.org = { x: P.x[P.i0] - CENTRO.x, z: P.z[P.i0] - CENTRO.z }; P.cfim = P.n; } else if (P.ct) { P.org = { x: P.x[0] - TRACO[P.ct].x, z: P.z[0] - TRACO[P.ct].z }; P.cfim = P.ct === 'orla' ? OF : k ? P.n : TRACO.largo.da.length - 40; }
  suav(dys, 8, 3); suav(P.w, 5, 1); suav(P.livre, 5, 1); let y = T.y; for (let i = 0; i < n; i++) { P.y.push(y); y += dys[i]; }
  P.b = P.k.map((k, i) => P.rua[i] ? cl(k * 2, -.05, .05) : cl(k * 11, -.15, .15)); P.esq = []; T.trechos.forEach((t, j) => { if (t[6] === 'esq') P.esq.push({ i: P.ini[j], f: (P.ini[j + 1] || n) - 1, d: Math.sign(t[1]) }); }); for (let q = 0; q < 2; q++) { const o = P.rua.slice(); for (let i = 1; i < n - 1; i++) if (o[i] && !(o[i - 1] && o[i + 1])) P.rua[i] = 0; } suav(P.b, 4, 2); if (P.ct) for (let i = P.i0; i < P.cfim; i++) P.b[i] *= .25; P.t = n;
  inclinar(0, n);
  for (const at of extra || T.atalhos) ramo(at);
  for (const v of P.vaos) { const s = P.sl[v.i0 - 1], c = 1 / Math.hypot(1, s), alvo = (v.i1 - v.i0) * PASSO + (v.curto ? 4 : 6), ya = P.y[v.i1 + (v.curto ? 1 : 2)] - P.y[v.i0 - 1]; let vel = 12; for (; vel < 90; vel += .5) { const t = alvo / (vel * c); if (vel * c * s * t - G * t * t / 2 >= ya) break; } v.vel = vel; }
}
function inclinar(a, b) { for (let i = a; i < b; i++) { const j = (i < b - 1 && P.vao[i + 1] === P.vao[i]) ? i : i - 1; P.sl[i] = (P.y[Math.max(a, j) + 1] - P.y[Math.max(a, j)]) / PASSO; } }
// atalho: curva suave que sai pela lateral da pista e volta mais na frente
function ramo(at) {
  const { de, ate, lado, larg = 8.5, salto = 0, livre = 0, onda = 0, abre = .95, sobe = 0 } = at, fa = .3, q0 = ponto(de + 2, lado * P.w[de] / 2), q1 = ponto(ate - 2, lado * P.w[ate] / 2), h0 = q0.a + lado * fa, h1 = q1.a - lado * fa, d = Math.hypot(q1.x - q0.x, q1.z - q0.z), m = d * abre;
  const t0 = [Math.sin(h0) * m, P.sl[de] * m, -Math.cos(h0) * m], t1 = [Math.sin(h1) * m, P.sl[ate] * m, -Math.cos(h1) * m], A = [q0.x, q0.y, q0.z], B = [q1.x, q1.y, q1.z];
  const H = t => { const u = t * t, v = u * t; return [0, 1, 2].map(i => (2 * v - 3 * u + 1) * A[i] + (v - 2 * u + t) * t0[i] + (3 * u - 2 * v) * B[i] + (v - u) * t1[i]); }, nx = Math.cos(Math.atan2(q1.x - q0.x, q0.z - q1.z)), nz = Math.sin(Math.atan2(q1.x - q0.x, q0.z - q1.z)),
    // onda: o caminho serpenteia; sobe: passa por cima (laje, barranco)
    K = t => { const p = H(t), g = Math.sin(Math.PI * t) ** 2, o = onda * g * Math.sin(2 * Math.PI * t); return [p[0] + nx * o, p[1] + sobe * g, p[2] + nz * o]; };
  const pts = [A]; let ant = A, ac = 0; for (let i = 1; i <= 4000; i++) { const p = K(i / 4000), e = Math.hypot(p[0] - ant[0], p[2] - ant[2]); ac += e; ant = p; if (ac >= PASSO) { pts.push(p); ac -= PASSO; } }
  if (at.pts) { pts.length = 0; const n = at.pts.length; at.pts.forEach(([x, z, y], i) => pts.push([x + P.org.x, y !== undefined ? y : P.y[de] + (P.y[ate] - P.y[de]) * i / (n - 1), z + P.org.z])); }
  const b0 = P.t, N = pts.length, id = P.ramos.length, meio = N >> 1, nv = Math.round(salto / PASSO); let v0 = 1e9, v1 = 1e9; if (nv) { v0 = b0 + meio - (nv >> 1); v1 = v0 + nv; }
  pts.forEach((p, i) => { const q = pts[Math.min(N - 1, i + 1)], o = pts[Math.max(0, i - 1)], I = b0 + i, f = i / (N - 1); P.x[I] = p[0]; P.y[I] = p[1] - .04; P.z[I] = p[2]; P.a[I] = i < N - 1 ? Math.atan2(q[0] - p[0], -(q[2] - p[2])) : Math.atan2(p[0] - o[0], -(p[2] - o[2])); P.w[I] = larg + 6 * Math.max(0, 1 - Math.min(i, N - 1 - i) / 8); P.zona[I] = at.zona ?? P.zona[Math.round(de + (ate - de) * f)]; P.vao[I] = I >= v0 && I < v1; P.livre[I] = P.vao[I] ? 9 : livre * Math.min(1, Math.min(i, N - 1 - i) / 8); P.tipo[I] = at.piso || 'atalho'; P.rua[I] = at.pts && i > 9 && i < N - 10 ? 1.6 : 0; P.ramo[I] = id; P.eq[I] = de + 2 + (ate - de - 4) * f; P.b[I] = 0; });
  const ref = P.a[b0]; for (let i = b0 + 1; i < b0 + N; i++) P.a[i] = P.a[i - 1] + ang(P.a[i] - P.a[i - 1]); for (let i = b0; i < b0 + N; i++) P.k[i] = ((P.a[Math.min(b0 + N - 1, i + 1)] - P.a[Math.max(b0, i - 1)]) / (2 * PASSO)) || 0;
  P.t = b0 + N; if (nv) { P.vaos.push({ i0: v0, i1: v1, curto: 1 }); for (let j = 0; j <= 5; j++) P.y[v0 - 1 - j] += 1.1 * ((5 - j) / 5) ** 2; }
  inclinar(b0, b0 + N); P.ramos.push({ ...at, b0, b1: b0 + N, id });
  // onde o muro abre
  const S = lado < 0 ? 0 : 1; for (const [c, I0] of [[de, b0], [ate, b0 + N - 1]]) for (let i = Math.max(0, c - 14); i < Math.min(P.n, c + 16); i++) { const q = ponto(i, lado * P.w[i] / 2); let m = 1e9, mj = 0; for (let j = Math.max(b0, I0 - 18); j < Math.min(b0 + N, I0 + 18); j++) { const e = Math.hypot(P.x[j] - q.x, P.z[j] - q.z); if (e < m) { m = e; mj = j; } } if (m < P.w[mj] / 2 + .6) P.ab[S][i] = id + 1; }
}
export const limites = i => { const r = P.ramo[i] ?? -1; return r < 0 ? [0, P.n] : [P.ramos[r].b0, P.ramos[r].b1]; };
export function local(px, pz, dica, o, tras = 5, frente = 24) {
  const [lo, hi] = limites(dica); let m = 1e9, mi = lo;
  for (let i = Math.max(lo, dica - tras), f = Math.min(hi - 2, dica + frente); i <= f; i++) { const d = (P.x[i] - px) ** 2 + (P.z[i] - pz) ** 2; if (d < m) { m = d; mi = i; } }
  let dx = px - P.x[mi], dz = pz - P.z[mi], a = P.a[mi], f = (dx * Math.sin(a) - dz * Math.cos(a)) / PASSO;
  if (f < 0 && mi > lo) { mi--; dx = px - P.x[mi]; dz = pz - P.z[mi]; a = P.a[mi]; f = (dx * Math.sin(a) - dz * Math.cos(a)) / PASSO; }
  o.i = mi; o.ff = f; o.f = cl(f, 0, 1); o.raw = mi + o.f; o.r = P.ramo[mi]; o.s = P.eq[mi] + (P.eq[mi + 1] - P.eq[mi]) * o.f; o.e = o.s | 0; o.a = a + (P.a[mi + 1] - a) * o.f;
  const cx = P.x[mi] + (P.x[mi + 1] - P.x[mi]) * o.f, cz = P.z[mi] + (P.z[mi + 1] - P.z[mi]) * o.f;
  o.lat = (px - cx) * Math.cos(o.a) + (pz - cz) * Math.sin(o.a); o.w = P.w[mi] + (P.w[mi + 1] - P.w[mi]) * o.f; o.vao = P.vao[mi]; o.sl = P.sl[mi]; o.b = P.b[mi] + (P.b[mi + 1] - P.b[mi]) * o.f; o.k = P.k[mi] + (P.k[mi + 1] - P.k[mi]) * o.f;
  o.cy = P.vao[mi + 1] !== P.vao[mi] ? P.y[mi] + P.sl[mi] * PASSO * o.f : P.y[mi] + (P.y[mi + 1] - P.y[mi]) * o.f; o.y = o.cy - o.lat * o.b; o.rua = P.rua[mi] || 0; if (o.rua) o.y += .11 * cl((Math.abs(o.lat) - o.w / 2 + o.rua) * 4, 0, 1); return o;
}
export function ponto(s, lat = 0, alt = 0) {
  const [lo, hi] = limites(cl(s | 0, 0, P.t - 1)); s = cl(s, lo, hi - 1.001); const i = s | 0, f = s - i, a = P.a[i] + (P.a[i + 1] - P.a[i]) * f, L = v => v[i] + (v[i + 1] - v[i]) * f;
  return { x: L(P.x) + Math.cos(a) * lat, y: L(P.y) - lat * L(P.b) + alt, z: L(P.z) + Math.sin(a) * lat, a, i };
}
// velocidade máxima para fazer as curvas à frente, já contando a distância de freada
// PISO: quanto cada superfície segura, e quanto sobra dela com chuva
const SEGURA = { avenida: 1, rodovia: 1.03, asfalto: 1, rua: .97, mata: .9, beco: .9, laje: .92, trilho: .86, pedra: .8, escada: .8, terra: .66, areia: .55 }, CHUVA = { pedra: .62, trilho: .64, escada: .55, laje: .7, terra: .72, areia: 1.05 };
export const pisoEm = i => SEGURA[P.tipo[i]] ? P.tipo[i] : ZONAS[P.zona[i]]?.piso || 'rua';
export const MU = 15.8; // m/s² em asfalto seco: 0,93 da gravidade do jogo
export const segura = (i, molhado) => { const p = pisoEm(i); return (SEGURA[p] || .95) * (molhado ? CHUVA[p] || .74 : 1); };
export function limite(raw, molhado = 0) { const ad = segura(raw | 0, molhado), freio = 10.5 * ad; let m = 99; for (let j = 0; j < 38; j++) { const i = adiante(raw, j) | 0, k = Math.abs(P.k[i] || 0); if (k > .006) m = Math.min(m, Math.sqrt(MU * .98 * segura(i, molhado) / k + 2 * freio * Math.max(0, j - 1) * PASSO)); } return m; }
// anda "d" amostras para a frente; se o atalho acaba, continua na pista principal
export function adiante(raw, d) { const r = P.ramo[raw | 0]; if (r < 0) return Math.min(P.n - 2, raw + d); const R = P.ramos[r], s = raw + d; return s < R.b1 - 2 ? s : R.ate - 2 + (s - R.b1 + 2); }
export const _ramo = ramo;
