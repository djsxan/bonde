// PISTAS: os três percursos, as zonas da cidade e os atalhos. Para mudar a corrida, mexa aqui.
import { TRACO_DESCIDA, TOPO } from './descida.js';
import { TRACO_NOTURNA, MAPA_NOTURNA } from './noturna.js';
import { ABERTA, MAPA_ABERTA } from './aberta.js';
import { RUAS_SUL } from './zonasul.js';
import { RUAS_LAGOA } from './lagoa.js';
import { RUAS_GAVEA } from './gavea2.js';
import { RUAS, CENTRO } from './ruas.js';
import { TRACO, MAPA } from './rio.js';
import { TRACO_ORLA, MAPA_ORLA } from './orla.js';
import { TRACO_FLORESTA, MAPA_FLORESTA } from './floresta.js';
import { TRACO_PENHA, MAPA_PENHA } from './penha.js';
import { TRACO_TERESA, MAPA_TERESA } from './teresa.js';
import { TRACO_AMARELA, MAPA_AMARELA } from './amarela.js';
import { TRACO_BRASIL, MAPA_BRASIL } from './brasil.js';
import { TRACO_TIJUCA, MAPA_TIJUCA } from './tijuca.js';
import { porBaixo, porCima, pelaPraia, lajes, secreta, porPredio } from './rotas.js';
import { TRACO_NITEROI, MAPA_NITEROI } from './niteroi.js';
import { TRACO_BARRA, MAPA_BARRA } from './barra.js';
import { TRACO_GAVEA, MAPA_GAVEA } from './gavea.js';
TRACO.orla = TRACO_ORLA; TRACO.gavea = TRACO_GAVEA; TRACO.barra = TRACO_BARRA; TRACO.amarela = TRACO_AMARELA; TRACO.floresta = TRACO_FLORESTA; TRACO.teresa = TRACO_TERESA; TRACO.penha = TRACO_PENHA; TRACO.brasil = TRACO_BRASIL; TRACO.tijuca = TRACO_TIJUCA; TRACO.niteroi = TRACO_NITEROI;
export const PASSO = 4; // metros entre amostras
export const G = 17;
export const Z = { LAPA: 0, SANTA: 1, PRAZERES: 2, FLORESTA: 3, CASCATA: 4, VISTA: 5, CONDO: 6, ROCINHA: 7, COPA: 8, IPANEMA: 9, NIEMEYER: 10, CONRADO: 11, JOA: 12, BARRA: 13, RECREIO: 14, VERMELHA: 15, BRASIL: 16, AMARELA: 17, TUNEL: 18, JACARE: 19, COPAIN: 20, RAMOS: 21, IPAIN: 22, PONTE: 23, PORTO: 24, MAUA: 25, RIOBRANCO: 26, MARCO: 27, CASTELO: 28, BEIRAMAR: 29, CINE: 30, CHILE: 31, ARCOS: 32, LAVRADIO: 33, SAARA: 34, SAL: 35, LEBLON: 36, SCONRADO: 37, GAVEA: 38, JOATINGA: 39, BARRINHA: 40, MARE: 41, ENCANTADO: 42, HORTO: 43, ALTO: 44, SILV: 45, GROTA: 46, CRUZEIRO: 47, SERRA: 48, PENHA: 49, INHAUMA: 50, TIJUCA: 51, MARACANA: 52, NITCENTRO: 53, GRAGOATA: 54, BOAVIAGEM: 55, ICARAI: 56, ATERRO: 57, BOTAFOGO: 58, TUNOVO: 59, COPAC: 60, ATLANT: 61, IPAN: 62, LEBL: 63, LAGOA: 64, JBOT: 65, GAVB: 66, ESTG: 67, NIEM: 68, VIDI: 69, SCON: 70, JOAE: 71, BARR: 72, PEPE: 73 };
export const morroZ = z => z === 7 || z === 46 || z === 47 || z === 67;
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
  { nome: 'Aterro do Flamengo', frase: 'Um parque inteiro feito em cima do mar.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#56603a', '#56603a'], rua: 2.6 },
  { nome: 'Botafogo', frase: 'Enseada na frente, prédio atrás e o morro fechando a foto.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 2.8 },
  { nome: 'Túnel Novo', frase: 'Do outro lado é Copacabana.', piso: 'avenida', muro: ['#8f8a80', '#8f8a80', .6], t: [.002, .002], c: ['#56603a', '#56603a'], rua: 1.3 },
  { nome: 'Copacabana', frase: 'Prédio colado em prédio e padaria em toda esquina.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 3 },
  { nome: 'Avenida Atlântica', frase: 'Copacabana: do cinco estrelas ao vendedor de mate, a mesma calçada.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 4 },
  { nome: 'Ipanema', frase: 'O metro quadrado mais caro. O pôr do sol ainda é de graça.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 4 },
  { nome: 'Leblon', frase: 'Novela das nove, pôr do sol e Dois Irmãos no fim da rua.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 4 },
  { nome: 'Lagoa', frase: 'Sete quilômetros e meio de volta, com o Corcovado olhando.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#56603a', '#56603a'], rua: 2.8 },
  { nome: 'Jardim Botânico', frase: 'Palmeira imperial de um lado, Jóquei do outro e a Floresta descendo até a calçada.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#4d6334', '#4d6334'], rua: 2.6 },
  { nome: 'Gávea', frase: 'Praça Santos Dumont, boteco cheio e a ladeira esperando no fim da rua.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.002, .002], c: ['#4d6334', '#4d6334'], rua: 2.4 },
  { nome: 'Estrada da Gávea', frase: 'A única rua que atravessa a Rocinha de ponta a ponta. Ônibus, moto e curva em S.', piso: 'rua', muro: ['#96593f', '#a4684a', .9], t: [.002, .002], c: ['#7a6048', '#7a6048'], rua: 1.4 },
  { nome: 'Avenida Niemeyer', frase: 'Pedra de um lado, mar do outro e a curva seguinte escondida.', piso: 'asfalto', muro: ['#a39a89', '#978e7e', .75], t: [.002, .002], c: ['#4a5a34', '#4a5a34'], rua: 1.3 },
  { nome: 'Vidigal', frase: 'O morro com a melhor vista do Rio começa na beira da Niemeyer.', piso: 'asfalto', muro: ['#a39a89', '#978e7e', .75], t: [.002, .002], c: ['#6a5a44', '#4a5a34'], rua: 1.4 },
  { nome: 'São Conrado', frase: 'Asa-delta pousando na praia e a Pedra da Gávea em cima de tudo.', piso: 'rua', muro: ['#c9c3b4', '#beb8a9', .3], t: [.002, .002], c: ['#4d6334', '#4d6334'], rua: 1.8 },
  { nome: 'Estrada do Joá', frase: 'A estrada velha, pendurada na pedra, com o mar lá embaixo.', piso: 'asfalto', muro: ['#a39a89', '#978e7e', .75], t: [.002, .002], c: ['#3c5a2c', '#3c5a2c'], rua: 1.2 },
  { nome: 'Barra da Tijuca', frase: 'Passou a ponte, a cidade muda de escala.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 3 },
  { nome: 'Praia do Pepê', frase: 'Quiosque, prancha e vôlei: a Barra começa na areia.', piso: 'avenida', muro: ['#cfcabd', '#c4bfb2', .28], t: [.002, .002], c: ['#6d6a62', '#6d6a62'], rua: 4 },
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
const MAPA_DESCIDA = [...MAPA_GAVEA.slice(2, 16).reverse(), ...MAPA_BARRA.slice(0, 3)];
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
PISTAS[1].atalhos = PISTAS[1].atalhos.filter(r => r.nome !== 'Beco da Vista').concat([
  porPredio(142, 1, 'Galeria Posto Quatro', [[173, -.9, 2], [183, -2.2, 4]], { placa: '#1f4f58' }), porPredio(907, 1, 'Edifício Maré Alta', [[938, -.9, 2], [948, -2.2, 4]], { placa: '#7a2f2a', fach: ['moderno', 'varanda', 'brise'], cores: ['#e9dcc0', '#ffffff', '#cfd2cc'] }), pelaPraia(268, 392, -1, 'Galeria da Atlântica'), porBaixo(480, 602, 1, 'Metrô de Copacabana', 'metro', { estacao: [530, 552], nomeE: 'COPACABANA' }), porBaixo(1016, 1102, 1, 'Garagem de Ipanema', 'garagem'), pelaPraia(1562, 1676, -1, 'Boca do Canal do Leblon'), lajes(1944, 2036, 1, 'Lajes do Vidigal', [[1969, -1.4], [1982, -.4], [2002, -1.6]], { alto: 6 })]);
PISTAS[3].atalhos.push(porPredio(508, 1, 'Armazém Dezessete', [[539, -.9, 2], [550, -2.2, 3]], { tema: 'armazem', placa: '#5a2f22', fach: ['tijolo', 'pedra', 'tijolo'], cores: ['#e8dccf', '#e2d6c2', '#d2c4b8'] }), porBaixo(818, 950, -1, 'Mergulhão da Praça XV', 'garagem', { tunel: 1 }), porBaixo(1051, 1101, -1, 'Garagem do Castelo', 'garagem', { rampa: 12 }), porBaixo(1361, 1438, -1, 'Metrô da Carioca', 'metro', { estacao: [1386, 1402], nomeE: 'CARIOCA' }));
PISTAS[0].atalhos.push(lajes(196, 284, 1, 'Lajes da Grota', [[222, -.5], [234, -1.2], [246, -.6]]), porBaixo(498, 594, -1, 'Valão de Inhaúma', 'galeria'), lajes(662, 744, -1, 'Lajes de Inhaúma', [[688, -1], [701, -.6]]), porPredio(1206, -1, 'Mercado da Serra', [[1237, -.9, 2], [1248, -2.2, 3]], { tema: 'mercado', placa: '#a8332a', fach: ['reboco', 'reboco', 'tijolo'], cores: ['#f2efe4', '#e0b878', '#ffffff'] }), lajes(1706, 1786, -1, 'Lajes da Vila Cruzeiro', [[1731, -.8], [1744, -1.2]]), porBaixo(1800, 1892, 1, 'Galeria da Penha', 'galeria'));
PISTAS[2].atalhos.push(porPredio(1130, 1, 'Fábrica de Biscoito', [[1161, -.9, 2], [1172, -2.2, 3]], { tema: 'fabrica', placa: '#8a5a1a', fach: ['brise', 'janela', 'brise'], cores: ['#dfe0da', '#cfd2cc', '#efe9df'] }), porBaixo(1000, 1120, 1, 'Garagem do Shopping', 'garagem'), porBaixo(1385, 1500, 1, 'Galeria do Rio Faria', 'galeria'), porPredio(1704, 1, 'Mercado da Covanca', [[1735, -.9, 2], [1746, -2.2, 3]], { tema: 'mercado', placa: '#2f6a4a', fach: ['pastilha', 'reboco', 'janela'], cores: ['#f4ead2', '#e6d9c4', '#ffffff'] }), porBaixo(2240, 2370, 1, 'Túnel de Serviço', 'gruta'));
PISTAS[4].atalhos.push(porBaixo(122, 222, 1, 'Galeria do Rio Carioca', 'galeria'), porBaixo(336, 430, -1, 'Garagem da Tiradentes', 'garagem'), porPredio(836, 1, 'Sobrado do Jornal', [[867, -.9, 2], [878, -2.2, 3]], { tema: 'sobrado', placa: '#2a2a2e', fach: ['ecletico', 'sobrado', 'ecletico'], cores: ['#e8d9b8', '#d8a066', '#ecdcae'] }), porBaixo(1070, 1200, 1, 'Metrô da Uruguaiana', 'metro', { estacao: [1122, 1144] }));
PISTAS[5].atalhos.push(porBaixo(96, 196, 1, 'Garagem do Shopping', 'garagem'), porBaixo(1572, 1636, 1, 'Garagem do Condomínio', 'garagem'), porBaixo(2064, 2146, 1, 'Garagem da Praia', 'garagem'), porBaixo(706, 800, 1, 'Túnel do Joá', 'gruta'), pelaPraia(1800, 1912, -1, 'Boca do Canal do Pepê'), porPredio(1950, 1, 'Edifício Brisa do Pepê', [[1981, -.9, 2], [1993, -2.2, 3]], { placa: '#2a5a7a', fach: ['moderno', 'varanda', 'moderno'], cores: ['#ffffff', '#f4ead2', '#dfe0da'] }));
PISTAS[6].atalhos.push(porBaixo(100, 200, 1, 'Valão de São Conrado', 'galeria'), porPredio(260, -1, 'Hotel da Pedra', [[291, -.9, 2], [302, -2.2, 3]], { tema: 'hotel', placa: '#3a5a6a', fach: ['varanda', 'moderno', 'varanda'], cores: ['#ffffff', '#f4ead2', '#dfe0da'] }), lajes(580, 648, -1, 'Lajes da Rocinha', [[604, -.8], [615, -1]]), lajes(1076, 1140, 1, 'Lajes do Alto', [[1100, -.8], [1112, -.8]]), porBaixo(1258, 1352, 1, 'Garagem da Gávea', 'garagem'));
PISTAS[7].atalhos.push(porBaixo(98, 190, 1, 'Adutora do Horto', 'galeria'), porBaixo(1070, 1148, -1, 'Túnel da Vista Chinesa', 'gruta'), porPredio(1720, -1, 'Hotel Abandonado', [[1751, -.9, 2], [1762, -2.2, 3]], { tema: 'ruina', placa: '#4a4f3a', fach: ['pedra', 'pedra', 'pedra'], cores: ['#a9a58c', '#9a967f', '#a5a088'] }), porBaixo(1836, 1926, -1, 'Adutora do Alto', 'gruta'));
PISTAS[8].atalhos.push(porBaixo(138, 230, -1, 'Adutora do Silvestre', 'gruta'), lajes(254, 322, -1, 'Lajes dos Prazeres', [[279, -.8], [290, -.8]]), lajes(1066, 1128, 1, 'Lajes do Curvelo', [[1090, -.8]]));
PISTAS[9].atalhos.push(porCima(396, 488, 1, 'Elevado do Gasômetro'), porBaixo(824, 944, 1, 'Galeria do Cunha', 'galeria'), porPredio(1020, 1, 'Fábrica de Tecido', [[1051, -.9, 2], [1062, -2.2, 3]], { tema: 'fabrica', placa: '#2f4f6a', fach: ['tijolo', 'pedra', 'tijolo'], cores: ['#d2c4b8', '#e8dccf', '#c9b8a8'] }), porBaixo(1200, 1340, 1, 'Garagem de Carga', 'garagem'), lajes(1358, 1444, 1, 'Lajes da Maré', [[1384, -.6], [1397, -.8], [1410, -.8]]));
PISTAS[10].atalhos.push(porBaixo(144, 238, -1, 'Metrô São Francisco Xavier', 'metro', { estacao: [180, 200] }), porBaixo(576, 668, 1, 'Garagem da Saens Peña', 'garagem'), porBaixo(1052, 1144, 1, 'Piscinão da Varnhagen', 'piscinao'), porCima(1950, 2070, 1, 'Viaduto do Maracanã', { vaos: [[2016, 0, 3]] }));
PISTAS[11].atalhos.push(porBaixo(736, 850, 1, 'Mergulhão de Niterói', 'garagem', { tunel: 1 }), porBaixo(990, 1100, 1, 'Garagem das Barcas', 'garagem'), porPredio(1634, 1, 'Hotel Boa Viagem', [[1665, -.9, 2], [1676, -2.2, 3]], { tema: 'hotel', placa: '#2a4a6a', fach: ['pastilha', 'varanda', 'moderno'], cores: ['#f4ead2', '#ffffff', '#dfe0da'] }), porBaixo(1762, 1854, 1, 'Túnel do Ingá', 'gruta'), pelaPraia(2284, 2390, 1, 'Galeria de Icaraí'));
// DESCIDA DA ROCINHA: do alto da favela até a praia de São Conrado, pela mesma Estrada da Gávea, agora para baixo
{ const DD = TRACO_DESCIDA, m = DD.marca, N = DD.da.length, parteD = (n, a, b, ...r) => { RUAS['desc_' + n] = { da: DD.da.slice(a, b), dy: DD.dy.slice(a, b) }; return ['desc_' + n, 0, 0, ...r]; }, vira = r => ({ ...r, de: TOPO - r.ate, ate: TOPO - r.de, lado: -r.lado, pts: r.pts.slice().reverse() });
  PISTAS.push({ id: 'descida', orla: 1, nome: 'Descida da Rocinha', titulo: ['Descida', 'da Rocinha'], sub: 'Alto da Gávea, Rocinha inteira ladeira abaixo, São Conrado, praia do Pepino', rumo: DD.rumo * 180 / Math.PI, y: DD.y, mar: 0, hora: [-.35, .5], cidade: 'gavea', traco: DD, desce: 1, mapa: MAPA_DESCIDA,
    trechos: [parteD('roc', 0, 495, 13, 7, 0, ''), parteD('sc', 495, m.vira, 18, 37, 0, ''), parteD('golfe', m.vira, m.praia, 14.5, 37, 0, ''), parteD('mar', m.praia, N - 46, 22, 11, 0, ''), parteD('fim', N - 46, N, 22, 11, 0, 'fim')], atalhos: [...GD.ramos.slice(0, 2).map(r => ({ ...vira(r), larg: 8, zona: Z.ROCINHA, piso: 'beco', porta: 'aberta' })),
      lajes(244, 352, 1, 'Escadaria das Lajes', [[274, -.4], [287, -.4], [300, -.4], [313, -.4], [327, -.4]], { plana: 1, alto: 5 }), porBaixo(436, 500, -1, 'Galeria do Valão', 'galeria', { rampa: 12 }), porPredio(606, -1, 'Shopping do Pepino', [[637, -.9, 2], [648, -2.2, 3]], { placa: '#5a2f5a', fach: ['moderno', 'varanda', 'moderno'], cores: ['#ffffff', '#f4ead2', '#dfe0da'] }), pelaPraia(836, 934, -1, 'Boca do Pepino'), secreta(540, 586, 1, 'Quadra da Descida', 'quadra')] }); }
// CENTRO À NOITE: noite fechada e chuva o tempo todo
{ const ND2 = TRACO_NOTURNA, N = ND2.da.length, zs = ND2.zonas, tr = []; zs.forEach(([a, z, w], i) => { const b = zs[i + 1]?.[0] ?? N, corta = b > N - 46 && a < N - 46 ? [[a, N - 46, ''], [N - 46, b, 'fim']] : [[a, b, '']]; for (const [u, v, t] of corta) { const n = 'not_' + u; RUAS[n] = { da: ND2.da.slice(u, v), dy: [] }; tr.push([n, 0, 0, w, z, 0, t]); } });
  PISTAS.push({ id: 'noturna', nome: 'Centro à Noite', titulo: ['Centro', 'à Noite'], sub: 'Lapa, Avenida Chile, Rio Branco, Candelária, Primeiro de Março, Castelo', rumo: ND2.rumo * 180 / Math.PI, y: 4, mar: 0, hora: [.97, 1], chuva: 1, cidade: 'lapa', traco: ND2, esq: ND2.esq, nesta: ND2.nesta, mapa: MAPA_NOTURNA, trechos: tr, atalhos: [...ND2.ramos.map(r => ({ ...r, abre: 1, larg: 11.5, piso: 'rua', porta: 'aberta' })),
      porPredio(84, -1, 'Gafieira do Largo', [[115, -.9, 2], [126, -2.2, 3]], { tema: 'antigo', placa: '#5a1f2a', fach: ['ecletico', 'sobrado', 'ecletico'], cores: ['#ecdcae', '#c892a0', '#e8d9b8'] }), porPredio(296, 1, 'Livraria da Avenida', [[327, -.9, 2], [338, -2.2, 3]], { tema: 'sobrado', placa: '#23382f', fach: ['ecletico', 'sobrado', 'ecletico'], cores: ['#e6d9c4', '#8fb4b8', '#ecdcae'] }),
      porBaixo(372, 446, -1, 'Metrô da Uruguaiana', 'metro', { estacao: [400, 414], nomeE: 'URUGUAIANA' }), porBaixo(592, 724, -1, 'Mergulhão da Praça XV', 'garagem', { tunel: 1 }), porPredio(770, -1, 'Palacete do Castelo', [[801, -.9, 2], [812, -2.2, 3]], { tema: 'antigo', placa: '#2a2f4a', fach: ['ecletico', 'pedra', 'ecletico'], cores: ['#f4eee0', '#e6d9c4', '#d8cfb8'] }), secreta(180, 226, -1, 'Sebo da Chuva', 'sebo')] }); }
// uma passagem secreta por pista: sem placa, sem aviso
// PASSAGENS NOVAS nas pistas antigas, nos trechos que eram só reta. Cada uma tem altura e saltos diferentes: s1 curta, s2 em escada, s3 comprida de telhado em telhado
{ const s1 = d => [[d + 31, -.9, 2], [d + 42, -2.2, 3]], s2 = d => [[d + 30, -1.3, 2], [d + 41, -1.3, 2], [d + 52, -1.5, 3]], s3 = d => [[d + 31, -.6, 3], [d + 45, -.8, 2], [d + 58, -.8, 3], [d + 70, -1.4, 3]], C1 = ['#e2d6c2', '#d2c4b8', '#e8dccf'], C2 = ['#f4ead2', '#ffffff', '#dfe0da'], C3 = ['#ecdcae', '#c892a0', '#8fb4b8'];
  const N = (k, de, lado, nome, tema, S, placa, fach, cores, o = {}) => PISTAS[k].atalhos.push(porPredio(de, lado, nome, S(de), { tema, placa, fach, cores, total: S === s3 ? 100 : S === s2 ? 84 : 72, alto: S === s1 ? 7.4 : 8, ...o }));
  N(0, 60, 1, 'Depósito da Grota', 'armazem', s1, '#5a2f22', ['tijolo', 'reboco', 'tijolo'], C1);
  N(0, 1690, 1, 'Confecção da Penha', 'fabrica', s1, '#2f4f6a', ['reboco', 'janela', 'tijolo'], C3);
  N(2, 392, -1, 'Retífica da Maré', 'fabrica', s2, '#8a5a1a', ['tijolo', 'brise', 'tijolo'], C1);
  N(2, 506, -1, 'Depósito da Linha do Trem', 'armazem', s1, '#5a2f22', ['tijolo', 'pedra', 'tijolo'], C1);
  N(2, 1246, -1, 'Clube da Água Santa', 'antigo', s2, '#2a2f4a', ['reboco', 'pedra', 'janela'], C2);
  N(2, 2616, 1, 'Pousada da Covanca', 'ruina', s1, '#4a4f3a', ['pedra', 'pedra', 'pedra'], ['#a9a58c', '#9a967f', '#a5a088']);
  N(3, 276, 1, 'Armazém da Gamboa', 'armazem', s1, '#5a2f22', ['tijolo', 'pedra', 'tijolo'], C1);
  N(4, 440, 1, 'Mercado da Rua Larga', 'mercado', s1, '#a8332a', ['sobrado', 'ecletico', 'sobrado'], C3);
  N(4, 640, 1, 'Trapiche da Saúde', 'armazem', s1, '#3a4a2f', ['tijolo', 'pedra', 'tijolo'], C1);
  N(5, 1112, 1, 'Hotel da Joatinga', 'hotel', s1, '#3a5a6a', ['varanda', 'moderno', 'varanda'], C2);
  N(6, 1300, -1, 'Mercado da Gávea', 'mercado', s1, '#a8332a', ['reboco', 'janela', 'reboco'], C3);
  N(8, 1236, 1, 'Casarão da Lapa', 'antigo', s1, '#5a1f2a', ['ecletico', 'sobrado', 'ecletico'], C3);
  N(9, 420, -1, 'Tecelagem de São Cristóvão', 'fabrica', s3, '#2f4f6a', ['tijolo', 'pedra', 'tijolo'], C1);
  PISTAS[9].atalhos.push(porBaixo(560, 660, -1, 'Galeria da Leopoldina', 'galeria'));
  N(9, 1104, -1, 'Frigorífico do Fundão', 'armazem', s2, '#2a5a7a', ['brise', 'janela', 'brise'], C2);
  N(9, 1700, -1, 'Gráfica da Avenida', 'fabrica', s2, '#8a5a1a', ['janela', 'brise', 'janela'], C2);
  N(9, 2100, -1, 'Garagem dos Ônibus', 'armazem', s3, '#3a4a2f', ['tijolo', 'reboco', 'tijolo'], C1);
  N(10, 292, -1, 'Cinema da Conde de Bonfim', 'antigo', s1, '#5a1f2a', ['ecletico', 'moderno', 'ecletico'], C3);
  N(10, 984, -1, 'Shopping da Varnhagen', 'galeria', s2, '#1f4f58', ['moderno', 'varanda', 'moderno'], C2);
  N(10, 1360, 1, 'Fábrica da Tijuca', 'fabrica', s1, '#8a5a1a', ['tijolo', 'pedra', 'tijolo'], C1);
  N(11, 868, 1, 'Mercado de Niterói', 'mercado', s1, '#a8332a', ['ecletico', 'reboco', 'ecletico'], C3);
  N(11, 1970, -1, 'Clube de São Francisco', 'antigo', s2, '#2a2f4a', ['varanda', 'moderno', 'varanda'], C2);
}
[[0, 1200, 1246, 1, 'Ferro-Velho do Morro', 'ferro'], [1, 704, 750, 1, 'Galeria Maré Mansa', 'galeria'], [2, 2104, 2150, 1, 'Galpão da Transportadora', 'carga'], [3, 1460, 1506, 1, 'Mercado do Camelô', 'camelo'], [4, 1240, 1286, -1, 'Gafieira Lua Cheia', 'gafieira'], [5, 1800, 1846, 1, 'Obra sem Vigia', 'obra'], [6, 356, 402, -1, 'Garagem do Clube', 'clube'], [7, 1304, 1350, 1, 'Viveiro da Serra', 'viveiro'], [8, 298, 344, 1, 'Oficina do Bonde', 'bonde'], [9, 1676, 1722, 1, 'Depósito Três Irmãos', 'deposito'], [10, 1556, 1602, 1, 'Barracão da Curva', 'samba'], [11, 1168, 1214, 1, 'Estaleiro Água Mansa', 'estaleiro']].forEach(([k, ...a]) => PISTAS[k].atalhos.push(secreta(...a)));
// RIO ABERTO: Santa Teresa, Lapa e Centro juntos. O passeio não tem trajeto: em cada cruzamento o carro passa para a rua em que entrou
{ const A = ABERTA; PISTAS.push({ id: 'aberta', aberto: 1, nome: 'Rio Aberto', titulo: ['Rio', 'Aberto'], sub: 'De Santa Teresa à Barra, pela Rocinha e pelo Joá', rumo: A.rumo * 180 / Math.PI, y: A.y, mar: 0, hora: [-.6, .9], cidade: 'teresa', traco: A, mapa: [...MAPA_ABERTA, ...RUAS_SUL[0][3].filter((_, i) => i % 20 === 0).map((x, n) => [-43.178 + x / 1025460, -22.903 - RUAS_SUL[0][3][n * 20 + 1] / 1107470])], atalhos: PISTAS[8].atalhos,
  trechos: A.trechos.map(([a, b, z, w], k) => { RUAS['ab_' + k] = { da: A.da.slice(a, b).map(v => v / 10), dy: A.dy.slice(a, b) }; return ['ab_' + k, 0, 0, w, z, 0, k === A.trechos.length - 1 ? 'fim' : '']; }) }); }
export const P = {};
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
export function carregar(k, extra) {
  const T = PISTAS[k], V = ['x', 'y', 'z', 'a', 'k', 'b', 'sl', 'w', 'zona', 'vao', 'livre', 'tipo', 'ramo', 'eq', 'rua']; for (const v of V) P[v] = []; P.n = 0; P.vaos = []; P.marcos = []; P.ramos = []; P.kj = []; P.mole = null; P.lotado = null; P.dy = []; P.lc = []; P.and = []; P.sub = []; P.fundo = 0; P.pista = T; P.num = k; P.orla = !!T.orla; P.via = ['amarela', 'brasil'].includes(T.cidade); P.rel = ['gavea', 'barra', 'amarela', 'brasil', 'floresta', 'teresa', 'penha', 'tijuca', 'niteroi'].includes(T.cidade); P.plana = ['centro', 'lapa'].includes(T.cidade); P.ab = [[], []]; P.lo = P.hi = null; P.desvios = []; P.evs = []; P.trem = P.estadio = null; P.sinais = []; P.pontos = []; P.casa = new Set();
  let a = T.rumo * Math.PI / 180, x = 0, z = 0, dys = [], run = [], r = 0; P.ini = [];
  for (const [L, curva, dy, w, zona, livre, tipo] of T.trechos) {
    const real = RUAS[L], n = real ? real.da.length : Math.round(L / PASSO), pe = []; let soma = 0; P.ini.push(P.n);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = Math.min(1, Math.min(t, 1 - t) / (tipo === 'esq' ? .2 : .3)); pe.push(q); soma += q; }
    if (tipo === 'vao') P.marcos.push({ i0: P.n, i1: P.n + n }); if (tipo === 'fim') P.fim = P.n;
    for (let i = 0; i < n; i++) { const da = real ? real.da[i] * Math.PI / 1800 : curva * Math.PI / 180 * pe[i] / soma; a += da; P.x.push(x); P.z.push(z); P.a.push(a); P.k.push(da / PASSO); P.w.push(w); P.zona.push(zona); P.livre.push(livre); P.tipo.push(tipo === 'vao' ? '' : tipo); P.vao.push(false); P.ramo.push(-1); P.rua.push(tipo === 'vao' || livre > 2.5 || tipo === 'escada' ? 0 : ZONAS[zona].rua || 0); P.eq.push(P.n); dys.push(real ? (real.dy[i] || 0) / 100 : dy / n); run.push(r); x += Math.sin(a) * PASSO; z -= Math.cos(a) * PASSO; P.n++; }
  }
  const n = P.n, suav = (v, m, reps) => { for (let q = 0; q < reps; q++) { const o = v.slice(); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) if (run[j] === run[i]) { s += o[j]; c++; } v[i] = s / c; } } };
  P.ct = T.cidade || ''; P.cfim = 0; P.i0 = 0; if (T.centro) { P.i0 = P.zona.indexOf(Z.PORTO); P.org = { x: P.x[P.i0] - CENTRO.x, z: P.z[P.i0] - CENTRO.z }; P.cfim = P.n; } else if (P.ct) { P.org = { x: P.x[0] - (T.traco || TRACO[P.ct]).x, z: P.z[0] - (T.traco || TRACO[P.ct]).z }; P.cfim = P.ct === 'orla' ? OF : P.n; }
  suav(dys, 8, 3); suav(P.w, 5, 1); if (T.pedagio) for (let i = T.pedagio - 60; i < T.pedagio + 60; i++) { /* a praça do pedágio abre e fecha aos poucos */ const u = cl((60 - Math.abs(i - T.pedagio)) / 42, 0, 1); P.w[i] += 12 * u * u * (3 - 2 * u); } suav(P.livre, 5, 1); let y = T.y; for (let i = 0; i < n; i++) { P.y.push(y); y += dys[i]; } const EL = TRACO[P.ct]?.alto; if (EL) for (let i = 0; i < EL + 30; i++) { /* na ponte, a altura livre é a do tabuleiro até o fundo da baía */ const u = cl((EL + 8 - i) / 46, 0, 1), v = P.y[i] - 3.1 + 8.6 * cl((EL - 52 - i) / 14, 0, 1); P.livre[i] = Math.max(0, v * Math.min(1, u * 1.6)); if (P.livre[i] > 2.5) P.rua[i] = 0; }
  P.b = P.k.map((k, i) => P.rua[i] ? cl(k * 2, -.05, .05) : cl(k * 11, -.15, .15)); P.esq = []; T.trechos.forEach((t, j) => { if (t[6] === 'esq') P.esq.push({ i: P.ini[j], f: (P.ini[j + 1] || n) - 1, d: Math.sign(t[1]) }); }); for (let q = 0; q < 2; q++) { const o = P.rua.slice(); for (let i = 1; i < n - 1; i++) if (o[i] && !(o[i - 1] && o[i + 1])) P.rua[i] = 0; } suav(P.b, 4, 2); if (P.ct) for (let i = P.i0; i < P.cfim; i++) P.b[i] *= .25; P.t = n;
  inclinar(0, n);
  P.aberto = T.aberto ? 1 : 0; P.sul0 = 0; P.cruza = P.gr = P.parada = null;
  // larguinhos do morro: na saída das curvas fechadas a rua abre uns metros, que é onde dá para botar de lado e passar
  P.largo = []; if (P.ct === 'gavea' || P.ct === 'descida') { /* na descida da Gávea a calçada cede um metro de cada lado para a pista */ for (let i = 0; i < n; i++) if (P.zona[i] === Z.GAVEA && P.rua[i] > 2.5 && P.w[i] - 2 * P.rua[i] < 9) P.rua[i] = 1.9; let u = -999; for (let i = 24; i < n - 60; i++) { const k = Math.abs(P.k[i]); if (!morroZ(P.zona[i]) || k < .022 || i - u < 46 || P.vao[i]) continue; let mx = 1; for (let j = i - 6; j <= i + 6; j++) if (Math.abs(P.k[j]) > k) mx = 0; if (!mx) continue; u = i; P.largo.push(i); for (let j = i - 2; j < i + 36; j++) if (morroZ(P.zona[j])) P.w[j] += 3.6 * Math.min(1, (j - i + 3) / 6, (i + 36 - j) / 6); } }
  for (const at of extra || T.atalhos) ramo(at); if (P.aberto) abrir();
  // onde um prédio de verdade chega mais perto, a rua aperta ali
  for (const c of { centro: [2189, 2906, 2964], lapa: [1381, 1576], orla: [2606], tijuca: [2379, 2801], barra: [2352], niteroi: [2526, 2805, 3032] }[P.ct] || []) for (let i = c - 12; i <= c + 12; i++) if (P.ramo[i] >= 0) P.w[i] = Math.min(P.w[i], 9.4 + Math.max(0, Math.abs(i - c) - 3) * .4);
  for (const v of P.vaos) { const s = P.sl[v.i0 - 1], c = 1 / Math.hypot(1, s), alvo = (v.i1 - v.i0) * PASSO + (v.curto ? 4 : 6), ya = P.y[v.i1 + (v.curto ? 1 : 2)] - P.y[v.i0 - 1]; let vel = 12; for (; vel < 90; vel += .5) { const t = alvo / (vel * c); if (vel * c * s * t - G * t * t / 2 >= ya) break; } v.vel = vel; }
}
function inclinar(a, b) { for (let i = a; i < b; i++) { const j = (i < b - 1 && P.vao[i + 1] === P.vao[i]) ? i : i - 1; P.sl[i] = (P.y[Math.max(a, j) + 1] - P.y[Math.max(a, j)]) / PASSO; } }
// atalho: curva suave que sai pela lateral da pista e volta mais na frente
// raio em cada ponto de uma linha
const raioEm = (p, i) => { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], A = Math.hypot(b[0] - a[0], b[2] - a[2]), B = Math.hypot(c[0] - b[0], c[2] - b[2]), v = Math.abs(ang(Math.atan2(c[0] - b[0], -(c[2] - b[2])) - Math.atan2(b[0] - a[0], -(b[2] - a[2])))); return (A + B) / 2 / Math.max(1e-4, v); };
function abranda(p, R) { const o = p.map(q => q.slice()); for (let v = 0; v < 220; v++) { let mu = 0; const m = p.map(() => 0); for (let i = 1; i < p.length - 1; i++) if (raioEm(p, i) < R) for (let j = -2; j < 3; j++) if (i + j > 0 && i + j < p.length - 1) { m[i + j] = 1; mu = 1; } if (!mu) break; const c = p.map(q => q.slice()); for (let i = 1; i < p.length - 1; i++) if (m[i]) for (const k of [0, 2]) { const n = c[i][k] * .5 + (c[i - 1][k] + c[i + 1][k]) * .25; p[i][k] = Math.max(o[i][k] - 4.5, Math.min(o[i][k] + 4.5, n)); } } }
// encaixe da paralela na rua principal: entra e sai em curva suave, sempre no sentido da corrida
function engata(pts, ini, c, lado) {
  if (ini) pts.reverse(); const s = ini ? -1 : 1, e = pts.at(-1); let m = 1e9, j0 = c; for (let k = Math.max(0, c - 12); k < Math.min(P.n, c + 12); k++) { const d = Math.hypot(P.x[k] - e[0], P.z[k] - e[2]); if (d < m) { m = d; j0 = k; } }
  const curva = (corte, j) => { const n = pts.length - 1 - corte, A = pts[n], B = pts[n - 2], q = ponto(j, lado * (P.w[j] / 2 - 1.5)), h = Math.hypot(A[0] - B[0], A[2] - B[2]), D = Math.hypot(q.x - A[0], q.z - A[2]), t0 = [(A[0] - B[0]) / h * D, (A[2] - B[2]) / h * D], g = q.a - lado * s * .12, t1 = [Math.sin(g) * s * D, -Math.cos(g) * s * D], o = []; let ac = 0, x0 = A[0], z0 = A[2]; for (let k = 1; k <= 300; k++) { const u = k / 300, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, v = 3 * u * u - 2 * u ** 3, w = u ** 3 - u * u, x = a * A[0] + b * t0[0] + v * q.x + w * t1[0], z = a * A[2] + b * t0[1] + v * q.z + w * t1[1]; ac += Math.hypot(x - x0, z - z0); x0 = x; z0 = z; if (ac >= PASSO) { ac -= PASSO; o.push([x, A[1] + (q.y - A[1]) * u * u * (3 - 2 * u), z]); } } return [n, o]; };
  let best = null; for (let corte = 0; corte < Math.min(13, pts.length >> 2); corte++) for (let g = -2; g < 24; g++) { const j = j0 + g * s; if (j < 6 || j > P.n - 8) continue; const [n, o] = curva(corte, j); if (o.length < 2) continue; const l = [...pts.slice(n - 3, n + 1), ...o]; for (const d of [1, 2.5, 4]) { const q = ponto(cl(j + d * s, 1, P.n - 3), lado * (P.w[j] / 2 - 1.5 - d * .5)); l.push([q.x, q.y, q.z]); } /* a volta só acaba quando o carro está alinhado com a rua principal */ let r = 99; for (let i = 1; i < l.length - 1; i++) r = Math.min(r, raioEm(l, i)); const custo = Math.max(0, 19 - r) * 5 + Math.max(0, 14 - r) * 14 + o.length * .9 + corte * 1.1 + Math.abs(g) * .25; if (!best || custo < best[0]) best = [custo, n, o, j]; }
  if (best) { pts.length = best[1] + 1; pts.push(...best[2]); c = best[3] + 2 * s; }
  /* o pedaço que corre por dentro da avenida não conta: a rua começa onde ela se separa */ const den = p => { let m = 1e9, j = c; for (let k = Math.max(0, c - 34); k < Math.min(P.n, c + 34); k++) { const d = Math.hypot(P.x[k] - p[0], P.z[k] - p[2]); if (d < m) { m = d; j = k; } } return [P.w[j] / 2 - m, j]; };
  while (pts.length > 34) { const [d, j] = den(pts.at(-3)); if (d < .2) break; pts.pop(); c = Math.max(8, Math.min(P.n - 10, j + 2 * s)); }
  if (ini) pts.reverse(); return c;
}
function ramo(at) {
  let { de, ate, lado, larg = 8.5, salto = 0, livre = 0, onda = 0, abre = .95, sobe = 0 } = at, fa = .3, q0 = ponto(de + 2, lado * P.w[de] / 2), q1 = ponto(ate - 2, lado * P.w[ate] / 2), h0 = q0.a + lado * fa, h1 = q1.a - lado * fa, d = Math.hypot(q1.x - q0.x, q1.z - q0.z), m = d * abre;
  const t0 = [Math.sin(h0) * m, P.sl[de] * m, -Math.cos(h0) * m], t1 = [Math.sin(h1) * m, P.sl[ate] * m, -Math.cos(h1) * m], A = [q0.x, q0.y, q0.z], B = [q1.x, q1.y, q1.z];
  const H = t => { const u = t * t, v = u * t; return [0, 1, 2].map(i => (2 * v - 3 * u + 1) * A[i] + (v - 2 * u + t) * t0[i] + (3 * u - 2 * v) * B[i] + (v - u) * t1[i]); }, nx = Math.cos(Math.atan2(q1.x - q0.x, q0.z - q1.z)), nz = Math.sin(Math.atan2(q1.x - q0.x, q0.z - q1.z)),
    // onda: o caminho serpenteia; sobe: passa por cima (laje, barranco)
    K = t => { const p = H(t), g = Math.sin(Math.PI * t) ** 2, o = onda * g * Math.sin(2 * Math.PI * t); return [p[0] + nx * o, p[1] + sobe * g, p[2] + nz * o]; };
  if (at.via) return ramoVia(at); const pts = [A]; let ant = A, ac = 0; for (let i = 1; i <= 4000; i++) { const p = K(i / 4000), e = Math.hypot(p[0] - ant[0], p[2] - ant[2]); ac += e; ant = p; if (ac >= PASSO) { pts.push(p); ac -= PASSO; } }
  if (at.pts) { pts.length = 0; const n = at.pts.length; at.pts.forEach(([x, z, y], i) => pts.push([x + P.org.x, y !== undefined ? y : P.y[de] + (P.y[ate] - P.y[de]) * i / (n - 1), z + P.org.z]));
    // esquina fechada demais para um carro vira curva de raio possível, sem sair da rua
    abranda(pts, 15); de = engata(pts, 1, de, lado); ate = engata(pts, 0, ate, lado); abranda(pts, 13); at = { ...at, de, ate }; }
  const b0 = P.t, N = pts.length, id = P.ramos.length, meio = N >> 1, nv = Math.round(salto / PASSO); let v0 = 1e9, v1 = 1e9; if (nv) { v0 = b0 + meio - (nv >> 1); v1 = v0 + nv; }
  pts.forEach((p, i) => { const q = pts[Math.min(N - 1, i + 1)], o = pts[Math.max(0, i - 1)], I = b0 + i, f = i / (N - 1); P.x[I] = p[0]; P.y[I] = p[1] - .04; P.z[I] = p[2]; P.a[I] = i < N - 1 ? Math.atan2(q[0] - p[0], -(q[2] - p[2])) : Math.atan2(p[0] - o[0], -(p[2] - o[2])); P.w[I] = larg + 6 * Math.max(0, 1 - Math.min(i, N - 1 - i) / 8); P.zona[I] = at.zona ?? P.zona[Math.round(de + (ate - de) * f)]; P.vao[I] = I >= v0 && I < v1; P.livre[I] = P.vao[I] ? 9 : livre * Math.min(1, Math.min(i, N - 1 - i) / 8); P.tipo[I] = at.piso || 'atalho'; P.rua[I] = at.pts && !(P.ct === 'floresta' && at.zona !== Z.HORTO) && i > 9 && i < N - 10 ? 1.6 : 0; P.ramo[I] = id; P.eq[I] = de + 2 + (ate - de - 4) * f; P.b[I] = 0; });
  const ref = P.a[b0]; for (let i = b0 + 1; i < b0 + N; i++) P.a[i] = P.a[i - 1] + ang(P.a[i] - P.a[i - 1]); for (let i = b0; i < b0 + N; i++) P.k[i] = ((P.a[Math.min(b0 + N - 1, i + 1)] - P.a[Math.max(b0, i - 1)]) / (2 * PASSO)) || 0;
  P.t = b0 + N; if (nv) { P.vaos.push({ i0: v0, i1: v1, curto: 1 }); for (let j = 0; j <= 5; j++) P.y[v0 - 1 - j] += 1.1 * ((5 - j) / 5) ** 2; }
  // na serra a rua principal sobe e desce rápido: as pontas do caminho pegam a altura dela no ponto mais próximo
  if (P.ct === 'floresta' || P.ct === 'teresa' || P.ct === 'penha') { const fixo = new Uint8Array(N), H = Math.min(16, N >> 1); for (const [c, dir, base] of [[de, 1, b0], [ate, -1, b0 + N - 1]]) for (let q = 0; q < H; q++) { const I = base + dir * q; let m = 1e9, k = c; for (let j = Math.max(0, c - 14); j < Math.min(P.n, c + 14); j++) { const d = (P.x[j] - P.x[I]) ** 2 + (P.z[j] - P.z[I]) ** 2; if (d < m) { m = d; k = j; } } m = Math.sqrt(m); if (m > 24) break; const u = cl((24 - m) / 12, 0, 1); P.y[I] += (P.y[k] - .04 - P.y[I]) * u * u * (3 - 2 * u); if (m < 13) fixo[I - b0] = 1; }
    for (let v = 0; v < 30; v++) for (let i = 1; i < N - 1; i++) if (!fixo[i]) P.y[b0 + i] = (P.y[b0 + i - 1] + 2 * P.y[b0 + i] + P.y[b0 + i + 1]) / 4; }
  inclinar(b0, b0 + N); P.ramos.push({ ...at, b0, b1: b0 + N, id }); { /* a dobra da esquina também conta como curva */ const K = P.kj ||= []; for (const [I, c, s] of [[b0 + 3, de + 2, 1], [b0 + N - 4, ate - 2, -1]]) { const k = Math.abs(ang(P.a[I] - P.a[c])) / 26; for (let j = -3; j < 3; j++) K[I + j * s] = k; } }
  // onde o muro abre
  const S = lado < 0 ? 0 : 1; for (const [c, I0] of [[de, b0], [ate, b0 + N - 1]]) for (let i = Math.max(0, c - (at.pts ? 32 : 14)); i < Math.min(P.n, c + (at.pts ? 32 : 16)); i++) { const q = ponto(i, lado * P.w[i] / 2); let m = 1e9, mj = 0; for (let j = Math.max(b0, I0 - (at.pts ? 36 : 18)); j < Math.min(b0 + N, I0 + (at.pts ? 36 : 18)); j++) { const e = Math.hypot(P.x[j] - q.x, P.z[j] - q.z); if (e < m) { m = e; mj = j; } } if (m < P.w[mj] / 2 + .6) P.ab[S][i] = id + 1; }
}
// CAMINHO EM ANDARES: segue a rua de verdade, com lado e altura próprios. P.dy = altura em relação a ela; P.sub = 1 rampa aberta, 2 coberto
function ramoVia(at) {
  const { de, ate, lado, larg = 8.6, vaos = [], pele } = at, V = at.via, corr = s => vaos.filter(v => s >= v[0]).length, N0 = ate - de, E = [], Y = [], K = [];
  for (let k = 0; k <= N0; k++) { const s = de + k; let j = 0; while (j < V.length - 2 && V[j + 1][0] <= s) j++; const A = V[j], B = V[j + 1], u = cl((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), w = P.w[s], ev = e => Array.isArray(e) ? -w - e[1] : e; E.push(ev(A[1]) + (ev(B[1]) - ev(A[1])) * u); Y.push(A[2] + (B[2] - A[2]) * u); K.push(corr(s)); }
  const suave = (v, m, reps, corta) => { for (let q = 0; q < reps; q++) { const o = v.slice(); for (let i = 1; i < N0; i++) { let s = 0, c = 0; const h = Math.min(m, i, N0 - i); for (let j = i - h; j <= i + h; j++) if (!corta || K[j] === K[i]) { s += o[j]; c++; } v[i] = s / c; } } };
  suave(E, 3, 3); suave(Y, 2, 2, 1); const my = []; for (let k = 0; k <= N0; k++) { let s = 0; for (let j = -3; j < 4; j++) s += P.y[cl(de + k + j, 0, P.n - 1)]; my.push(s / 7); }
  // passo igual ao longo do caminho; o vão conta em amostras a partir do ponto do salto
  const S = [], pos = s => { const k = cl(s - de, 0, N0 - 1e-4), i = k | 0, f = k - i, q = ponto(s, lado * (P.w[de + i] / 2 + (P.w[Math.min(P.n - 1, de + i + 1)] - P.w[de + i]) / 2 * f + E[i] + (E[i + 1] - E[i]) * f)); return [q.x, q.z]; }; let ant = pos(de), ac = PASSO; for (let s = de; s < ate; s += .02) { const p = pos(s); ac += Math.hypot(p[0] - ant[0], p[1] - ant[1]); ant = p; if (ac >= PASSO) { S.push([s, ...p]); ac -= PASSO; } }
  const b0 = P.t, N = S.length, id = P.ramos.length, zr = []; for (const v of vaos) { const i = S.findIndex(q => q[0] >= v[0]); zr.push([b0 + i, b0 + i + v[1]]); }
  const H = { galeria: 4.7, gruta: 4.9, metro: 5.5, garagem: 4.6, piscinao: 5.2 }[pele] || 0;
  S.forEach(([s, x, z], i) => { const I = b0 + i, k = cl(s - de, 0, N0 - 1e-4), a = k | 0, f = k - a, vz = zr.find(q => I >= q[0] && I < q[1]); let y = K[a] === K[a + 1] ? Y[a] + (Y[a + 1] - Y[a]) * f : Y[K[a] < zr.filter(q => I >= q[0]).length ? a + 1 : a]; const ry = my[a] + (my[a + 1] - my[a]) * f, q = S[Math.min(N - 1, i + 1)], o = S[Math.max(0, i - 1)]; P.x[I] = x; P.z[I] = z; P.y[I] = ry + y - .03; P.dy[I] = y; P.a[I] = i < N - 1 ? Math.atan2(q[1] - x, -(q[2] - z)) : Math.atan2(x - o[1], -(z - o[2])); P.lc[I] = lado * (P.w[s | 0] / 2 + E[a]); P.w[I] = larg + 3 * Math.max(0, 1 - Math.min(i, N - 1 - i) / 5); P.zona[I] = P.zona[s | 0]; P.vao[I] = !!vz; P.livre[I] = y > 1 ? y : 0; P.tipo[I] = at.piso; P.rua[I] = 0; P.ramo[I] = id; P.eq[I] = s; P.b[I] = 0; P.and[I] = 1; P.sub[I] = at.ent ? s >= at.ent && s < at.vaos[0][0] ? 5 : 0 : at.segredo ? i >= 9 && i < N - 10 ? 5 : 0 : H && y < -(H + .35) ? 2 : y < -.12 ? 1 : 0; });
  if (at.plana) { /* laje de verdade é reta: quem desce é a ladeira, então cada salto cai um andar */ let i = b0; while (i < b0 + N && P.eq[i] < (at.topo || de + 6 + (at.rampa || 13))) i++; for (const [k, [v0, v1]] of zr.entries()) { const y = Math.min(P.y[i], k ? P.y[zr[k - 1][0] - 1] - .5 : 1e9), ult = k === zr.length - 1; if (!ult) { const c = v0; for (let j = i; j < c; j++) { P.y[j] = y; } } else for (let j = i; j < v0; j++) P.y[j] = y; i = v1; for (let j = v0; j < v1; j++) P.y[j] = P.y[Math.min(v1, b0 + N - 1)]; } for (let j = b0; j < b0 + N; j++) { const s = P.eq[j], k = cl(s - de, 0, N0 - 1e-4), a = k | 0; P.dy[j] = P.y[j] + .03 - (my[a] + (my[a + 1] - my[a]) * (k - a)); P.livre[j] = P.dy[j] > 1 ? P.dy[j] : 0; } }
  // na areia a galeria já está fora do chão: dali em diante é céu aberto
  if (at.praia) for (let i = b0; i < b0 + N; i++) if (P.eq[i] > at.praia - 5) P.sub[i] = P.eq[i] > at.praia + 1 ? 0 : 3;
  const ref = P.a[b0]; for (let i = b0 + 1; i < b0 + N; i++) P.a[i] = P.a[i - 1] + ang(P.a[i] - P.a[i - 1]); for (let i = b0; i < b0 + N; i++) P.k[i] = ((P.a[Math.min(b0 + N - 1, i + 1)] - P.a[Math.max(b0, i - 1)]) / (2 * PASSO)) || 0;
  P.t = b0 + N; for (const [v0, v1] of zr) { P.vaos.push({ i0: v0, i1: v1, curto: 1 }); for (let j = 0; j <= 4; j++) P.y[v0 - 1 - j] += .7 * ((4 - j) / 4) ** 2; }
  inclinar(b0, b0 + N); P.ramos.push({ ...at, b0, b1: b0 + N, id });
  const lf = Array.isArray(V.at(-1)[1]) ? -lado : lado; for (const [c, I0, L] of [[de, b0, lado], [ate, b0 + N - 1, lf]]) for (let i = Math.max(0, c - 14); i < Math.min(P.n, c + 16); i++) { const q = ponto(i, L * P.w[i] / 2); let m = 1e9, mj = 0; for (let j = Math.max(b0, I0 - 18); j < Math.min(b0 + N, I0 + 18); j++) { if (Math.abs(P.dy[j]) > 1.1) continue; const e = Math.hypot(P.x[j] - q.x, P.z[j] - q.z); if (e < m) { m = e; mj = j; } } if (m < P.w[mj] / 2 + .6) P.ab[L < 0 ? 0 : 1][i] = id + 1; }
}
// ruas soltas do mapa aberto: cada uma é uma linha própria. Onde duas se encostam, o meio-fio abre dos dois lados
function abrir() {
  P.nomeS = [];
  T_RUAS().forEach(([nome, larg, zona, v, seg, alt], q) => { const p = [], o = [], C = []; for (let i = 0; i < v.length; i += 2) p.push([v[i] / 10 + P.org.x, v[i + 1] / 10 + P.org.z]); let ant = null, ac = PASSO; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 60; k++) { const t = k / 60, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3), x = f(0), z = f(1); if (ant) ac += Math.hypot(x - ant[0], z - ant[1]); ant = [x, z]; if (ac >= PASSO) { ac -= PASSO; o.push([x, z]); C.push(i + t); } } }
    if (q === P.pista.traco.ruas.length) P.sul0 = P.t;
      /* ponta que corre por dentro de outra rua, quase paralela (bifurcação em Y): corta até a borda. Duas ruas no mesmo asfalto travavam o trânsito de frente */
      if (q >= P.pista.traco.ruas.length) { const fundo = k => { const [x, z] = o[k], v = o[k ? k - 1 : 1], ax = Math.atan2(x - v[0], -(z - v[1])); for (let j = 1200; j < P.t; j++) { const dx = P.x[j] - x, dz = P.z[j] - z; if (dx * dx + dz * dz < (P.w[j] / 2 - 1) ** 2 && Math.abs(Math.cos(P.a[j] - ax)) > .8 && P.ramo[j + 4] === P.ramo[j] && P.ramo[j - 4] === P.ramo[j]) return 1; /* ponta com ponta não conta: ali as duas ruas só se emendam */ } return 0; }; let n = 0; while (o.length > 14 && n++ < 40 && fundo(o.length - 1) && fundo(o.length - 2)) { o.pop(); C.pop(); } n = 0; while (o.length > 14 && n++ < 40 && fundo(0) && fundo(1)) { o.shift(); C.shift(); } }
      const b0 = P.t, N = o.length, id = P.ramos.length, off = .035 + (q % 4) * .022, Y = [], E = []; for (const [x, z] of o) { let m = 1e9, k = 0; if (z - P.org.z > 1500) k = 1360; else for (let j = 1200; j < P.n - 2; j++) { const d = (P.x[j] - x) ** 2 + (P.z[j] - z) ** 2; if (d < m) { m = d; k = j; } } const u = cl((34 - Math.sqrt(m)) / 16, 0, 1); E.push(k); Y.push(4 + (P.y[k] - 4) * u * u * (3 - 2 * u) - off); }
      /* rua com altura própria (Estrada da Gávea): vem do modelo de terreno, um valor por vértice */ if (alt) for (let i = 0; i < Y.length; i++) { const c = Math.min(alt.length - 1.001, C[i]), a = c | 0; Y[i] = (alt[a] + (alt[a + 1] - alt[a]) * (c - a)) / 10 - off; }
    for (let v = 0; v < 6; v++) for (let i = 1; i < N - 1; i++) Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4;
    o.forEach(([x, z], i) => { const I = b0 + i, c = o[Math.min(N - 1, i + 1)], a = o[Math.max(0, i - 1)]; P.x[I] = x; P.z[I] = z; P.y[I] = Y[i]; P.a[I] = i < N - 1 ? Math.atan2(c[0] - x, -(c[1] - z)) : Math.atan2(x - a[0], -(z - a[1])); const sg = seg?.findLast(k => k[0] <= C[i]); P.nomeS[I] = sg?.[1] || nome; P.w[I] = sg?.[3] || larg; P.zona[I] = sg?.[2] === Z.TUNOVO ? Z.TUNEL : sg?.[2] || zona; P.vao[I] = false; P.livre[I] = 0; P.tipo[I] = P.w[I] > 16 ? 'avenida' : 'rua'; P.rua[I] = sg && q >= P.pista.traco.ruas.length ? ZONAS[P.zona[I]].rua : larg > 16 ? 2.8 : 1.6; P.ramo[I] = id; P.eq[I] = E[i]; P.b[I] = 0; });
    if (seg) for (const A of [P.w, P.rua]) for (let v = 0; v < 8; v++) for (let i = b0 + 1; i < b0 + N - 1; i++) A[i] = (A[i - 1] + 2 * A[i] + A[i + 1]) / 4;
    for (let i = b0 + 1; i < b0 + N; i++) P.a[i] = P.a[i - 1] + ang(P.a[i] - P.a[i - 1]); for (let i = b0; i < b0 + N; i++) P.k[i] = ((P.a[Math.min(b0 + N - 1, i + 1)] - P.a[Math.max(b0, i - 1)]) / (2 * PASSO)) || 0; P.t = b0 + N; inclinar(b0, b0 + N); P.ramos.push({ nome, seg, solta: 1, fora: 1, porta: 'aberta', piso: 'rua', lado: 1, de: E[0], ate: E[N - 1], b0, b1: b0 + N, id }); });
  P.gr = new Map(); for (let i = 0; i < P.t; i++) { if (P.and[i]) continue; const k = (P.x[i] >> 5) + ',' + (P.z[i] >> 5); (P.gr.get(k) || P.gr.set(k, []).get(k)).push(i); }
  P.cruza = [new Uint8Array(P.t), new Uint8Array(P.t)]; for (let i = 0; i < P.t; i++) if (!P.and[i]) for (const s of [0, 1]) { const q = ponto(i, (s ? 1 : -1) * (P.w[i] / 2 - .5)), a = acha(q.x, q.z, P.y[i], i); if (a && a[1] < .6) P.cruza[s][i] = 1; }
  // o morro começa e o cais termina: rua sem saída dos dois lados
  P.pontas = []; for (const r of [{ b0: 0, b1: P.n }, ...P.ramos.filter(r => r.solta)]) for (const f of [0, 1]) { const i = f ? r.b1 - 1 : r.b0; if (!acha(P.x[i], P.z[i], P.y[i], i, 4)) P.pontas.push([i, f]); }
}
const T_RUAS = () => [...P.pista.traco.ruas, ...RUAS_SUL, ...RUAS_LAGOA, ...RUAS_GAVEA];
// outra rua que passa por este ponto: [amostra, metros para fora da beirada (negativo = dentro)]
export function acha(x, z, y, eu, folga = 0) { let m = null; const r = P.ramo[eu], X = x >> 5, W = z >> 5; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of P.gr.get((X + a) + ',' + (W + b)) || []) { if (P.ramo[j] === r && Math.abs(j - eu) < 30 || Math.abs(P.y[j] - y) > 2.4) continue; const d = Math.hypot(P.x[j] - x, P.z[j] - z) - P.w[j] / 2; if (d < 2.5 + folga && (!m || d < m[1])) m = [j, d]; } return m; }
export const limites = i => { const r = P.ramo[i] ?? -1; return r < 0 ? [0, P.n] : [P.ramos[r].b0, P.ramos[r].b1]; };
export function local(px, pz, dica, o, tras = 5, frente = 24) {
  const [lo, hi] = limites(dica); let m = 1e9, mi = lo;
  for (let i = Math.max(lo, dica - tras), f = Math.min(hi - 2, dica + frente); i <= f; i++) { const d = (P.x[i] - px) ** 2 + (P.z[i] - pz) ** 2; if (d < m) { m = d; mi = i; } }
  let dx = px - P.x[mi], dz = pz - P.z[mi], a = P.a[mi], f = (dx * Math.sin(a) - dz * Math.cos(a)) / PASSO;
  if (f < 0 && mi > lo) { mi--; dx = px - P.x[mi]; dz = pz - P.z[mi]; a = P.a[mi]; f = (dx * Math.sin(a) - dz * Math.cos(a)) / PASSO; }
  o.i = mi; o.ff = f; o.f = cl(f, 0, 1); o.raw = mi + o.f; o.r = P.ramo[mi]; o.s = P.eq[mi] + (P.eq[mi + 1] - P.eq[mi]) * o.f; o.e = o.s | 0; o.a = a + (P.a[mi + 1] - a) * o.f;
  const cx = P.x[mi] + (P.x[mi + 1] - P.x[mi]) * o.f, cz = P.z[mi] + (P.z[mi + 1] - P.z[mi]) * o.f;
  o.lat = (px - cx) * Math.cos(o.a) + (pz - cz) * Math.sin(o.a); o.w = P.w[mi] + (P.w[mi + 1] - P.w[mi]) * o.f; o.vao = P.vao[mi]; o.sl = P.sl[mi]; o.b = P.b[mi] + (P.b[mi + 1] - P.b[mi]) * o.f; o.k = P.k[mi] + (P.k[mi + 1] - P.k[mi]) * o.f;
  o.cy = P.vao[mi + 1] !== P.vao[mi] ? P.y[mi] + P.sl[mi] * PASSO * o.f : P.y[mi] + (P.y[mi + 1] - P.y[mi]) * o.f; o.y = o.cy - o.lat * o.b; o.rua = P.cruza && P.cruza[o.lat < 0 ? 0 : 1][mi] ? 0 : P.rua[mi] || 0; if (o.rua) o.y += .11 * cl((Math.abs(o.lat) - o.w / 2 + o.rua) * 4, 0, 1); return o;
}
export function ponto(s, lat = 0, alt = 0) {
  const [lo, hi] = limites(cl(s | 0, 0, P.t - 1)); s = cl(s, lo, hi - 1.001); const i = s | 0, f = s - i, a = P.a[i] + (P.a[i + 1] - P.a[i]) * f, L = v => v[i] + (v[i + 1] - v[i]) * f;
  return { x: L(P.x) + Math.cos(a) * lat, y: L(P.y) - lat * L(P.b) + alt, z: L(P.z) + Math.sin(a) * lat, a, i };
}
// velocidade máxima para fazer as curvas à frente, já contando a distância de freada
// PISO: quanto cada superfície segura, e quanto sobra dela com chuva
const SEGURA = { galeria: .86, metro: .94, garagem: 1, viaduto: 1, avenida: 1, rodovia: 1.03, asfalto: 1, rua: .97, mata: .9, beco: .9, laje: .92, trilho: .86, pedra: .8, escada: .8, terra: .66, areia: .55 }, CHUVA = { pedra: .62, trilho: .64, escada: .55, laje: .7, terra: .72, areia: 1.05 };
export const pisoEm = i => SEGURA[P.tipo[i]] ? P.tipo[i] : ZONAS[P.zona[i]]?.piso || 'rua';
export const MU = 15.8; // m/s² em asfalto seco: 0,93 da gravidade do jogo
export const segura = (i, molhado) => { const p = pisoEm(i); return (SEGURA[p] || .95) * (molhado ? 1 - (1 - (CHUVA[p] || .74)) * Math.min(1, molhado) - (molhado < .7 ? .05 * Math.min(1, molhado * 4) : 0) : 1); };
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
  for (const fim of [0, 1]) { const c = fim ? r.b1 - 1 : r.b0, s = fim ? -1 : 1; if (Math.abs(P.x[c] - px) > 80 || Math.abs(P.z[c] - pz) > 80) continue; let m = 1e9, k = c; for (let j = 0; j < 16; j++) { const i = c + s * j; if (i < r.b0 || i >= r.b1) break; if (P.and[i] && Math.abs(P.dy[i]) > 1.1) continue; const d = (P.x[i] - px) ** 2 + (P.z[i] - pz) ** 2; if (d < m) { m = d; k = i; } }
    if (m > 1e8) continue; const a = P.a[k], dx = px - P.x[k], dz = pz - P.z[k], f = (dx * Math.sin(a) - dz * Math.cos(a)) * (fim ? 1 : -1), l = dx * Math.cos(a) + dz * Math.sin(a), n = Math.abs(k - c), W = P.w[k] / 2 + canto(k, l, n); if (Math.abs(l) < W && (k === c ? f < 15 : 1)) return true; }
  return false;
}
// quanto a esquina abre além da calçada: bastante bem na dobra, nada dali a uns 30 metros
export const canto = (i, lat, n) => (P.mole?.[lat < 0 ? 0 : 1][i] ? 4 : .7) * cl(1 - n / 8, 0, 1);
