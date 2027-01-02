// REDE: sala com código. Quem cria a sala é o anfitrião; todos falam com ele, e ele repassa.
// Cada aparelho simula só o próprio carro (o anfitrião cuida também dos rivais do computador).
// A biblioteca PeerJS só é baixada quando alguém abre "Com amigos".
const LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js', PREF = 'bonde-rj-v13-', LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', MAX = 6;
const limpa = (t, n) => String(t ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, n);
let lib; const biblioteca = () => lib ||= new Promise((ok, ruim) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = LIB; s.onload = () => ok(); s.onerror = () => { lib = null; ruim(Error('lib')); }; document.head.append(s); });
const ERROS = { 'peer-unavailable': 'Não achei essa sala. Confira o código.', 'unavailable-id': 'Esse código já existe. Tente criar de novo.', network: 'Sem conexão com o servidor de salas. Tente de novo.', 'browser-incompatible': 'Este navegador não aceita jogo em rede.', lib: 'Não consegui baixar a parte de rede. Confira a internet.' };
export class Rede {
  constructor(ev, op = window.__peer) { this.ev = ev; this.op = op; this.jogs = []; this.cons = new Map(); this.id = 0; this.host = false; this.codigo = ''; this.prox = 1; this.vivo = false; this.equipe = 0; }
  async abrir(id) {
    await biblioteca(); return new Promise((ok, ruim) => { const p = this.peer = id ? new window.Peer(id, this.op) : new window.Peer(this.op); const t = setTimeout(() => ruim({ type: 'network' }), 12000);
      p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { clearTimeout(t); if (this.vivo && this.host) return; this.falha?.(e); ruim(e); }); p.on('disconnected', () => { if (this.vivo && !p.destroyed) p.reconnect(); }); });
  }
  async criar(eu) {
    this.codigo = Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETRAS[n % LETRAS.length]).join(''); const p = await this.abrir(PREF + this.codigo); this.host = this.vivo = true; this.id = 0; this.jogs = [{ id: 0, nome: limpa(eu.nome, 14) || 'Anfitrião', carro: eu.carro, est: eu.est | 0, time: 0 }];
    p.on('connection', c => { let id = -1; c.on('data', m => {
        if (!m || typeof m !== 'object') return; c.visto = Math.max(c.visto || 0, Date.now()); if (m.t === 'p') return; if (m.t === 'carga') { c.visto = Date.now() + 50000; return; }
        if (m.t === 'oi' && id < 0) { if (this.correndo && !this.mAb || this.jogs.length >= MAX) { c.send({ t: 'nao', p: this.correndo ? 'A corrida já começou. Espere ela acabar.' : 'A sala está cheia.' }); setTimeout(() => c.close(), 400); return; } id = this.prox++; this.cons.set(id, c); this.jogs.push({ id, nome: limpa(m.nome, 14) || 'Jogador ' + id, carro: m.carro | 0, est: m.est & 255, time: this.menor() }); c.send({ t: 'id', id }); this.sala(); /* sala rodando no Rio Aberto: quem chega entra direto no mapa */ if (this.mAb) { const j = this.jogs[this.jogs.length - 1]; c.visto = Date.now() + 50000; c.send({ ...this.mAb, l: this.jogs.map(j => ({ ...j })), t0: this.relogio?.() || 0 }); this.repassa({ t: 'entrou', j }, id); this.ev.msg({ t: 'entrou', j }); } return; }
        if (id < 0) return; if (m.t === 'carro') { const j = this.jogs.find(j => j.id === id); if (j) { j.carro = Math.max(0, Math.min(6, m.carro | 0)); j.est = m.est & 255; } this.sala(); return; }
        if (m.t === 'time') { this.virar(id); return; } if (m.t === 'pronto') { this.prontos?.add(id); this.confere(); return; }
        if (m.t === 'chama') { this.recebeChama(id, m); return; } if (m.t === 'topo') { this.cham?.ids.add(id); return; }
        if (!['c', 'br', 'fim', 'tr', 'tb'].includes(m.t)) return; m.id = id; if (m.t === 'br') { m.c = id; } else m.b = id; if (m.t === 'c') { if (!Array.isArray(m.e) || m.e.some(x => typeof x !== 'number' || !isFinite(x))) return; } this.repassa(m, id); this.ev.msg(m); });
      const fora = () => { if (id < 0 || !this.cons.has(id)) return; this.cons.delete(id); this.jogs = this.jogs.filter(j => j.id !== id); this.prontos?.delete(id); this.repassa({ t: 'saiu', id }); this.ev.msg({ t: 'saiu', id }); this.sala(); this.confere(); }; c.on('close', fora); c.on('error', fora); c.fora = fora; });
    this.pulsa(); this.sala(); return this.codigo;
  }
  async entrar(codigo, eu) {
    this.codigo = String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (this.codigo.length !== 5) throw { type: 'peer-unavailable' }; const p = await this.abrir();
    await new Promise((ok, ruim) => { const c = this.con = p.connect(PREF + this.codigo, { reliable: true, serialization: 'json' }), t = setTimeout(() => ruim({ type: 'bloqueio' }), 14000); this.falha = e => { clearTimeout(t); ruim(e); };
      c.on('open', () => c.send({ t: 'oi', nome: eu.nome, carro: eu.carro, est: eu.est | 0 })); c.on('data', m => { if (!m) return; this.visto = Math.max(this.visto || 0, Date.now()); if (m.t === 'p') return; if (m.t === 'carga') { this.visto = Date.now() + 50000; return; } if (m.t === 'id') { clearTimeout(t); this.id = m.id; this.vivo = true; this.visto = Date.now(); this.pulsa(); ok(); return; } if (m.t === 'nao') { clearTimeout(t); ruim({ texto: String(m.p).slice(0, 80) }); return; } if (m.t === 'sala') { this.jogs = m.j; this.equipe = m.e | 0; this.ev.sala(this); return; } this.ev.msg(m); });
      c.on('close', () => { if (this.vivo) { this.vivo = false; this.ev.caiu(); } }); });
  }
  // pulso: quem some da rede sem avisar é retirado depois de alguns segundos
  pulsa() { clearInterval(this.bat); this.bat = setInterval(() => { this.manda({ t: 'p' }); const t = Date.now(); if (this.host) { for (const c of [...this.cons.values()]) if (t - c.visto > 9000) { c.fora(); c.close(); } } else if (this.vivo && t - this.visto > 12000) { this.vivo = false; this.ev.caiu(); this.fechar(); } }, 2000); }
  static erro(e) { return e?.texto || ERROS[e?.type] || ERROS[e?.message] || (e?.type === 'bloqueio' ? 'Achei a sala, mas a rede bloqueou a conexão. Tente no mesmo Wi-Fi.' : 'Não deu para conectar. Tente de novo.'); }
  // equipe: 0 cada um por si, 1 dois times, 2 eliminação, 3 melhor tempo
  menor() { const n = [0, 0]; for (const j of this.jogs) n[j.time | 0]++; return n[1] < n[0] ? 1 : 0; }
  virar(id) { const j = this.jogs.find(j => j.id === id); if (j && !this.correndo) { j.time = j.time ? 0 : 1; this.sala(); } }
  trocar() { if (this.host) this.virar(0); else this.manda({ t: 'time' }); }
  modo(v) { if (this.host) { this.equipe = Math.max(0, Math.min(3, v | 0)); this.sala(); } }
  sala() { this.repassa({ t: 'sala', j: this.jogs, e: this.equipe }); this.ev.sala(this); }
  repassa(m, menos = -1) { for (const [id, c] of this.cons) if (id !== menos && c.open) { if ((m.t === 'c' || m.t === 'tr') && c.dataChannel?.bufferedAmount > 60000) continue; c.send(m); } }
  manda(m) { if (!this.vivo) return; /* cada mensagem de carro leva a pista: quem está em outra ignora */ if (this.pn !== undefined && (m.t === 'c' || m.t === 'br' || m.t === 'fim' || m.t === 'tr' || m.t === 'tb')) m.s = this.pn; if (this.host) { m.id ??= 0; this.repassa(m); } else if (this.con?.open) this.con.send(m); }
  // o anfitrião manda todos abrirem a pista e só dá a largada quando todo mundo carregou
  largar(pista, nivel, ceu = {}, so = null, aberto = 0) { if (!this.host) return; this.nivel = nivel; const l = this.jogs.filter(j => !so || so.includes(j.id)).map(j => ({ ...j })), n = [0, 0]; for (const j of l) n[j.time | 0]++; if (this.equipe !== 3 && !aberto) for (let k = 0; l.length < MAX; k++) { const t = n[1] < n[0] ? 1 : 0; n[t]++; l.push({ id: 100 + k, ia: k, time: t }); } this.correndo = true; this.prontos = new Set(); this.dada = false; this.quem = so; const m = { t: 'larga', pista, nivel, hora: ceu.hora | 0, tempo: ceu.tempo | 0, equipe: this.equipe === 1 && !aberto ? 1 : 0, modo: aberto ? 'passeio' : ['corrida', 'corrida', 'elimina', 'tempo'][this.equipe], semente: Math.random() * 1e9 | 0, l }; /* relógio da cidade: todo mundo conta a partir do mesmo instante, mesmo quem sai para correr e volta */ if (aberto) m.ep = Date.now(); if (so) { m.so = so; m.ab = 1; } else this.mAb = aberto ? m : null; this.repassa(m); this.ev.msg(m); clearTimeout(this.tp); this.tp = setTimeout(() => this.confere(true), aberto ? 1000 : 15000); }
  pronto() { if (this.host) { this.prontos.add(0); this.confere(); } else this.manda({ t: 'pronto' }); }
  confere(ja) { if (!this.host || !this.prontos || this.dada || !(ja || this.jogs.filter(j => !this.quem || this.quem.includes(j.id)).every(j => this.prontos.has(j.id)))) return; this.dada = true; clearTimeout(this.tp); this.repassa({ t: 'vai' }); this.ev.msg({ t: 'vai' }); }
  // no Rio Aberto qualquer um chama corrida: o anfitrião junta quem topou por 9 segundos e larga só esses
  chamar(k, md) { const m = { t: 'chama', k: k | 0, md: md | 0 }; if (this.host) this.recebeChama(0, m); else this.manda(m); }
  topar() { if (this.host) this.cham?.ids.add(0); else this.manda({ t: 'topo' }); }
  recebeChama(id, m) { if (!this.host || !this.mAb || this.cham) return; const c = this.cham = { k: m.k | 0, ids: new Set([id]) }, mm = { t: 'chama', k: c.k, md: m.md | 0, de: id, nome: this.jogs.find(j => j.id === id)?.nome || '' }; this.repassa(mm); this.ev.msg(mm); clearTimeout(this.tc); this.tc = setTimeout(() => { this.cham = null; if (!this.vivo || !this.mAb) return; const so = this.jogs.filter(j => c.ids.has(j.id)).map(j => j.id); if (so.length) this.largar(c.k, this.nivel ?? 1, {}, so); }, 9000); }
  // abrir uma pista grande trava o aparelho por vários segundos: avisa antes, para ninguém achar que a conexão caiu
  carga() { const t = Date.now() + 50000; if (this.host) { for (const c of this.cons.values()) c.visto = t; this.repassa({ t: 'carga' }); } else { this.visto = t; if (this.con?.open) this.con.send({ t: 'carga' }); } }
  fechar() { this.vivo = false; clearTimeout(this.tc); clearInterval(this.bat); clearTimeout(this.tp); try { this.peer?.destroy(); } catch { } this.cons.clear(); this.jogs = []; }
}
