// TURNO: cada bairro muda com a hora. Aqui fica o que abre, quem está na rua, quanto trânsito passa e a cor da luz.
import { P } from './pista.js';
import { clima, horasDe } from './clima.js';
import { bairroDe } from './bairros.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
// 0 manhã, 1 tarde, 2 noite
export const TURNOS = ['manha', 'tarde', 'noite'];
export function turnoEm(i) { const [a, b] = horasDe(P.pista), h = a + (b - a) * cl(i / P.fim, 0, 1); return h > .42 ? 2 : clima.hora === 1 || !clima.hora && b < a && a < .2 ? 0 : 1; }
// gente e transito: [manhã, tarde, noite]; luz: cor da lâmpada do poste; janela: quanto dos prédios fica aceso à noite
const T = {
  centro: { gente: [.95, 1, .32], transito: [1, 1, .5], luz: '#ffe9c8', janela: .5, cena: [['cafe', 'jornal', 'gari', 'camelo', 'cafe'], ['camelo', 'camelo', 'jornal', 'flores'], ['brasa', 'gari', 'brasa']] },
  boemia: { gente: [.35, .6, 1], transito: [.6, .8, 1], luz: '#ffc37a', janela: .9, cena: [['gari', 'cafe', 'entrega'], ['domino', 'camelo', 'flores'], ['bar', 'bar', 'samba', 'brasa']] },
  orla: { gente: [.9, 1, .6], transito: [.8, 1, .9], luz: '#fff0da', janela: 1, cena: [['alonga', 'coco', 'cafe', 'alonga'], ['coco', 'camelo', 'coco'], ['bar', 'coco', 'samba', 'bar']] },
  barra: { gente: [.8, .9, .45], transito: [1, 1, .7], luz: '#eef3ff', janela: 1, cena: [['alonga', 'cafe', 'entrega'], ['coco', 'flores', 'coco'], ['bar', 'brasa']] },
  ladeira: { gente: [.7, .9, .8], transito: [.6, .8, .6], luz: '#ffbd70', janela: .9, cena: [['cafe', 'entrega', 'gari'], ['domino', 'flores', 'domino'], ['bar', 'samba', 'bar']] },
  morro: { gente: [.85, 1, .95], transito: [.8, 1, .8], luz: '#ffb668', janela: 1.1, cena: [['cafe', 'entrega', 'feira', 'gari'], ['domino', 'feira', 'camelo'], ['brasa', 'bar', 'samba']] },
  subur: { gente: [.9, 1, .6], transito: [1, 1, .65], luz: '#ffbd70', janela: 1, cena: [['cafe', 'feira', 'gari', 'entrega'], ['domino', 'feira', 'camelo'], ['brasa', 'bar', 'brasa']] },
  porto: { gente: [1, .8, .25], transito: [1, 1, .55], luz: '#ffcf96', janela: .5, cena: [['peixe', 'cafe', 'peixe'], ['peixe', 'camelo'], ['brasa', 'gari']] },
  tijuca: { gente: [.95, 1, .65], transito: [1, 1, .75], luz: '#ffe2b4', janela: 1, cena: [['cafe', 'flores', 'jornal', 'alonga'], ['camelo', 'flores', 'domino'], ['bar', 'brasa', 'bar']] },
  estadio: { gente: [.7, 1, .9], transito: [.9, 1, .9], luz: '#eef3ff', janela: 1, cena: [['gari', 'cafe'], ['camelo', 'brasa'], ['brasa', 'bar']] },
  via: { gente: [1, 1, .5], transito: [1, .95, .75], luz: '#ffd9a0', janela: .9 }, costa: { gente: [1, 1, .5], transito: [.8, 1, .7], luz: '#ffd9a0', janela: 1 }, mata: { gente: [1, .9, .2], transito: [.7, 1, .5], luz: '#ffd9a0', janela: 1 }, tunel: { gente: [1, 1, 1], transito: [1, 1, .8], luz: '#fff0d0', janela: 1 },
};
export const jeitoDe = z => T[bairroDe(z)] || T.subur;
export const transitoEm = i => { const k = cl(i | 0, 0, P.n - 1); return jeitoDe(P.zona[k]).transito[turnoEm(k)]; };
