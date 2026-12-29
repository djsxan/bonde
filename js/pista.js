// PISTAS: os três percursos, as zonas da cidade e os atalhos. Para mudar a corrida, mexa aqui.
import { RUAS, CENTRO } from './ruas.js';
import { TRACO, MAPA } from './rio.js';
import { TRACO_ORLA, MAPA_ORLA } from './orla.js';
import { TRACO_FLORESTA, MAPA_FLORESTA } from './floresta.js';
import { TRACO_PENHA, MAPA_PENHA } from './penha.js';
import { TRACO_TERESA, MAPA_TERESA } from './teresa.js';
import { TRACO_AMARELA, MAPA_AMARELA } from './amarela.js';
import { TRACO_BRASIL, MAPA_BRASIL } from './brasil.js';
import { TRACO_TIJUCA, MAPA_TIJUCA } from './tijuca.js';
import { TRACO_NITEROI, MAPA_NITEROI } from './niteroi.js';
import { TRACO_BARRA, MAPA_BARRA } from './barra.js';
import { TRACO_GAVEA, MAPA_GAVEA } from './gavea.js';
TRACO.orla = TRACO_ORLA; TRACO.gavea = TRACO_GAVEA; TRACO.barra = TRACO_BARRA; TRACO.amarela = TRACO_AMARELA; TRACO.floresta = TRACO_FLORESTA; TRACO.teresa = TRACO_TERESA; TRACO.penha = TRACO_PENHA; TRACO.brasil = TRACO_BRASIL; TRACO.tijuca = TRACO_TIJUCA; TRACO.niteroi = TRACO_NITEROI;
export const PASSO = 4; // metros entre amostras
export const G = 17;
export const Z = { LAPA: 0, SANTA: 1, PRAZERES: 2, FLORESTA: 3, CASCATA: 4, VISTA: 5, CONDO: 6, ROCINHA: 7, COPA: 8, IPANEMA: 9, NIEMEYER: 10, CONRADO: 11, JOA: 12, BARRA: 13, RECREIO: 14, VERMELHA: 15, BRASIL: 16, AMARELA: 17, TUNEL: 18, JACARE: 19, COPAIN: 20, RAMOS: 21, IPAIN: 22, PONTE: 23, PORTO: 24, MAUA: 25, RIOBRANCO: 26, MARCO: 27, CASTELO: 28, BEIRAMAR: 29, CINE: 30, CHILE: 31, ARCOS: 32, LAVRADIO: 33, SAARA: 34, SAL: 35, LEBLON: 36, SCONRADO: 37, GAVEA: 38, JOATINGA: 39, BARRINHA: 40, MARE: 41, ENCANTADO: 42, HORTO: 43, ALTO: 44, SILV: 45, GROTA: 46, CRUZEIRO: 47, SERRA: 48, PENHA: 49, INHAUMA: 50, TIJUCA: 51, MARACANA: 52, NITCENTRO: 53, GRAGOATA: 54, BOAVIAGEM: 55, ICARAI: 56 };
export const morroZ = z => z === 7 || z === 46 || z === 47;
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
  { nome: 'Estrada do Joá', frase: 'A estrada velha, no meio da mata. Lá embaixo, o Elevado pendurado no mar.', piso: 'asfalto', muro: ['#b0aa9c', '#a49e91', .8], t: [-.7, .75], c: ['#4f5a3a', '#3c5a2c'], mar: 1 },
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
  { nome: 'Joatinga', frase: 'Muro alto, guarita e curva fechada. A praia fica escondida lá embaixo.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .5], t: [.005, .005], c: ['#4d6334', '#4d6334'], rua: 1.3 },
  { nome: 'Barrinha', frase: 'Oficina, peixaria e barquinho. A Barra antes da Barra.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#5b6b3c', '#5b6b3c'], rua: 2.2 },
  { nome: 'Maré', frase: 'Dezesseis favelas e a cidade inteira passando por cima, a 90 por hora.', piso: 'rodovia', muro: ['#b0aba0', '#a5a095', .85], t: [.01, .01], c: ['#75695a', '#6d6a5a'] },
  { nome: 'Encantado', frase: 'Quintal, varal e muro baixo. O subúrbio olha a pista pela janela.', piso: 'rodovia', muro: ['#c0b89c', '#b2aa90', .85], t: [.01, .01], c: ['#6d6a5a', '#6d6a5a'] },
  { nome: 'Horto', frase: 'Vila operária de um lado, jardim do imperador do outro. A subida começa aqui.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#4d6334', '#4d6334'], rua: 1.8 },
  { nome: 'Alto da Boa Vista', frase: 'Casarão, neblina e curva sem fim. Faz frio até no verão.', piso: 'mata', muro: ['#8d8678', '#827b6e', .7], t: [.3, -.3], c: ['#3a582c', '#3a582c'], mato: 1 },
  { nome: 'Silvestre', frase: 'Aqui em cima o bonde ainda passa no meio do mato.', piso: 'pedra', muro: ['#b9a88f', '#a89880', .9], t: [.3, -.3], c: ['#4d6334', '#4d6334'], rua: 1.5 },
  { nome: 'Complexo do Alemão', frase: 'Rua Joaquim de Queiroz, a Grota: tudo que o morro precisa tem nesta rua.', piso: 'rua', muro: ['#b9a88f', '#a89880', .5], t: [.01, .01], c: ['#75695a', '#6f675a'], rua: 1.5 },
  { nome: 'Vila Cruzeiro', frase: 'Pipa no céu, laje cheia e o campo de terra lá embaixo.', piso: 'rua', muro: ['#b9a88f', '#a89880', .5], t: [.01, .01], c: ['#75695a', '#6f675a'], rua: 1.5 },
  { nome: 'Serra da Misericórdia', frase: 'Pedreira de um lado, mato do outro. Daqui se vê a Zona Norte inteira.', piso: 'asfalto', muro: ['#8d8678', '#827b6e', .5], t: [.05, .05], c: ['#6f6a48', '#6f6a48'] },
  { nome: 'Penha', frase: 'Trezentos e oitenta e dois degraus até a igreja. De carro, ninguém sobe.', piso: 'rua', muro: ['#b9a88f', '#a89880', .5], t: [.005, .005], c: ['#6d6a5a', '#6d6a5a'], rua: 2.6 },
  { nome: 'Inhaúma', frase: 'Rua reta de subúrbio: muro baixo, portão de ferro e criança jogando bola.', piso: 'rua', muro: ['#b9a88f', '#a89880', .5], t: [.005, .005], c: ['#6d6a5a', '#6f675a'], rua: 2 },
  { nome: 'Tijuca', frase: 'Quem mora aqui não diz que é da Zona Norte. Diz que é tijucano.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#7a746a', '#7a746a'], rua: 3 },
  { nome: 'Maracanã', frase: 'Domingo de jogo, a cidade inteira cabe nesta volta.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#6f7450', '#6f7450'], rua: 2.6 },
  { nome: 'Centro de Niterói', frase: 'Barca, camelô e terminal. Metade do Rio trabalha do outro lado da baía.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#7a746a', '#7a746a'], rua: 3 },
  { nome: 'São Domingos e Gragoatá', frase: 'Sobrado, universidade e um forte olhando a baía.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.005, .005], c: ['#6d6a62', '#6d6a62'], rua: 2.4 },
  { nome: 'Boa Viagem', frase: 'A melhor vista do Rio fica em Niterói.', piso: 'avenida', muro: ['#c9c3b4', '#beb8a9', .5], t: [.005, .005], c: ['#4d6334', '#6d6a5a'], rua: 2.4 },
  { nome: 'Icaraí', frase: 'Calçadão cheio, prédio colado e o Rio inteiro no horizonte.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.005, .005], c: ['#6d6a62', '#d9c294'], rua: 3.5 },
];
const LP = TRACO.lapa.da, parte = (n, a, b) => { RUAS['lapa_' + n] = { da: LP.slice(a, b), dy: [] }; return ['lapa_' + n, 0, 0]; }; RUAS.largo = { da: TRACO.largo.da, dy: TRACO.largo.da.map((_, i, a) => i > a.length - 88 ? 24 * Math.min(1, (i - a.length + 88) / 14) : 0) };
// Orla em tamanho real: plana até o fim do Leblon, depois a Niemeyer sobe pelo costão
const OD = TRACO_ORLA.da, OF = TRACO_ORLA.fim, parteO = (n, a, b, ...r) => { b = Math.min(b, OD.length); RUAS['orla_' + n] = { da: OD.slice(a, b), dy: Array.from({ length: b - a }, (_, i) => { const u = a + i - OF; return 100 * (u < 8 ? 0 : u < 150 ? .27 * Math.min(1, (u - 8) / 24, (150 - u) / 24) : .05 * Math.sin((u - 150) / 34)); }) }; return ['orla_' + n, 0, 0, ...r]; };
const GD = TRACO_GAVEA, parteG = (n, a, b, ...r) => { b = Math.min(b, GD.da.length); RUAS['gav_' + n] = { da: GD.da.slice(a, b), dy: GD.dy.slice(a, b) }; return ['gav_' + n, 0, 0, ...r]; };
const BD = TRACO_BARRA, parteB = (n, a, b, ...r) => { b = Math.min(b, BD.da.length); RUAS['bar_' + n] = { da: BD.da.slice(a, b), dy: BD.dy.slice(a, b) }; return ['bar_' + n, 0, 0, ...r]; };
// a via expressa em pedaços: muda de bairro e, nos viadutos, sobe do chão
const XD = TRACO_BRASIL, AD = TRACO_AMARELA, parteA = (zs, AD = TRACO_AMARELA, nm = 'ama_', alto = 6.6) => { const N = AD.da.length, c = [...new Set([...zs.map(z => z[0]), ...AD.livre.flat(), N])].sort((a, b) => a - b), o = []; for (let k = 0; k < c.length - 1; k++) { const [a, b] = [c[k], c[k + 1]], z = zs.filter(q => q[0] <= a).at(-1)[1], l = AD.livre.some(v => a >= v[0] && b <= v[1]) ? alto : 0; RUAS[nm + k] = { da: AD.da.slice(a, b), dy: AD.dy.slice(a, b) }; o.push([nm + k, 0, 0, 20, z, l, b === N ? 'fim' : '']); } return o; };
const FD = TRACO_FLORESTA, parteF = (n, a, b, ...r) => { RUAS['flo_' + n] = { da: FD.da.slice(a, b), dy: FD.dy.slice(a, b) }; return ['flo_' + n, 0, 0, ...r]; };
const SD = TRACO_TERESA, parteT = (n, a, b, ...r) => { RUAS['ter_' + n] = { da: SD.da.slice(a, b), dy: SD.dy.slice(a, b) }; return ['ter_' + n, 0, 0, ...r]; };
const MD = TRACO_PENHA, parteM = (n, a, b, ...r) => { b = Math.min(b, MD.da.length); RUAS['pen_' + n] = { da: MD.da.slice(a, b), dy: MD.dy.slice(a, b) }; return ['pen_' + n, 0, 0, ...r]; };
const JD = TRACO_TIJUCA, JK = JD.marco, parteJ = (n, a, b, ...r) => { b = Math.min(b, JD.da.length); RUAS['tij_' + n] = { da: JD.da.slice(a, b), dy: JD.dy.slice(a, b) }; return ['tij_' + n, 0, 0, ...r]; };
const ND = TRACO_NITEROI, NK = ND.marco, parteN = (n, a, b, ...r) => { b = Math.min(b, ND.da.length); RUAS['nit_' + n] = { da: ND.da.slice(a, b), dy: ND.dy.slice(a, b) }; return ['nit_' + n, 0, 0, ...r]; };
const reais = n => TRACO[n].ramos.map(r => ({ ...r, abre: 1, larg: 12.5, piso: 'rua', porta: 'aberta' }));
// trecho = [comprimento, curva em graus (+ direita), desnível, largura, zona, altura livre embaixo, tipo]
// ou [nome em ruas.js, , , largura, zona, altura livre]: rua real, com o desenho e a subida de verdade
// 'vao' na via principal é só um lugar marcante (ponte, mirante): a rua passa inteira. Pulo de verdade só nos caminhos alternativos (salto)
const NIE = (() => { const n = RUAS.niemeyer, k = Math.round(n.da.length * .42), m = i => (n.dy[i] || 0) / 100; let y = 9; for (let i = 0; i < k; i++) y += m(i); RUAS.niemeyer2 = { da: n.da.slice(k), dy: n.dy.slice(k) }; return { y, k }; })();
export const PISTAS = [
  { id: 'morro', nome: 'Do Morro ao Baile', titulo: ['Do Morro', 'ao Baile'], sub: 'Itararé, Grota do Alemão, Inhaúma, Serra da Misericórdia, Vila Cruzeiro, Penha', rumo: MD.rumo * 180 / Math.PI, y: MD.y, mar: 0, hora: [.3, 1], cidade: 'penha', mapa: MAPA_PENHA,
    trechos: [parteM('itar', 0, MD.grota, 15, 21, 0, ''), parteM('grota', MD.grota, MD.canitar, 13.5, 46, 0, ''), parteM('inh', MD.canitar, MD.pedreira, 14, 50, 0, ''), parteM('serra', MD.pedreira, MD.cruzeiro, 13.5, 48, 0, ''), parteM('vila', MD.cruzeiro, MD.rucas + 40, 13.5, 47, 0, ''), parteM('penha', MD.rucas + 40, MD.da.length - 46, 16, 49, 0, ''), parteM('fim', MD.da.length - 46, MD.da.length, 18, 49, 0, 'fim')], atalhos: [] },
  { id: 'orla', nome: 'Do Copa ao Vidigal', titulo: ['Do Copa', 'ao Vidigal'], sub: 'Copacabana, Arpoador, Ipanema, Leblon, Vidigal', rumo: TRACO_ORLA.rumo * 180 / Math.PI, y: 7, mar: 0, hora: [-.3, -.85], az: 78, cidade: 'orla', orla: 1, mapa: MAPA_ORLA,
    trechos: [parteO('copa', 0, 636, 24, 8, 0, ''), parteO('otaviano', 636, 774, 20, 20, 0, ''), parteO('ipanema', 774, 1318, 23, 9, 0, ''), parteO('leblon', 1318, OF, 23, 36, 0, ''), parteO('niemeyer', OF, OD.length - 50, 15.5, 10, 0, ''), parteO('fim', OD.length - 50, OD.length, 17, 10, 0, 'fim')],
    atalhos: [] },
  { id: 'linhas', nome: 'Linha Amarela', titulo: ['Linha', 'Amarela'], sub: 'Maré, Bonsucesso, Del Castilho, Encantado, Túnel da Covanca, Jacarepaguá', rumo: AD.rumo * 180 / Math.PI, y: AD.y, mar: 0, hora: [-.12, .8], cidade: 'amarela', mapa: MAPA_AMARELA, pedagio: AD.pedagio,
    trechos: parteA([[0, 41], [400, 17], [1380, 42], [AD.tunel[0], 18], [AD.tunel[1], 19], [AD.da.length - 46, 19]]), atalhos: [] },
  { id: 'centro', nome: 'Centro Velho', titulo: ['Centro', 'Velho'], sub: 'Ponte, Praça Mauá, Candelária, Praça XV, Cinelândia, Lapa', rumo: 219.66, y: 27, mar: 0, hora: [-.75, -.2], az: 300, centro: 1, cidade: 'centro',
    mapa: [[-43.17,-22.877],[-43.199,-22.885],[-43.201,-22.8915],[-43.1897,-22.893],[-43.1892,-22.8932],[-43.1886,-22.8933],[-43.1881,-22.8935],[-43.1876,-22.8936],[-43.1871,-22.8938],[-43.1866,-22.894],[-43.1861,-22.8942],[-43.1856,-22.8944],[-43.1851,-22.8946],[-43.1846,-22.8948],[-43.1841,-22.895],[-43.1836,-22.8952],[-43.1831,-22.8954],[-43.1826,-22.8956],[-43.1821,-22.8958],[-43.1815,-22.896],[-43.1811,-22.8963],[-43.1808,-22.8967],[-43.1806,-22.8971],[-43.1803,-22.8976],[-43.1801,-22.8981],[-43.18,-22.8985],[-43.1798,-22.899],[-43.1796,-22.8995],[-43.1795,-22.9],[-43.1793,-22.9005],[-43.1792,-22.901],[-43.1787,-22.9012],[-43.1782,-22.9012],[-43.1776,-22.9012],[-43.1771,-22.901],[-43.1766,-22.9011],[-43.1764,-22.9016],[-43.1761,-22.902],[-43.1758,-22.9025],[-43.1755,-22.9029],[-43.1752,-22.9033],[-43.1749,-22.9037],[-43.1746,-22.9041],[-43.1743,-22.9046],[-43.1741,-22.905],[-43.1738,-22.9054],[-43.1735,-22.9059],[-43.1733,-22.9064],[-43.1732,-22.9069],[-43.173,-22.9073],[-43.1729,-22.9078],[-43.1727,-22.9083],[-43.1725,-22.9088],[-43.1724,-22.9093],[-43.1722,-22.9098],[-43.1721,-22.9102],[-43.1719,-22.9107],[-43.172,-22.9112],[-43.1723,-22.9116],[-43.1728,-22.9119],[-43.1732,-22.9122],[-43.1736,-22.9125],[-43.1741,-22.9128],[-43.1746,-22.9128],[-43.1749,-22.9125],[-43.1751,-22.912],[-43.1753,-22.9115],[-43.1754,-22.911],[-43.1756,-22.9105],[-43.1758,-22.9101],[-43.1759,-22.9096],[-43.1761,-22.9091],[-43.1762,-22.9086],[-43.1765,-22.9082],[-43.177,-22.9081],[-43.1775,-22.9083],[-43.178,-22.9084],[-43.1785,-22.9085],[-43.1791,-22.9086],[-43.1796,-22.9088],[-43.1801,-22.909],[-43.1801,-22.9095],[-43.1799,-22.91],[-43.1798,-22.9105],[-43.1796,-22.9109],[-43.1794,-22.9114],[-43.1793,-22.9119],[-43.1791,-22.9124],[-43.1791,-22.9129],[-43.1795,-22.9132],[-43.1801,-22.9132],[-43.1806,-22.9131],[-43.1811,-22.9131],[-43.1817,-22.913]],
    trechos: [
      [820, -6, -4, 21, 23, 24, ''], [240, -60, -13, 20, 23, 8, ''], [240, -4, -7, 22, 16, 1, ''], [140, -42, 0, 23, 16, 0, ''],
      ['porto', 0, 0, 24, 24, 0, ''], ['maua', 0, 0, 25, 25, 0, ''], ['riobranco', 0, 0, 26, 26, 0, ''], ['vargas', 0, 0, 26, 26, 0, ''], ['marco', 0, 0, 21, 27, 0, ''], ['castelo', 0, 0, 27, 28, 0, ''], ['beiramar', 0, 0, 26, 29, 0, ''], ['cinelandia', 0, 0, 25, 30, 0, ''], ['chile', 0, 0, 26, 31, 0, ''], ['lapa', 0, 0, 20, 32, 0, ''], ['lapafim', 0, 0, 20, 32, 0, 'fim']],
    atalhos: [] },
  { id: 'lapa', nome: 'Lapa até o Porto', titulo: ['Lapa', 'até o Porto'], sub: 'Lavradio, Tiradentes, Pedra do Sal, Praça Mauá, Rio Branco inteira', rumo: TRACO.lapa.rumo * 180 / Math.PI, y: 4, mar: 0, hora: [.3, .95], cidade: 'lapa', mapa: MAPA.lapa,
    trechos: [[...parte('a', 0, 78), 21, 32, 0, ''], [...parte('b', 78, 243), 20, 33, 0, ''], [...parte('c', 243, 449), 21, 34, 0, ''], [...parte('d', 449, 736), 20, 35, 0, ''], [...parte('e', 736, 786), 24, 25, 0, ''], [...parte('f', 786, 1140), 26, 26, 0, ''], [...parte('g', 1140, 1262), 26, 30, 0, ''], [...parte('h', 1262, 1326), 22, 32, 0, ''], [...parte('i', 1326, LP.length), 22, 32, 0, 'fim']], atalhos: reais('lapa') },
  { id: 'barra', orla: 1, nome: 'Costa da Barra', titulo: ['Costa', 'da Barra'], sub: 'São Conrado, Estrada do Joá, Joatinga, Barrinha, Avenida do Pepê', rumo: BD.rumo * 180 / Math.PI, y: BD.y, mar: 0, hora: [-.6, .25], cidade: 'barra', mapa: MAPA_BARRA,
    trechos: [parteB('sc', 0, BD.joa - 30, 23, 11, 0, ''), parteB('sub', BD.joa - 30, BD.joa + 90, 15, 39, 0, ''), parteB('joa', BD.joa + 90, 868, 13.5, 12, 0, ''), parteB('jt', 868, BD.largo, 14, 39, 0, ''), parteB('br', BD.largo, BD.barra, 14.5, 40, 0, ''), parteB('pepe', BD.barra, BD.da.length - 46, 23, 13, 0, ''), parteB('fim', BD.da.length - 46, BD.da.length, 23, 13, 0, 'fim')],
    atalhos: [] },
  { id: 'rocinha', nome: 'Trampolim do Diabo', titulo: ['Trampolim', 'do Diabo'], sub: 'São Conrado, Rocinha, Estrada da Gávea, Marquês de São Vicente', rumo: GD.rumo * 180 / Math.PI, y: GD.y, mar: 0, hora: [-.25, .7], cidade: 'gavea', mapa: MAPA_GAVEA,
    trechos: [parteG('sc', 0, 440, 19, 37, 0, ''), parteG('roc', 440, 985, 13, 7, 0, ''), parteG('alto', 985, 1140, 14, 38, 0, ''), parteG('gavea', 1140, GD.da.length - 46, 17, 38, 0, ''), parteG('fim', GD.da.length - 46, GD.da.length, 17, 38, 0, 'fim')],
    atalhos: [] },
  { id: 'floresta', nome: 'Floresta da Tijuca', titulo: ['Floresta', 'da Tijuca'], sub: 'Horto, Dona Castorina, Vista Chinesa, Mesa do Imperador, Alto da Boa Vista', rumo: FD.rumo * 180 / Math.PI, y: FD.y, mar: 0, hora: [-.3, -.8], az: 78, cidade: 'floresta', mapa: MAPA_FLORESTA, traf: 0,
    trechos: [parteF('horto', 0, FD.horto, 14.5, 43, 0, ''), parteF('cast', FD.horto, FD.vista - 70, 12.5, 3, 0, ''), parteF('vista', FD.vista - 70, FD.vista + 60, 13, 5, 0, ''), parteF('mesa', FD.vista + 60, FD.juncao, 12.5, 3, 0, ''), parteF('alto', FD.juncao, FD.da.length - 46, 13, 44, 0, ''), parteF('fim', FD.da.length - 46, FD.da.length, 14, 44, 0, 'fim')], atalhos: [] },
  { id: 'teresa', nome: 'Santa Teresa', titulo: ['Santa', 'Teresa'], sub: 'Silvestre, Largo do França, Guimarães, Curvelo, Joaquim Murtinho, Arcos da Lapa', rumo: SD.rumo * 180 / Math.PI, y: SD.y, mar: 0, hora: [-.35, .5], cidade: 'teresa', mapa: MAPA_TERESA,
    trechos: [parteT('silv', 0, SD.franca - 90, 13.5, 45, 0, ''), parteT('alex', SD.franca - 90, SD.lapa - 6, 13.5, 1, 0, ''), parteT('lapa', SD.lapa - 6, SD.da.length - 42, 18, 32, 0, ''), parteT('fim', SD.da.length - 42, SD.da.length, 20, 32, 0, 'fim')], atalhos: [] },
  { id: 'brasil', nome: 'Linha Vermelha', titulo: ['Vermelha', 'e Brasil'], sub: 'São Cristóvão, Caju, Canal do Cunha, Maré, Manguinhos, Avenida Brasil', rumo: XD.rumo * 180 / Math.PI, y: XD.y, mar: 0, hora: [.3, .95], cidade: 'brasil', mapa: MAPA_BRASIL,
    trechos: parteA([[0, 15], [XD.ju[0], 41], [XD.ju[3], 16], [XD.da.length - 46, 16]], XD, 'bra_', 7.4), atalhos: [] },
  { id: 'tijuca', nome: 'Volta do Maracanã', titulo: ['Volta do', 'Maracanã'], sub: 'São Francisco Xavier, Conde de Bonfim, Saens Peña, Uruguai, Avenida Maracanã, Estádio', rumo: JD.rumo * 180 / Math.PI, y: JD.y, mar: 0, hora: [-.15, .85], cidade: 'tijuca', mapa: MAPA_TIJUCA,
    trechos: [parteJ('sfx', 0, JK.largo, 16.5, 51, 0, ''), parteJ('conde', JK.largo, JK.uruguai - 12, 19, 51, 0, ''), parteJ('uru', JK.uruguai - 12, JK.canal, 16, 51, 0, ''), parteJ('mara', JK.canal, JK.rabelo, 17.5, 51, 0, ''), parteJ('rabelo', JK.rabelo, JK.pele, 16.5, 52, 0, ''), parteJ('pele', JK.pele, JK.volta - 14, 20, 52, 0, ''), parteJ('volta', JK.volta - 14, JD.da.length - 34, 17, 52, 0, ''), parteJ('fim', JD.da.length - 34, JD.da.length, 18, 52, 0, 'fim')], atalhos: [] },
  { id: 'niteroi', nome: 'Travessia de Niterói', titulo: ['Travessia', 'de Niterói'], sub: 'Ponte, Feliciano Sodré, Praça Arariboia, Gragoatá, Boa Viagem, Ingá, Icaraí', rumo: ND.rumo * 180 / Math.PI, y: ND.y, mar: 0, hora: [-.5, .4], cidade: 'niteroi', dup: ND.alto + 6, mapa: MAPA_NITEROI,
    trechos: [parteN('ponte', 0, NK.praca, 18.5, 23, 0, ''), parteN('alca', NK.praca, NK.sodre - 10, 14.5, 23, 0, ''), parteN('sodre', NK.sodre - 10, NK.riob, 19, 53, 0, ''), parteN('riob', NK.riob, NK.sdom, 20, 53, 0, ''), parteN('sdom', NK.sdom, NK.grag + 95, 15.5, 54, 0, ''), parteN('bv', NK.grag + 95, NK.icarai - 14, 16, 55, 0, ''), parteN('ica', NK.icarai - 14, ND.da.length - 34, 20, 56, 0, ''), parteN('fim', ND.da.length - 34, ND.da.length, 20, 56, 0, 'fim')], atalhos: [] },
];
// de/ate em amostras da pista principal
PISTAS[0].atalhos = MD.ramos.map((r, i) => ({ ...r, zona: [Z.GROTA, Z.GROTA, Z.INHAUMA, Z.INHAUMA, Z.CRUZEIRO, Z.PENHA][i], porta: 'aberta' }));
PISTAS[1].atalhos = [...TRACO_ORLA.ramos.map((r, i) => ({ ...r, abre: 1, larg: 12, zona: i < 2 ? Z.COPAIN : Z.IPAIN, piso: 'rua', porta: 'aberta' })),
  { de: OF + 60, ate: OF + 160, lado: 1, abre: 1.05, onda: -12, nome: 'Subida do Vidigal', piso: 'beco', porta: 'aberta' },
  { de: OF + 130, ate: OF + 236, lado: -1, abre: 1.05, onda: 12, salto: 12, nome: 'Costão do Vidigal', piso: 'terra', porta: 'mata' },
  { de: OF + 190, ate: OF + 320, lado: 1, abre: 1.05, onda: 12, nome: 'Beco da Vista', piso: 'beco', porta: 'pano' },
];

PISTAS[2].atalhos = AD.ramos.map((r, i) => ({ ...r, porta: ['terra', 'laje'].includes(r.piso) ? 'mata' : 'aberta' }));
PISTAS[9].atalhos = XD.ramos.map(r => ({ ...r, porta: ['terra', 'laje'].includes(r.piso) ? 'mata' : 'aberta' }));
PISTAS[10].atalhos = JD.ramos.map(r => ({ ...r, abre: 1, larg: 12, zona: Z.TIJUCA, piso: 'rua', porta: 'aberta' }));
PISTAS[11].atalhos = ND.ramos.map((r, i) => ({ ...r, abre: 1, larg: [12, 11, 12][i], zona: [Z.NITCENTRO, Z.GRAGOATA, Z.ICARAI][i], piso: 'rua', porta: 'aberta' }));
PISTAS[3].atalhos = [...reais('centro'),
  { de: 970, ate: 1046, lado: -1, abre: 1.05, onda: 12, nome: 'Obra do Metrô', piso: 'laje', porta: 'tabua', sobe: 3, livre: 5, salto: 12 },
  { de: 1105, ate: 1173, lado: -1, abre: 1.05, onda: 12, larg: 10, nome: 'Pista do Aterro', piso: 'asfalto', porta: 'aberta' },
  { de: 1450, ate: 1526, lado: -1, abre: 1.3, onda: 0, nome: 'Beco do Rato', piso: 'beco', porta: 'pano' },
];
PISTAS[5].atalhos = BD.ramos.map(r => ({ ...r, larg: 12, zona: r.de < 600 ? Z.JOATINGA : Z.IPAIN, piso: 'rua', porta: 'aberta' }));
PISTAS[7].atalhos = FD.ramos.map(r => ({ ...r, salto: r.nome.includes('Jaqueira') ? 0 : r.salto, zona: r.de < FD.horto ? Z.HORTO : Z.FLORESTA, porta: r.piso === 'terra' ? 'mata' : 'aberta' }));
PISTAS[8].atalhos = SD.ramos.map(r => ({ ...r, zona: r.piso === 'beco' ? Z.SILV : Z.SANTA, porta: 'aberta' }));
PISTAS[6].atalhos = GD.ramos.map((r, i) => ({ ...r, larg: i < 2 ? 8 : 9, zona: i < 2 ? Z.ROCINHA : Z.GAVEA, piso: i < 2 ? 'beco' : 'rua', porta: 'aberta' }));
export const P = {};
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
export function carregar(k, extra) {
  const T = PISTAS[k], V = ['x', 'y', 'z', 'a', 'k', 'b', 'sl', 'w', 'zona', 'vao', 'livre', 'tipo', 'ramo', 'eq', 'rua']; for (const v of V) P[v] = []; P.n = 0; P.vaos = []; P.marcos = []; P.ramos = []; P.kj = []; P.mole = null; P.lotado = null; P.pista = T; P.num = k; P.orla = !!T.orla; P.via = ['amarela', 'brasil'].includes(T.cidade); P.rel = ['gavea', 'barra', 'amarela', 'brasil', 'floresta', 'teresa', 'penha', 'tijuca', 'niteroi'].includes(T.cidade); P.plana = k === 3 || k === 4; P.ab = [[], []]; P.lo = P.hi = null; P.desvios = []; P.evs = []; P.trem = P.estadio = null; P.sinais = []; P.pontos = []; P.casa = new Set();
  let a = T.rumo * Math.PI / 180, x = 0, z = 0, dys = [], run = [], r = 0; P.ini = [];
  for (const [L, curva, dy, w, zona, livre, tipo] of T.trechos) {
    const real = RUAS[L], n = real ? real.da.length : Math.round(L / PASSO), pe = []; let soma = 0; P.ini.push(P.n);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = Math.min(1, Math.min(t, 1 - t) / (tipo === 'esq' ? .2 : .3)); pe.push(q); soma += q; }
    if (tipo === 'vao') P.marcos.push({ i0: P.n, i1: P.n + n }); if (tipo === 'fim') P.fim = P.n;
    for (let i = 0; i < n; i++) { const da = real ? real.da[i] * Math.PI / 1800 : curva * Math.PI / 180 * pe[i] / soma; a += da; P.x.push(x); P.z.push(z); P.a.push(a); P.k.push(da / PASSO); P.w.push(w); P.zona.push(zona); P.livre.push(livre); P.tipo.push(tipo === 'vao' ? '' : tipo); P.vao.push(false); P.ramo.push(-1); P.rua.push(tipo === 'vao' || livre > 2.5 || tipo === 'escada' ? 0 : ZONAS[zona].rua || 0); P.eq.push(P.n); dys.push(real ? (real.dy[i] || 0) / 100 : dy / n); run.push(r); x += Math.sin(a) * PASSO; z -= Math.cos(a) * PASSO; P.n++; }
  }
  const n = P.n, suav = (v, m, reps) => { for (let q = 0; q < reps; q++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) if (run[j] === run[i]) { s += o[j]; c++; } v[i] = s / c; } } };
  P.ct = T.cidade || ''; P.cfim = 0; P.i0 = 0; if (T.centro) { P.i0 = P.zona.indexOf(Z.PORTO); P.org = { x: P.x[P.i0] - CENTRO.x, z: P.z[P.i0] - CENTRO.z }; P.cfim = P.n; } else if (P.ct) { P.org = { x: P.x[0] - TRACO[P.ct].x, z: P.z[0] - TRACO[P.ct].z }; P.cfim = P.ct === 'orla' ? OF : P.n; }
  suav(dys, 8, 3); suav(P.w, 5, 1); if (T.pedagio) for (let i = T.pedagio - 60; i < T.pedagio + 60; i++) { /* a praça do pedágio abre e fecha aos poucos */ const u = cl((60 - Math.abs(i - T.pedagio)) / 42, 0, 1); P.w[i] += 12 * u * u * (3 - 2 * u); } suav(P.livre, 5, 1); let y = T.y; for (let i = 0; i < n; i++) { P.y.push(y); y += dys[i]; } const EL = TRACO[P.ct]?.alto; if (EL) for (let i = 0; i < EL + 30; i++) { /* na ponte, a altura livre é a do tabuleiro até o fundo da baía */ const u = cl((EL + 8 - i) / 46, 0, 1), v = P.y[i] - 3.1 + 8.6 * cl((EL - 52 - i) / 14, 0, 1); P.livre[i] = Math.max(0, v * Math.min(1, u * 1.6)); if (P.livre[i] > 2.5) P.rua[i] = 0; }
  P.b = P.k.map((k, i) => P.rua[i] ? cl(k * 2, -.05, .05) : cl(k * 11, -.15, .15)); P.esq = []; T.trechos.forEach((t, j) => { if (t[6] === 'esq') P.esq.push({ i: P.ini[j], f: (P.ini[j + 1] || n) - 1, d: Math.sign(t[1]) }); }); for (let q = 0; q < 2; q++) { const o = P.rua.slice(); for (let i = 1; i < n - 1; i++) if (o[i] && !(o[i - 1] && o[i + 1])) P.rua[i] = 0; } suav(P.b, 4, 2); if (P.ct) for (let i = P.i0; i < P.cfim; i++) P.b[i] *= .25; P.t = n;
  inclinar(0, n);
  for (const at of extra || T.atalhos) ramo(at);
  // onde um prédio de verdade chega mais perto, a rua aperta ali
  for (const c of { centro: [2189, 2906, 2964], lapa: [1381, 1576], orla: [2606], tijuca: [2379, 2801], barra: [2352], niteroi: [2526, 2805, 3032] }[P.ct] || []) for (let i = c - 12; i <= c + 12; i++) if (P.ramo[i] >= 0) P.w[i] = Math.min(P.w[i], 9.4 + Math.max(0, Math.abs(i - c) - 3) * .4);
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
  if (at.pts) { pts.length = 0; const n = at.pts.length; at.pts.forEach(([x, z, y], i) => pts.push([x + P.org.x, y !== undefined ? y : P.y[de] + (P.y[ate] - P.y[de]) * i / (n - 1), z + P.org.z]));
    // a rua de verdade às vezes para uns metros antes da outra: a ponta vai até a beira, para ninguém pular de uma para a outra
    for (const [c, ini] of [[de + 2, 1], [ate - 2, 0]]) { const e = ini ? pts[0] : pts.at(-1); let m = 1e9, j = c; for (let k = Math.max(0, c - 10); k < Math.min(P.n, c + 10); k++) { const d = Math.hypot(P.x[k] - e[0], P.z[k] - e[2]); if (d < m) { m = d; j = k; } } let falta = m - P.w[j] / 2 - .5; if (falta < 2) continue; const n = Math.ceil(falta / PASSO), q = ponto(j, lado * (P.w[j] / 2 - .5)); const novos = []; for (let k = 1; k <= n; k++) { const u = k / n; novos.push([e[0] + (q.x - e[0]) * u, e[1] + (q.y - e[1]) * u, e[2] + (q.z - e[2]) * u]); } ini ? pts.unshift(...novos.reverse()) : pts.push(...novos); } }
  const b0 = P.t, N = pts.length, id = P.ramos.length, meio = N >> 1, nv = Math.round(salto / PASSO); let v0 = 1e9, v1 = 1e9; if (nv) { v0 = b0 + meio - (nv >> 1); v1 = v0 + nv; }
  pts.forEach((p, i) => { const q = pts[Math.min(N - 1, i + 1)], o = pts[Math.max(0, i - 1)], I = b0 + i, f = i / (N - 1); P.x[I] = p[0]; P.y[I] = p[1] - .04; P.z[I] = p[2]; P.a[I] = i < N - 1 ? Math.atan2(q[0] - p[0], -(q[2] - p[2])) : Math.atan2(p[0] - o[0], -(p[2] - o[2])); P.w[I] = larg + 6 * Math.max(0, 1 - Math.min(i, N - 1 - i) / 8); P.zona[I] = at.zona ?? P.zona[Math.round(de + (ate - de) * f)]; P.vao[I] = I >= v0 && I < v1; P.livre[I] = P.vao[I] ? 9 : livre * Math.min(1, Math.min(i, N - 1 - i) / 8); P.tipo[I] = at.piso || 'atalho'; P.rua[I] = at.pts && !(P.ct === 'floresta' && at.zona !== Z.HORTO) && i > 9 && i < N - 10 ? 1.6 : 0; P.ramo[I] = id; P.eq[I] = de + 2 + (ate - de - 4) * f; P.b[I] = 0; });
  const ref = P.a[b0]; for (let i = b0 + 1; i < b0 + N; i++) P.a[i] = P.a[i - 1] + ang(P.a[i] - P.a[i - 1]); for (let i = b0; i < b0 + N; i++) P.k[i] = ((P.a[Math.min(b0 + N - 1, i + 1)] - P.a[Math.max(b0, i - 1)]) / (2 * PASSO)) || 0;
  P.t = b0 + N; if (nv) { P.vaos.push({ i0: v0, i1: v1, curto: 1 }); for (let j = 0; j <= 5; j++) P.y[v0 - 1 - j] += 1.1 * ((5 - j) / 5) ** 2; }
  // na serra a rua principal sobe e desce rápido: as pontas do caminho pegam a altura dela no ponto mais próximo
  if (P.ct === 'floresta' || P.ct === 'teresa' || P.ct === 'penha') { const fixo = new Uint8Array(N), H = Math.min(16, N >> 1); for (const [c, dir, base] of [[de, 1, b0], [ate, -1, b0 + N - 1]]) for (let q = 0; q < H; q++) { const I = base + dir * q; let m = 1e9, k = c; for (let j = Math.max(0, c - 14); j < Math.min(P.n, c + 14); j++) { const d = (P.x[j] - P.x[I]) ** 2 + (P.z[j] - P.z[I]) ** 2; if (d < m) { m = d; k = j; } } m = Math.sqrt(m); if (m > 24) break; const u = cl((24 - m) / 12, 0, 1); P.y[I] += (P.y[k] - .04 - P.y[I]) * u * u * (3 - 2 * u); if (m < 13) fixo[I - b0] = 1; }
    for (let v = 0; v < 30; v++) for (let i = 1; i < N - 1; i++) if (!fixo[i]) P.y[b0 + i] = (P.y[b0 + i - 1] + 2 * P.y[b0 + i] + P.y[b0 + i + 1]) / 4; }
  inclinar(b0, b0 + N); P.ramos.push({ ...at, b0, b1: b0 + N, id }); { /* a dobra da esquina também conta como curva */ const K = P.kj ||= []; for (const [I, c, s] of [[b0 + 3, de + 2, 1], [b0 + N - 4, ate - 2, -1]]) { const k = Math.abs(ang(P.a[I] - P.a[c])) / 26; for (let j = -3; j < 3; j++) K[I + j * s] = k; } }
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
export function limite(raw, molhado = 0) { const ad = segura(raw | 0, molhado), freio = 10.5 * ad; let m = 99; for (let j = 0; j < 38; j++) { const i = adiante(raw, j) | 0, k = Math.max(Math.abs(P.k[i] || 0), P.kj?.[i] || 0); if (k > .006) m = Math.min(m, Math.sqrt(MU * .98 * segura(i, molhado) / k + 2 * freio * Math.max(0, j - 1) * PASSO)); } return m; }
// anda "d" amostras para a frente; se o atalho acaba, continua na pista principal
export function adiante(raw, d) {
  const r = P.ramo[raw | 0]; if (r < 0) { const s = raw + d; for (const D of P.desvios) { const e = D.r.de + 2; if (raw < Math.min(e + 26, D.ate - 6) && s > e) return adiante(D.r.b0, Math.max(raw, e) - e + s - Math.max(raw, e)); } return Math.min(P.n - 2, s); }
  const R = P.ramos[r], s = raw + d; return s < R.b1 - 2 ? s : adiante(R.ate - 2, s - R.b1 + 2);
}
// a corrida pode passar por uma rua paralela: a mesma conta de distância (s) cai na rua certa
export const desvioEm = s => { for (const D of P.desvios) if (s > D.r.de + 2 && s < D.r.ate - 2) return D; return null; };
export const naRota = s => { const D = desvioEm(s); return D ? D.r.b0 + (s - D.r.de - 2) / (D.r.ate - D.r.de - 4) * (D.r.b1 - D.r.b0 - 1) : s; };
// quantos metros de rua cabem em um passo de s
export const estica = s => { const D = desvioEm(s); return D ? (D.r.b1 - D.r.b0 - 1) / (D.r.ate - D.r.de - 4) : 1; };
export const _ramo = ramo;
// ESQUINA: o ponto está dentro da rua r, perto de uma das pontas? Conta também o pedaço entre o fim dela e a outra rua, e o canto da calçada
export function naBoca(px, pz, r) {
  for (const fim of [0, 1]) { const c = fim ? r.b1 - 1 : r.b0, s = fim ? -1 : 1; if (Math.abs(P.x[c] - px) > 80 || Math.abs(P.z[c] - pz) > 80) continue; let m = 1e9, k = c; for (let j = 0; j < 16; j++) { const i = c + s * j; if (i < r.b0 || i >= r.b1) break; const d = (P.x[i] - px) ** 2 + (P.z[i] - pz) ** 2; if (d < m) { m = d; k = i; } }
    const a = P.a[k], dx = px - P.x[k], dz = pz - P.z[k], f = (dx * Math.sin(a) - dz * Math.cos(a)) * (fim ? 1 : -1), l = dx * Math.cos(a) + dz * Math.sin(a), n = Math.abs(k - c), W = P.w[k] / 2 + canto(k, l, n); if (Math.abs(l) < W && (k === c ? f < 15 : 1)) return true; }
  return false;
}
// quanto a esquina abre além da calçada: bastante bem na dobra, nada dali a uns 30 metros
export const canto = (i, lat, n) => (P.mole?.[lat < 0 ? 0 : 1][i] ? 4 : .7) * cl(1 - n / 8, 0, 1);
