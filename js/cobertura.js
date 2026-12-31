// COBERTURA: o programa de rua que acompanha as corridas. Nome, bordões e apresentador são deste jogo.
// O tom é o do telejornal popular: opinião, conversa direta com quem assiste, repórter na rua e vídeo de morador.
// A bronca é com a corrida, com o trânsito e com quem devia cuidar da cidade, nunca com quem mora nela.
import { P, PASSO } from './pista.js';
import { bairroDe } from './bairros.js';
const um = l => l[Math.random() * l.length | 0], nome = c => c.nomeReal || c.nome;
export const PROGRAMA = 'CIDADE NO TALO', APRESENTADOR = 'Valdir Trovão', REPORTER = 'Kátia Brasa', AR = 'Falcão 7';
const DIZ = {
  larga: [p => `Começou de novo! É ${p}, meio do dia de quem trabalha, e o asfalto virou pista!`, p => `Para tudo que eu tenho imagem ao vivo de ${p}! Seis carros na largada!`],
  ponta: [n => `Trocou a ponta! ${n} agora puxa a fila. Bota na tela, bota na tela!`, n => `${n} meteu o carro onde não cabia e assumiu a frente!`],
  eu: ['Olha esse carro aí! Esse aí não freia, não, minha gente!', 'O motorista desse carro está com pressa de quê? Me diga!'],
  bate: [n => `Bateu! ${n} deixou meio carro na rua. Quem paga esse prejuízo?`, n => `Eu avisei! Eu avisei! Olha o estado do carro de ${n}!`],
  bateEu: ['Segura o coração! Foi pancada feia, e o carro continua andando!', 'Olha a lata no chão! E ele segue como se nada fosse!'],
  tiro: ['Tiro! Isso foi tiro! Sai da calçada, minha gente, entra em casa!', 'Agora passou do limite! Tem arma nessa corrida!'],
  arma: [n => `Morador mandou vídeo: ${n} parou e pegou alguma coisa. Isso não é marmita, não!`],
  ronda: ['A viatura entrou na corrida! Agora eu quero ver!', 'Chegou a polícia. Demorou, mas chegou!'],
  solta: ['Sumiu! A viatura ficou para trás e o carro sumiu no meio da rua!'],
  pega: [n => `Pararam ${n}! Mão no volante, meu amigo!`],
  rua: [(p, n) => `Passou agora na minha frente! ${n} em ${p}º lugar, e o morador aqui não acredita!`, (p, n) => `Eu estou na calçada e senti o vento! ${n}, ${p}º lugar, e ninguém para esse povo!`, (p, n) => `Valdir, olha isso! ${n} em ${p}º. A gente veio falar de buraco e virou corrida!`],
  solto: ['Esse carro de novo! Já passou aqui três vezes hoje, minha gente!', 'O motorista está passeando ou está perdido? Alguém dá um mapa para ele!', 'Trânsito livre no Centro? Isso sim é notícia!'],
  ar: [p => `Imagem do ${AR}, ao vivo! Olha a distância de um carro para o outro!`, p => `Fecha a imagem, ${AR}! Esse aí é o ${p}º colocado, no meio do trânsito!`, p => `Do alto dá para ver tudo: um ônibus, um buraco e um carro voando baixo!`],
  chuva: ['E agora chove! Rua alagada, bueiro entupido, e a corrida não para!', 'Todo ano a mesma água, na mesma rua. Cadê a obra?'],
  voo: ['Voou! O carro voou! Quem foi que fez essa rampa?'],
  fino: ['Passou raspando no ônibus! Tem gente voltando do serviço ali dentro!'],
  meio: [(p, z) => `${REPORTER} está em ${z}: o morador fechou o portão e foi para a janela filmar.`, (p, z) => `Do alto, o ${AR} acompanha tudo em ${z}. É carro para todo lado!`, (p, z) => `Vídeo de morador de ${z}, chegando agora. Obrigado, minha gente, continua mandando!`],
  fim: [n => `Acabou! ${n} cruzou na frente. E a pergunta é: quem limpa a rua agora?`],
};
export class Cobertura {
  constructor(C, mostra) { this.C = C; this.mostra = mostra; this.zera(); }
  zera() { this.t = 0; this.livre = 6; this.lider = null; this.pos = 0; this.viu = new Set(); this.meio = 22; this.ch = 0; this.larg = 0; this.fez = {}; this.nTroca = this.nBat = 0; }
  // peso maior passa na frente e pode encurtar a espera
  diz(k, ...a) { const l = DIZ[k]; if (!l) return; const urgente = k === 'tiro' || k === 'ronda' || k === 'pega' || k === 'fim'; if (!urgente && this.t < this.livre) return; if (this.fez[k] > this.t - (urgente ? 5 : 26)) return; this.fez[k] = this.t; let f = um(l); if (typeof f === 'function') f = f(...a); if (this.mostra(k === 'rua' || k === 'solto' || k === 'meio' && f.startsWith(REPORTER) ? REPORTER : k === 'ar' ? AR : k === 'meio' && f.includes(AR) ? AR : APRESENTADOR, f)) { this.livre = this.t + 13; return 1; } }
  passo(dt) {
    const C = this.C, E = C.eu; if (!E || C.modo === 'passeio' || C.modo === 'tempo' || C.modo === 'fuga' || C.estado !== 'corre' && C.estado !== 'fim') return; this.t += dt; const lugar = P.pista.nome.replace(/^(Do|Da|De) .*/, 'um percurso inteiro');
    if (!this.larg && this.t > 7) { this.larg = 1; this.lider = C.ord[0]; this.diz('larga', P.pista.nome); }
    const L = C.ord[0]; if (this.larg && L !== this.lider && this.t > 20 && !L.fim) { if (this.lt === L) { if ((this.lk += dt) > 1.6) { this.lider = L; this.nTroca++; this.diz('ponta', L === E ? 'O carro ' + (E.m.nome || '') : nome(L)); } } else { this.lt = L; this.lk = 0; } }
    for (const c of C.carros) { const f = c.solto3 || c.destruido > 0; if (f && !this.viu.has(c)) { this.viu.add(c); this.nBat++; if (c.p.distanceToSquared(E.p) < 40000) c === E ? this.diz('bateEu') : this.diz('bate', nome(c)); } else if (!f) this.viu.delete(c); }
    if (C.cen.chuva && !this.ch) { this.ch = 1; this.diz('chuva'); } if (E.pos === 1 && this.larg && Math.random() < dt * .03) this.diz('eu');
    if (!E.chao && !E.caiu && !E.solto3) this.ar = (this.ar || 0) + dt; else { if (this.ar > .9) this.diz('voo'); this.ar = 0; }
    if (this.t > this.meio && C.estado === 'corre') { this.meio = this.t + 34 + Math.random() * 16; const z = C.cen && P.zona[E.l.i]; this.diz('meio', '', this.onde?.(z) || 'plena rua'); }
    if (C.estado === 'fim' && !this.acabou) { this.acabou = 1; this.diz('fim', L === E ? 'Esse motorista' : nome(L)); } if (C.estado === 'corre') this.acabou = 0;
  }
}
// ---------- manchetes: o que a TV da garagem comenta, com a sua última corrida no topo ----------
const CH = 'bonde-manchetes', BASE = ['CARRO DE CORRIDA NO MEIO DO TRÂNSITO: ATÉ QUANDO?', 'VAN A 170 POR HORA ASSUSTA PONTO DE ÔNIBUS', 'MORADOR FILMA RACHA DA JANELA', 'ÓLEO NA PISTA PARA MEIA AVENIDA', 'BURACO COMPLETA TRÊS ANOS E GANHA BOLO', 'CHUVA DE VERÃO E BUEIRO ENTUPIDO, DE NOVO', 'QUEM É O BONDE QUE CORRE PELA CIDADE?'];
export const manchetes = () => { let l = []; try { l = JSON.parse(localStorage.getItem(CH)) || []; } catch { } return [...l, ...BASE]; };
export function publica(C, foto) {
  const E = C.eu, V = C.ord[0], o = C.ord[1], p = P.pista.nome.toUpperCase(), l = []; const d = o?.fim && V.fim ? o.fim - V.fim : 9; if (V === E) l.push(d < .5 ? `${E.m.nome.toUpperCase()} GANHA NA LINHA EM ${p}` : `${E.m.nome.toUpperCase()} DOMINA ${p} E SOME`); else l.push(`${nome(V).toUpperCase()} VENCE EM ${p}; ${E.m.nome.toUpperCase()} CHEGA EM ${E.pos}º`);
  if (C.nTiros) l.push(`TIROS EM ${p}: POLÍCIA PROCURA O ATIRADOR`); if (E.perdeu > 3) l.push(`${E.m.nome.toUpperCase()} DEIXA ${E.perdeu} PEÇAS PELO CAMINHO`); if (C.cen.chuva) l.push(`CORRIDA DEBAIXO D'ÁGUA EM ${p}`);
  guardaResumo(C);
  try { const a = JSON.parse(localStorage.getItem(CH)) || []; localStorage.setItem(CH, JSON.stringify([...l, ...a].slice(0, 6))); } catch { } return l[0];
}
export const resumo = () => { try { return JSON.parse(localStorage.getItem('bonde-resumo')); } catch { return null; } };
// chamado de novo ao voltar para a garagem, quando todo mundo já chegou
export function guardaResumo(C) {
  const E = C.eu, V = C.ord?.[0], o = C.ord?.[1]; if (!V || !E?.fim || C.carros.length < 2) return; const p = P.pista.nome.toUpperCase(), d = o?.fim && V.fim ? o.fim - V.fim : 9;
  // o resumo que a TV da garagem mostra: chegada, números e o comentário do apresentador
  const T0 = V.fim || 0, seg = v => (v < 60 ? v.toFixed(1).replace('.', ',') + ' s' : Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')), num = [['Trocas de ponta', C.nar?.nTroca || 0], ['Batidas feias', C.nar?.nBat || 0], ['Peças no asfalto', C.carros.reduce((a, c) => a + (c.perdeu || 0), 0)], ['Tiros', C.nTiros || 0], ['Maior voo', E.voo > .3 || C.voo > .3 ? (Math.max(E.voo || 0, C.voo || 0)).toFixed(1).replace('.', ',') + ' s' : 'nenhum']], fala = V === E ? (d < 1.5 ? 'Ganhou no grito! Mais um palmo e perdia!' : d > 7 ? 'Esse aí correu sozinho. Cadê os outros?' : 'Ganhou e nem olhou para o retrovisor!') : E.pos === C.carros.length ? 'Chegou por último, mas chegou. Tem gente que nem sai de casa!' : E.perdeu > 3 ? 'Deixou meio carro na rua e ainda cruzou a linha!' : `Ficou em ${E.pos}º. Semana que vem tem mais, infelizmente!`;
  try { localStorage.setItem('bonde-resumo', JSON.stringify({ p, l: C.ord.slice(0, 6).map((c, i) => [c === E ? E.m.nome : nome(c), c.fim ? i ? '+' + seg(c.fim - T0) : seg(c.fim) : 'na pista', c === E ? 1 : 0]), num, fala })); } catch { }
}
