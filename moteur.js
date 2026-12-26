/* Bonne Mine : dates, données gardées sur le téléphone, calculs, création des semaines, courses. */
'use strict';
const VERSION = '1.1';
const CLE = 'bonne-mine';
const URLP = new URLSearchParams(location.search);
const DEMO = URLP.has('demo');

/* ---------- Dates (texte AAAA-MM-JJ, à midi pour éviter l'heure d'été) ---------- */
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dt = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addJ = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const ecart = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const lundi = s => addJ(s, -((dt(s).getDay() + 6) % 7));
const auj = () => URLP.get('jour') || iso(new Date());
const jm = s => { const d = dt(s); return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; };
const fd = s => JOURS[dt(s).getDay()] + ' ' + jm(s);
const Maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const semTexte = l => { const f = addJ(l, 6); return dt(l).getMonth() === dt(f).getMonth() ? dt(l).getDate() + ' au ' + jm(f) : jm(l) + ' au ' + jm(f); };
const joursMois = s => { const d = dt(s); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };

/* ---------- Données ---------- */
const NEUF = () => ({ v: 1, pret: false, prenom: '', taille: 0, age: 0, objectif: 0, kcal: 1600, ajust: 0, budget: 450, nb: 2, grand: 1, partage: [1, 1, 1, 1, 1], debut: '2027-01-04',
  gouts: ['thon', 'yaourt', 'crudites', 'epingle'], jamais: ['banane'], ban: {}, aime: {}, libreJ: 5, libreEuro: 12, placardEuro: 5, pesees: [], recomp: {}, periodes: [], plan: {}, fait: {}, coche: {}, deja: {}, prix: {},
  tickets: [], quest: {}, idees: [], rituels: ['marche', 'ordre', 'dodo'], ritFait: {}, matin: ['', '', ''], matinFait: {}, victoires: [], seances: [], perso: [], ecarts: [], maj: VERSION });
let S = NEUF();
/* Passage à une nouvelle version : rien n'est perdu, seuls les menus à venir se refont. Rend vrai si c'est à faire. */
let aRefaire = false;
const reprendre = x => { const v = x.maj; S = Object.assign(NEUF(), x); if (!v) { if (!S.jamais.includes('banane')) S.jamais.push('banane'); aRefaire = true; } S.maj = VERSION; relierPerso(); for (const d in S.plan) S.plan[d] = S.plan[d].map((y, i) => y === 'L' || y === 'X' || y === 'R' || REC[y] ? y : { m: 'm3', c: 'c1', n: 'n3', s: 's1' }[TYPE[i]]); };
const charger = () => { if (DEMO) return; try { const t = localStorage.getItem(CLE); if (t) reprendre(JSON.parse(t)); } catch (e) { /* données illisibles : on repart à neuf sans rien effacer */ } relierPerso(); };
let cacheC = {};
const garder = () => { cacheC = {}; if (DEMO) return; try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* mémoire pleine */ } };
const relierPerso = () => { for (const p of S.perso) REC[p.id] = finir({ id: p.id, t: p.t, nom: p.nom, min: p.min || 20, tags: ['moi'], i: p.i, pas: p.pas || [''], b: false }); };

/* ---------- Corps, objectif, paliers ---------- */
const besoin = kg => { const b = (10 * kg + 6.25 * S.taille - 5 * S.age - 161) * 1.4 - 720; return Math.max(1400, Math.min(2200, Math.round(b / 50) * 50)); };
const kcalJour = () => Math.max(1400, S.kcal + S.ajust);
const poidsTries = () => [...S.pesees].sort((a, b) => a.d < b.d ? -1 : 1);
const depart = () => { const p = poidsTries(); return p.length ? p[0].kg : 0; };
const poids = () => { const p = poidsTries(); return p.length ? p[p.length - 1].kg : 0; };
const imc = kg => kg / (S.taille / 100) ** 2;
const paliers = () => {
  const d = depart(); if (!d || !S.objectif) return [];
  const l = [5, 10, 15, 20, 30].map(x => ({ c: x, kg: Math.round(d * (1 - x / 100)) })).filter(x => x.kg > S.objectif + 1);
  l.push({ c: 0, kg: S.objectif });
  const p = poidsTries();
  l.forEach(x => { const a = p.find(q => q.kg <= x.kg); x.le = a ? a.d : null; });
  return l;
};
const prochain = () => paliers().find(x => x.kg < poids());
/* Perte moyenne par semaine sur les 4 dernières semaines (null si trop peu de pesées) */
const rythme = () => { const p = poidsTries(); if (p.length < 2) return null; const f = p[p.length - 1]; const a = p.find(q => ecart(q.d, f.d) <= 28); const j = ecart(a.d, f.d); return j < 7 ? null : (a.kg - f.kg) / j * 7; };

/* ---------- Calendrier : périodes ---------- */
const periodes = d => S.periodes.filter(p => p.du <= d && d <= p.au);
const enPause = d => periodes(d).some(p => p.type === 'vacances');
const actif = d => d >= S.debut && !enPause(d);
const dehors = (d, s) => periodes(d).some(p => p.type === 'dehors' && (p.rep || [4]).includes(s));
/* Portions des autres personnes pour un repas : 1 = plus grande faim */
const autres = (d, s) => {
  const l = []; const ps = periodes(d);
  if (S.partage[s] && !ps.some(p => p.type === 'seule')) for (let i = 1; i < S.nb; i++) l.push(S.grand);
  if (s === 4 || s === 2) ps.filter(p => p.type === 'invites' && (p.rep || [4]).includes(s)).forEach(p => { for (let i = 0; i < (p.n || 2); i++) l.push(0); });
  return l;
};
const part = () => kcalJour() / 1600;
const coef = (a, d, s) => part() + autres(d, s).reduce((t, g) => t + (g ? (ING[a][7] ? 1.6 : 1.1) : 1), 0);

/* ---------- Plan ---------- */
const TYPE = ['m', 'c', 'n', 'c', 's'];
const MOM = ['Matin', '10 h', 'Midi', '16 h', 'Soir'];
/* Rend { r, e } : recette et état (reste, libre, dehors) */
const repas = (d, s) => {
  const j = S.plan[d]; if (!j) return null; const x = j[s];
  if (x === 'L') return { e: 'libre' }; if (x === 'X') return { e: 'dehors' };
  if (x === 'R') { const h = S.plan[addJ(d, -1)]; return h && REC[h[4]] ? { r: REC[h[4]], e: 'reste' } : { e: 'libre' }; }
  return REC[x] ? { r: REC[x] } : null;
};
const nomRepas = m => !m ? '' : m.r ? m.r.nom : m.e === 'libre' ? 'Repas libre' : 'Repas dehors';
const fibresJour = d => { let g = 0, f = 0; for (let s = 0; s < 5; s++) { const m = repas(d, s); if (m && m.r) { g += m.r.g; f += m.r.f; } } return [g * part(), f * part()]; };
const totalJour = d => { let k = 0, p = 0; for (let s = 0; s < 5; s++) { const m = repas(d, s); if (m && m.r) { k += m.r.k; p += m.r.p; } } return [k * part(), p * part()]; };
const joursPlan = () => Object.keys(S.plan).sort();

/* ---------- Prix et paquets ---------- */
const ratio = a => S.prix[a] || 1;
const memoP = new Map();
const paquets = (a, q) => {
  const cle = a + '|' + Math.round(q / 5); if (memoP.has(cle)) return memoP.get(cle);
  const P = ING[a][8]; const but = q * 0.93; let mieux = null;
  if (but <= 0) return { c: 0, g: 0, n: P.map(() => 0) };
  const p1 = P[0], p2 = P[1];
  for (let x = 0; x <= Math.ceil(but / p1[0]); x++) {
    const y = p2 ? Math.max(0, Math.ceil((but - x * p1[0]) / p2[0] - 1e-9)) : 0; const g = x * p1[0] + (p2 ? y * p2[0] : 0); if (g < but - 1e-6) continue;
    let c = x * p1[1] + (p2 ? y * p2[1] : 0), n = [x, y];
    if (P[2]) for (let z = 1; z <= 2; z++) { const y2 = Math.max(0, Math.ceil((but - x * p1[0] - z * P[2][0]) / p2[0] - 1e-9)); const c2 = x * p1[1] + y2 * p2[1] + z * P[2][1]; if (c2 < c) { c = c2; n = [x, y2, z]; } }
    if (!mieux || c < mieux.c - 1e-9) mieux = { c, g: n.reduce((t, k, i) => t + (P[i] ? k * P[i][0] : 0), 0), n };
  }
  memoP.set(cle, mieux); return mieux;
};
const auGramme = a => Math.min(...ING[a][8].map(p => p[1] / p[0])) * ratio(a);
/* Prix d'une part (au gramme utilisé), pour comparer 2 plats */
const prixPart = r => { let c = 0; for (const a in r.i) c += r.i[a] * auGramme(a); return c; };

/* Besoins de la semaine : aliment -> grammes et repas qui l'utilisent */
const besoins = (lun, plan) => {
  const b = {}; const P = plan || S.plan;
  for (let i = 0; i < 7; i++) {
    const d = addJ(lun, i), j = P[d]; if (!j) continue;
    for (let s = 0; s < 5; s++) {
      let id = j[s]; if (id === 'R') { const h = P[addJ(d, -1)]; id = h && h[4]; } const r = REC[id]; if (!r) continue;
      for (const a in r.i) { (b[a] ??= { g: 0, u: [] }).g += r.i[a] * coef(a, d, s); b[a].u.push([d, s, r.nom]); }
    }
  }
  return b;
};
/* Courses de la semaine, avec ce qui reste des semaines d'avant */
const courses = lun => {
  if (cacheC[lun]) return cacheC[lun];
  let l0 = lundi(S.debut); if (lun < l0) return cacheC[lun] = { lignes: [], total: 0, stock: {} };
  const avant = lun > l0 ? courses(addJ(lun, -7)).stock : {}; const stock = {};
  for (const a in avant) if (avant[a].fin >= lun) stock[a] = { ...avant[a] };
  const b = besoins(lun), lignes = []; let total = 0;
  for (const a in b) {
    const q = b[a].g, st = stock[a] ? stock[a].g : 0, pris = Math.min(st, q); const deja = !!(S.deja[lun] || {})[a];
    let achat = null, prix = 0; const manque = q - pris;
    if (manque > q * 0.03 + 0.5 && !deja) { achat = paquets(a, manque); prix = achat.c * ratio(a); }
    const reste = Math.max(0, st + (achat ? achat.g : 0) - q);
    if (achat) stock[a] = { g: reste, fin: addJ(lun, ING[a][6]) }; else if (stock[a]) stock[a].g = reste;
    total += prix; lignes.push({ a, q, st: pris, achat, prix, deja, u: b[a].u });
  }
  return cacheC[lun] = { lignes, total, stock };
};
const enveloppe = lun => S.budget * 7 / joursMois(addJ(lun, 3));
/* Ce qu'on peut dépenser cette semaine pour que le mois entier tienne dans le budget : si une semaine a coûté plus (le placard du début), les suivantes se serrent un peu */
const cibleSem = lun => {
  const m = addJ(lun, 3).slice(0, 7), e = enveloppe(lun), l0 = lundi(S.debut); let avant = 0, faites = 0, reste = 0;
  for (let l = addJ(lun, -35); l <= addJ(lun, 35); l = addJ(l, 7)) { if (l < l0 || addJ(l, 3).slice(0, 7) !== m) continue; if (l >= lun) reste++; else if (joursActifs(l)) { faites++; avant += totalSem(l); } }
  return Math.max(e * .72, Math.min(e * 1.08, (e * (faites + reste) - avant) / Math.max(1, reste)));
};
const reserve = () => S.libreEuro + S.placardEuro;
const joursActifs = lun => { let n = 0; for (let i = 0; i < 7; i++) if (S.plan[addJ(lun, i)]) n++; return n; };
const totalSem = lun => joursActifs(lun) ? courses(lun).total + reserve() * joursActifs(lun) / 7 : 0;
/* Prévu pour un mois : chaque semaine compte au prorata de ses jours dans le mois */
const prevuMois = m => { let t = 0; let l = lundi(m + '-01'); while (l.slice(0, 7) <= m) { let n = 0; for (let i = 0; i < 7; i++) if (addJ(l, i).slice(0, 7) === m) n++; t += totalSem(l) * n / 7; l = addJ(l, 7); } return t; };
const ticketsMois = m => S.tickets.filter(t => t.d.slice(0, 7) === m).reduce((x, t) => x + t.e, 0);

/* ---------- Choix possibles ---------- */
const interdits = lun => { const q = S.quest[lun] || {}; const l = [...S.jamais, ...(q.non || [])]; const a = new Set(); l.forEach(c => { const r = REFUS.find(x => x[0] === c); if (r) r[2].split(' ').forEach(y => a.add(y)); }); return a; };
const possible = (r, non) => !S.ban[r.id] && !Object.keys(r.i).some(a => non.has(a));
const liste = (t, lun) => { const non = interdits(lun); return Object.values(REC).filter(r => r.t === t && possible(r, non)); };
const semainesDepuis = (lun) => { const u = {}; [-3, -2, -1, 1].forEach(k => { for (let i = 0; i < 7; i++) { const j = S.plan[addJ(lun, k * 7 + i)]; if (j) j.forEach(x => { if (REC[x]) u[x] = Math.min(u[x] || 9, Math.abs(k)); }); } }); return u; };

/* ---------- Création d'une semaine ---------- */
const alea = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PM = [0, 1, 0, 2, 1, 3, 2], PC = [0, 1, 2, 0, 1, 2, 0], RESTE = [0, 1, 0, 1, 1, 0, 0];
const sansAccent = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe');
/* Une envie écrite en toutes lettres : le plat qui lui ressemble le plus, sinon null */
const VIDES = ['avec', 'sans', 'dans', 'pour', 'envie', 'plat', 'petit', 'petite', 'maison', 'sauce', 'veux', 'aime', 'manger', 'bien', 'comme', 'style', 'facon'];
const chercher = t => {
  const m = sansAccent(t).split(/[^a-z]+/).filter(x => x.length > 3 && !VIDES.includes(x)).map(x => x.replace(/s$/, '')); if (!m.length) return null;
  let b = null; for (const r of Object.values(REC)) { const n = sansAccent(r.nom), i = sansAccent(Object.keys(r.i).map(a => ING[a][0]).join(' ')); const s = m.reduce((x, w) => x + (n.includes(w) ? 3 : i.includes(w) ? 1 : 0), 0) / m.length + (r.t === 's' ? .1 : 0); if (s >= 1.5 && (!b || s > b.s)) b = { s, r }; }
  return b && b.r;
};
const generer = (lun, graine) => {
  const q = S.quest[lun] || {}; const rnd = alea(graine || Math.floor(Math.random() * 1e9)); const non = interdits(lun);
  const J = [...Array(7)].map((_, i) => addJ(lun, i)); const ok = J.map(actif); if (!ok.some(Boolean)) { J.forEach(d => delete S.plan[d]); garder(); return; }
  const soirOk = J.map((d, i) => ok[i] && !dehors(d, 4)); let lib = (S.libres || {})[lun] ?? S.libreJ;
  if (!soirOk[lib]) lib = -1; if (J.some((d, i) => ok[i] && dehors(d, 4))) lib = -1; /* un repas dehors remplace le repas libre */
  const L = { m: liste('m', lun), c: liste('c', lun), n: liste('n', lun), s: liste('s', lun) };
  const rap = (l, min) => { const f = l.filter(r => r.min <= min); return f.length >= 6 ? f : l; };
  const max = q.temps === 'vite' ? 22 : q.temps === 'long' ? 60 : 35;
  const soirs = i => i < 5 ? rap(L.s, max) : L.s, midis = i => i < 5 ? rap(L.n, Math.min(max, 20)) : L.n;
  const dix = L.c.filter(r => r.tags.includes('bureau')).length >= 3 ? L.c.filter(r => r.tags.includes('bureau')) : L.c;
  const tire = l => l[Math.floor(rnd() * l.length)]; if (!L.m.length || !L.c.length || !L.n.length || !L.s.length) return;
  const vu = semainesDepuis(lun); const envies = q.envies || []; const force = q.precis ? chercher(q.precis) : null;
  const avant = lun > lundi(S.debut) ? courses(addJ(lun, -7)).stock : {};
  const cible = (cibleSem(lun) * 0.94 - reserve()) * ok.filter(Boolean).length / 7; const but = kcalJour(), f = part();
  let serre = 3.5, dernier = 0; const co = {}; const coefs = (a, i, s) => co[a + i + s] ??= coef(a, J[i], s);
  /* gènes : 4 matins, 3 dix heures, 3 goûters, 7 midis, 7 soirs */
  const tirage = k => k < 4 ? tire(L.m) : k < 7 ? tire(dix) : k < 10 ? tire(L.c) : k < 17 ? tire(midis(k - 10)) : tire(soirs(k - 17));
  const batir = g => J.map((d, i) => !ok[i] ? null : [g[PM[i]], g[4 + PC[i]], dehors(d, 2) ? 'X' : RESTE[i] && soirOk[i - 1] && lib !== i - 1 && ok[i - 1] && g[17 + i - 1].b ? 'R' : g[10 + i], g[7 + PC[i]], !soirOk[i] ? 'X' : lib === i ? 'L' : g[17 + i]]);
  const note = g => {
    const P = batir(g); const b = {}, n = {}; let s = 0, lait = 0; const sem = [];
    P.forEach((j, i) => {
      if (!j) return; let k = 0, p = 0, fib = 0, manque = 0; if (j[0].lait) lait++;
      j.forEach((r, m) => {
        if (r === 'R') r = P[i - 1][4]; else if (r.id && (m === 2 || m === 4)) sem.push(r);
        if (!r.id) { manque += m === 4 ? .31 : .28; return; } k += r.k * f; p += r.p * f; fib += r.f * f; n[r.id] = (n[r.id] || 0) + 1;
        for (const a in r.i) b[a] = (b[a] || 0) + r.i[a] * coefs(a, i, m);
      });
      const vise = but * (1 - manque), e = Math.abs(k - vise) / but; if (e > .035) s += (e - .035) * 170; const pv = 110 * (1 - manque); if (p < pv) s += (pv - p) * .7; const fv = 27 * (1 - manque); if (fib < fv) s += (fv - fib) * 2.2;
      if (i && P[i - 1] && j[4].id && P[i - 1][4].id && j[4].main === P[i - 1][4].main) s += 5; if (j[2].id && j[4].id && j[2].main === j[4].main) s += 3; if (j[1].id === j[3].id) s += 40;
    });
    if (lait > 2) s += (lait - 2) * 30; /* 2 matins sucrés au plus, les autres sont salés */
    let c = 0, vrai = 0;
    for (const a in b) {
      const garde = ING[a][6]; const st = avant[a] && avant[a].fin >= lun ? avant[a].g : 0; const g0 = Math.max(0, b[a] - st); if (g0 > b[a] * .03 + .5) vrai += paquets(a, g0).c * ratio(a);
      if (garde >= 90) c += b[a] * auGramme(a); else { const x = paquets(a, g0); c += x.c * ratio(a); if (garde >= 21) c -= .6 * (x.g - g0) * auGramme(a); }
    }
    dernier = vrai; s += c * .3 + vrai * .1 + Math.max(0, vrai - cible) * serre;
    const ids = sem.map(r => r.id); s += (ids.length - new Set(ids).size) * 40;
    const uniq = new Set(g.slice(0, 4).map(r => r.id)); s += (4 - uniq.size) * 30; const cs = new Set(g.slice(4, 10).map(r => r.id)); s += (6 - cs.size) * 22; for (const id in n) if (n[id] > 2) s += (n[id] - 2) * 9;
    const nb = t => sem.filter(r => r.tags.includes(t)).length;
    if (!non.has('thon') && nb('poisson') < 2) s += (2 - nb('poisson')) * 9; if (nb('vege') < 1) s += 7; if (nb('boeuf') > 2) s += (nb('boeuf') - 2) * 9; if (nb('poulet') > 5) s += (nb('poulet') - 5) * 5; if (nb('plaisir') < 1) s += 6;
    for (const id in n) { const r = REC[id], w = r.t === 's' || r.t === 'n' ? 1 : .35; if (vu[id]) s += [0, 24, 13, 6][vu[id]] * w; if (S.aime[id]) s -= 3 * w; }
    const tous = Object.keys(n).map(x => REC[x]);
    envies.forEach(t => { const x = tous.filter(r => r.tags.includes(t)).length; s -= (x ? 16 : 0) + Math.min(2, Math.max(0, x - 1)) * 3; });
    S.gouts.forEach(t => { s -= Math.min(4, tous.filter(r => r.tags.includes(t)).length) * 1.1; });
    if (force) s -= n[force.id] ? 60 : 0;
    return s;
  };
  let top = null, topS = 1e9; serre = 3.5;
  for (let essai = 0; essai < 3; essai++) {
    let g = [...Array(24)].map((_, k) => tirage(k)); if (force) { const k = { m: 0, c: 7, n: 12, s: 17 + [0, 2, 1, 3].find(i => soirOk[i] && lib !== i) }[force.t]; if (k >= 0) g[k] = force; }
    let cur = note(g); const N = 1500;
    for (let x = 0; x < N; x++) { const T = 9 * (1 - x / N) ** 2 + .05; const h = g.slice(); h[Math.floor(rnd() * 24)] = null; const k = h.indexOf(null); h[k] = tirage(k); const v = note(h); if (v < cur || rnd() < Math.exp((cur - v) / T)) { g = h; cur = v; } if (cur < topS) { topS = cur; top = g.slice(); } }
  }
  /* Une envie cochée a toujours sa place : si la recherche en a oublié une, on la pose là où elle dérange le moins */
  const la = (x, f) => batir(x).some(j => j && j.some(r => r.id && f(r))), GENES = { m: [0, 1, 2, 3], c: [4, 5, 6, 7, 8, 9], n: [10, 11, 12, 13, 14, 15, 16], s: [17, 18, 19, 20, 21, 22, 23] };
  const voulu = [...(force ? [r => r.id === force.id] : []), ...envies.map(t => r => r.tags.includes(t))];
  for (const f of voulu) {
    if (la(top, f)) continue; const tenus = voulu.filter(v => la(top, v)); let b = null;
    for (const t in GENES) for (const r of L[t].filter(f)) for (const k of GENES[t]) { const h = top.slice(); h[k] = r; if (!la(h, f)) continue; const v = note(h) + tenus.filter(x => !la(h, x)).length * 200; if (!b || v < b.v) b = { v, h }; }
    if (b) top = b.h;
  }
  /* Dernier passage : on garde ce qui est bon et on ne cherche plus qu'à rentrer dans le budget */
  serre = 9; const perdu = voulu.filter(f => la(top, f)); const note2 = h => { const P = perdu.length ? batir(h) : []; return note(h) + perdu.filter(f => !P.some(j => j && j.some(r => r.id && f(r)))).length * 200; };
  for (let tour = 0; tour < 3; tour++) {
    let cur = note2(top), g = top.slice(); topS = cur; const N2 = 3600, chaud = tour ? 7 : 3;
    for (let x = 0; x < N2; x++) { const T = chaud * (1 - x / N2) + .03; const h = g.slice(); const k = Math.floor(rnd() * 24); h[k] = tirage(k); if (rnd() < .3) { const q = Math.floor(rnd() * 24); h[q] = tirage(q); } const v = note2(h); if (v < cur || rnd() < Math.exp((cur - v) / T)) { g = h; cur = v; } if (cur < topS) { topS = cur; top = g.slice(); } }
    note(top); if (dernier <= cible * 1.02) break; serre = 14;
  }
  const a = auj(); batir(top).forEach((j, i) => { const d = J[i]; if (S.plan[d] && (d < a || (d === a && (S.fait[d] || []).some(Boolean)))) return; if (!j) delete S.plan[d]; else S.plan[d] = j.map(r => r.id || r); });
  /* Un jour déjà vécu a gardé son souper : le reste du lendemain doit lui correspondre */
  J.forEach(d => { const j = S.plan[d], h = S.plan[addJ(d, -1)]; if (j && d >= a && j[2] === 'R' && !(h && REC[h[4]] && REC[h[4]].b)) j[2] = remplir(d, 2); });
  garder();
};
/* Toujours au moins 4 semaines d'avance */
const manquantes = () => { const l = []; let x = lundi(S.debut > auj() ? S.debut : auj()); for (let i = 0; i < 4; i++) { if (joursActifsPrevus(x) && ![...Array(7)].some((_, k) => S.plan[addJ(x, k)])) l.push(x); x = addJ(x, 7); } return l; };
const joursActifsPrevus = lun => [...Array(7)].filter((_, i) => actif(addJ(lun, i))).length;

/* ---------- Changer un plat ---------- */
const autresPlats = (d, s, page) => {
  const lun = lundi(d), m = repas(d, s), ref = m && m.r; const k0 = ref ? ref.k : [350, 140, 450, 140, 490][s], c0 = ref ? prixPart(ref) : 1.6; const vu = semainesDepuis(lun);
  const pris = new Set(); for (let i = 0; i < 7; i++) (S.plan[addJ(lun, i)] || []).forEach(x => pris.add(x)); const q = S.quest[lun] || {}; const env = [...(q.envies || []), ...S.gouts];
  const l = liste(TYPE[s], lun).filter(r => (!ref || r.id !== ref.id) && (s === 0 || !pris.has(r.id)));
  const v = r => Math.abs(r.k - k0) / 14 + Math.max(0, prixPart(r) - c0) * 5 + (vu[r.id] ? [0, 5, 3, 1][vu[r.id]] : 0) - (S.aime[r.id] ? 3 : 0) - Math.min(3, env.filter(t => r.tags.includes(t)).length) + (ref && r.main === ref.main && s > 1 ? 2.5 : 0) + (pris.has(r.id) ? 3 : 0) + (s === 1 && !r.tags.includes('bureau') ? 2 : 0);
  l.sort((x, y) => v(x) - v(y)); const n = Math.max(1, Math.ceil(l.length / 3)); const p = (page || 0) % n; return l.slice(p * 3, p * 3 + 3);
};
const remplir = (d, s) => { const l = autresPlats(d, s, 0); return l.length ? l[0].id : liste(TYPE[s], lundi(d))[0]?.id; };
const poser = (d, s, id) => {
  S.plan[d][s] = id; const dem = addJ(d, 1);
  if (s === 4 && S.plan[dem] && S.plan[dem][2] === 'R' && !(REC[id] && REC[id].b)) S.plan[dem][2] = remplir(dem, 2);
  garder();
};
const rendreLibre = d => {
  const lun = lundi(d), i = ecart(lun, d); (S.libres ??= {})[lun] = i;
  for (let k = 0; k < 7; k++) { const e = addJ(lun, k); if (e !== d && S.plan[e] && S.plan[e][4] === 'L') S.plan[e][4] = remplir(e, 4); }
  poser(d, 4, 'L');
};
/* Après un changement de calendrier : on ne touche qu'aux repas concernés */
const ajuster = lun => {
  if (addJ(lun, 6) < S.debut) return; const J = [...Array(7)].map((_, i) => addJ(lun, i)); const aj = auj();
  const prevus = J.filter(d => actif(d)), la = J.filter(d => S.plan[d]); if (!la.length) return;
  if (prevus.some(d => !S.plan[d] && d >= aj)) { J.forEach(d => { if (d >= aj && !actif(d)) delete S.plan[d]; }); generer(lun); return; }
  J.forEach(d => { if (!S.plan[d] || d < aj) return; if (!actif(d)) { delete S.plan[d]; return; }
    [2, 4].forEach(s => { if (dehors(d, s)) S.plan[d][s] = 'X'; else if (S.plan[d][s] === 'X') S.plan[d][s] = remplir(d, s); }); });
  J.forEach(d => { const j = S.plan[d]; if (j && j[2] === 'R') { const h = S.plan[addJ(d, -1)]; if (!h || !REC[h[4]] || !REC[h[4]].b) j[2] = remplir(d, 2); } });
  garder();
};
const ajusterEntre = (du, au) => { let l = lundi(du); const fin = lundi(au); let n = 0; while (l <= fin && n++ < 60) { ajuster(l); l = addJ(l, 7); } };

/* ---------- Journal : ce qui a été mangé en dehors du plan ---------- */
/* Un écart : { id, d, s (0 à 4, ou 5 = entre 2 repas), m ('place', 'plus' ou 'saute'), t, k, r, q } */
const ecartsDu = d => S.ecarts.filter(e => e.d === d);
const remplace = (d, s) => S.ecarts.find(e => e.d === d && e.s === s && e.m !== 'plus');
const kcalPrevu = (d, s) => { const m = repas(d, s); return m && m.r ? m.r.k * part() : 0; };
/* Un repas libre ou un repas dehors qu'on raconte fait partie du plan */
const dansLePlan = e => { const m = e.m === 'place' && repas(e.d, e.s); return !!(m && !m.r); };
/* Bilan entre 2 dates : repas suivis, remplacés, sautés, pas notés ; calories en plus ou en moins du plan */
const bilanJournal = (du, au) => {
  const b = { prevus: 0, suivis: 0, place: 0, saute: 0, rien: 0, plus: 0, diff: 0, rate: [0, 0, 0, 0, 0], jours: new Set(), ec: S.ecarts.filter(e => e.d >= du && e.d <= au) }; const a = auj();
  joursPlan().filter(d => d >= du && d <= au && d <= a).forEach(d => { for (let s = 0; s < 5; s++) { const e = remplace(d, s), f = (S.fait[d] || [])[s]; if (d === a && !e && !f) continue; b.prevus++; if (e ? dansLePlan(e) : f) b.suivis++; else { b[e ? e.m : 'rien']++; b.rate[s]++; } if (e || f) b.jours.add(d); } });
  b.ec.forEach(e => { b.jours.add(e.d); if (dansLePlan(e)) return; if (e.m === 'plus') b.plus++; b.diff += (e.m === 'saute' ? 0 : e.k || 0) - (e.m === 'plus' ? 0 : kcalPrevu(e.d, e.s)); });
  return b;
};
/* Ce qui revient le plus souvent dans une liste, si cela revient vraiment (3 fois au moins, et au moins 1 fois sur 3) */
const revient = l => { const n = {}; l.filter(x => x !== undefined && x !== '').forEach(x => n[x] = (n[x] || 0) + 1); const t = Object.entries(n).sort((x, y) => y[1] - x[1])[0]; return t && t[1] >= 3 && t[1] * 3 >= l.length ? t : null; };