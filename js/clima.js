// CLIMA: que horas são e se chove. h vai de -1 (meio-dia) a 0 (fim de tarde) e 1 (noite fechada).
export const HORAS = [{ nome: 'do percurso' }, { nome: 'manhã', h: [-.12, -.62], az: 78 }, { nome: 'meio-dia', h: [-1, -.95], az: 318 }, { nome: 'fim de tarde', h: [-.06, .8], az: 264 }, { nome: 'noite', h: [.97, 1], az: 264 }];
export const TEMPOS = ['pode chover', 'seco', 'chuva'];
export const clima = { hora: 0, tempo: 0 };
export const horasDe = pista => HORAS[clima.hora]?.h || pista.hora, azDe = pista => HORAS[clima.hora]?.az || pista?.az || 264;
