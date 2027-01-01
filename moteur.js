/* Bonne Mine : dates, données gardées sur le téléphone, calculs, création des semaines, courses. */
'use strict';
const VERSION = '1.5';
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
/* Une semaine de menus commence le lendemain des courses : la liste couvre exactement la semaine affichée. Les jours se comptent 0 = lundi … 6 = dimanche */
const jsem = s => (dt(s).getDay() + 6) % 7;
const rang = w => (w - S.jourC + 13) % 7;
const lundi = s => addJ(s, -rang(jsem(s)));
const auj = () => URLP.get('jour') || iso(new Date());
const jm = s => { const d = dt(s); return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; };
const fd = s => JOURS[dt(s).getDay()] + ' ' + jm(s);
const Maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const semTexte = x => { const f = addJ(x, 6), l = S.debut > x && S.debut <= f ? S.debut : x; return dt(l).getMonth() === dt(f).getMonth() ? dt(l).getDate() + ' au ' + jm(f) : jm(l) + ' au ' + jm(f); };
const joursMois = s => { const d = dt(s); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };

/* ---------- Données ---------- */
const NEUF = () => ({ v: 1, pret: false, prenom: '', taille: 0, age: 0, objectif: 0, kcal: 1600, ajust: 0, budget: 450, nb: 2, grand: 1, partage: [1, 1, 1, 1, 1], debut: '2027-01-04',
  gouts: ['thon', 'yaourt', 'crudites', 'epingle'], jamais: ['banane'], ban: {}, aime: {}, libreJ: 5, libreEuro: 12, placardEuro: 5, pesees: [], recomp: {}, periodes: [], plan: {}, fait: {}, coche: {}, deja: {}, prix: {},
  tickets: [], quest: {}, idees: [], rituels: ['marche', 'ordre', 'dodo'], ritFait: {}, matin: ['', '', ''], matinFait: {}, victoires: [], seances: [], perso: [], ecarts: [], leger: {}, jourC: 3, emporte: [0, 1], charge: [5, 6], regime: 1, tenu: {}, jalons: [], maj: VERSION });
let S = NEUF();
/* Passage à une nouvelle version : rien n'est perdu, seuls les menus à venir se refont. Rend vrai si c'est à faire. */
let aRefaire = false;
/* Les semaines ont changé de premier jour : les envies et « j'en ai déjà » passent dans la semaine qui contient l'ancienne date */
const recaler = () => { for (const k of ['quest', 'deja', 'coche']) { const n = {}; for (const l in S[k]) { const m = lundi(l); n[m] = { ...(n[m] || {}), ...S[k][l] }; } S[k] = n; } const c = lundi(auj()); for (const l in S.coche) if (l > c) delete S.coche[l]; S.libres = {}; };
const reprendre = x => { const v = x.maj, sem = x.jourC === undefined; if (!x.regime) aRefaire = true; /* 1.4 : fibres et anti-inflammatoire, les menus à venir se refont */ S = Object.assign(NEUF(), x); if (!v) { if (!S.jamais.includes('banane')) S.jamais.push('banane'); aRefaire = true; } if (sem) { recaler(); aRefaire = true; } S.maj = VERSION; S.ecarts.forEach(versListe); relierPerso(); for (const d in S.plan) S.plan[d] = S.plan[d].map((y, i) => y === 'L' || y === 'X' || y === 'R' || REC[y] ? y : { m: 'm4', c: 'c1', n: 'n3', s: 's1' }[TYPE[i]]); };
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

/* ---------- Calendrier : jours de régime cochés, objectifs datés ---------- */
const repasFaits = d => (S.fait[d] || []).filter(Boolean).length;
/* Un jour compte s'il est coché, ou si 4 repas au moins le sont ; décoché à la main, il ne compte plus */
const regimeFait = d => S.tenu[d] === undefined ? repasFaits(d) >= 4 : !!S.tenu[d];
const joursFaits = (du, au) => [...new Set([...Object.keys(S.tenu), ...Object.keys(S.fait)])].filter(d => d >= du && d <= au && regimeFait(d)).length;
/* Jours d'affilée jusqu'à aujourd'hui ; aujourd'hui pas encore coché ne casse rien */
const serie = () => { let d = auj(), n = 0; if (!regimeFait(d)) d = addJ(d, -1); while (n < 999 && regimeFait(d)) { n++; d = addJ(d, -1); } return n; };
const objTries = () => [...S.jalons].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
/* Les kilos d'un objectif se comptent depuis la 1re pesée, comme « Déjà perdu » dans Suivi */
const r1 = x => Math.round(x * 10) / 10, poidsAu = d => { const p = poidsTries().filter(x => x.d <= d).pop(); return p ? p.kg : 0; };
const poidsMin = () => Math.ceil(20 * (S.taille / 100) ** 2);
const etatObj = o => { const j = ecart(auj(), o.d); if (!o.kg) return { j }; const c = r1(depart() - o.kg), q = poidsTries().find(x => x.kg <= c); return { j, c, le: q ? q.d : null, r: Math.max(0, r1(poids() - c)), part: (depart() - poids()) / o.kg }; };
/* Le rythme que demande un objectif ; doux et vif = ce que donnent 0,5 et 1 kg par semaine d'ici là */
const rythmeObj = (kg, d) => { const c = r1(depart() - kg), r = r1(poids() - c), j = d ? ecart(auj(), d) : 0, deja = Math.max(0, depart() - poids()), w = j / 7; return { c, r, j, s: j > 0 && r > 0 ? r / w : 0, doux: Math.max(1, Math.round(deja + w * .5)), vif: Math.max(1, Math.round(deja + w)) }; };

/* ---------- Calendrier : périodes ---------- */
const periodes = d => S.periodes.filter(p => p.du <= d && d <= p.au);
const enPause = d => periodes(d).some(p => p.type === 'vacances');
const actif = d => d >= S.debut && !enPause(d);
const dehors = (d, s) => periodes(d).some(p => p.type === 'dehors' && (p.rep || [4]).includes(s));
/* Le rythme de la semaine : soirs où le souper s'emporte, jours où on bouge beaucoup, jour des courses */
const emporter = d => S.emporte.includes(jsem(d)) && !PAUSES.some(p => p[0] <= d && d <= p[1]);
const charge = d => S.charge.includes(jsem(d));
const boite = r => !!r && r.tags.includes('boite');
const dateCourses = l => addJ(l, -1);
/* Le jour où un repas se cuisine : une boîte se prépare le dernier soir passé à la maison, un reste avec le souper d'avant, un midi ou un matin la veille.
   Le poulet « déjà cuit » se cuit d'avance le soir des courses, 3 jours après, puis la veille du 7e jour : il ne dépasse jamais 3 jours au frigo */
const chezNous = d => { let x = d; while (emporter(x)) x = addJ(x, -1); return x; };
const cuisson = (d, s) => { const j = S.plan[d]; if (s === 2 && j && j[2] === 'R') return cuisson(addJ(d, -1), 4); if (j && REC[j[s]] && REC[j[s]].cuit) { const l = lundi(d), i = ecart(l, d); return chezNous(addJ(l, i < 3 ? -1 : i < 6 ? 2 : 5)); } return chezNous(s === 4 ? d : addJ(d, -1)); };
/* Viande crue à cuire 3 jours ou plus après les courses : [aliment, grammes, jour de cuisson] */
const viandes = l => {
  const v = {}, c = dateCourses(l) < addJ(S.debut, -2) && S.debut > l ? addJ(S.debut, -2) : dateCourses(l);
  for (let i = 0; i < 7; i++) { const d = addJ(l, i); if (!S.plan[d]) continue; for (let s = 0; s < 5; s++) { const m = repas(d, s); if (!m || !m.r) continue; const k = cuisson(d, s); if (ecart(c, k) < 3) continue; for (const a in m.r.i) if (ING[a][1] === 'V' && ING[a][6] === 28) { const x = v[a + k] ??= [a, 0, k]; x[1] += m.r.i[a] * coef(a, d, s); } } }
  return Object.values(v).sort((x, y) => x[2] < y[2] ? -1 : 1);
};
/* Ce qui se prépare le soir du jour d : le midi du lendemain s'il n'est pas déjà cuisiné, et les boîtes des soirs où on ne rentre pas */
const aPreparer = d => {
  const o = { l: [], froid: [], cuit: 0 }, x = addJ(d, 1), m = repas(x, 2); if (!S.plan[x]) return o;
  for (let k = 1; k <= 4; k++) { const y = addJ(d, k); if (S.plan[y]) for (let s = 0; s < 5; s++) { const r = REC[S.plan[y][s]]; if (r && r.cuit && cuisson(y, s) === d) o.cuit += r.i.poulet * coef('poulet', y, s); } }
  if (m && m.r && m.e !== 'reste') o.l.push([x, 2]); if (!emporter(d)) for (let y = x; emporter(y) && S.plan[y]; y = addJ(y, 1)) { const r = repas(y, 4); if (r && r.r) o.l.push([y, 4]); }
  o.froid = [lundi(d), lundi(x)].filter((l, i, t) => t.indexOf(l) === i).flatMap(viandes).filter(y => y[2] === x); return o;
};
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
/* ---------- Le régime : riche en fibres et anti-inflammatoire ---------- */
/* 25 g de fibres par jour au moins (EFSA). Un repas libre ou dehors n'est pas connu : les autres repas apportent alors 20 g à eux seuls (12 g si 2 repas manquent) */
const FIBRES = 25, socle = n => n === 0 ? FIBRES : n === 1 ? 20 : 12;
/* Fibres du jour et repas inconnus, sans le repas s si on le donne */
const fibresHors = (d, s) => { let f = 0, n = 0; for (let k = 0; k < 5; k++) { if (k === s) continue; const m = repas(d, k); if (m && m.r) f += m.r.f * part(); else n++; } return { f, n }; };
const plancher = d => socle(fibresHors(d).n);
/* La semaine en chiffres : fibres par jour en moyenne et au plus bas (jours complets), repas avec poisson gras, légumineuses, viande rouge, charcuterie */
const bilanRegime = lun => {
  const J = [...Array(7)].map((_, i) => addJ(lun, i)).filter(d => S.plan[d]), F = J.filter(d => !fibresHors(d).n).map(d => fibresJour(d)[1]), o = { n: J.length, moy: F.length ? F.reduce((t, x) => t + x, 0) / F.length : 0, min: F.length ? Math.min(...F) : 0 };
  for (const t of ['gras', 'legumi', 'boeuf', 'rare', 'noix']) o[t] = J.reduce((x, d) => x + [0, 1, 2, 3, 4].filter(s => { const m = repas(d, s); return m && m.r && m.r.tags.includes(t); }).length, 0);
  return o;
};
/* Un jour sous son plancher après un plat choisi à la main : ce qui le complète */
const aideFibres = d => { if (!S.plan[d]) return null; const but = plancher(d), f = fibresJour(d)[1], m = but - f; return m <= .05 ? null : { f, but, t: m <= 3 ? '1 cuillère à soupe de graines de lin dans un yaourt' : m <= 4 ? '1 poire' : m <= 7 ? '1 poire et 1 cuillère à soupe de graines de lin' : 'une portion de lentilles ou de pois chiches' }; };

/* Un jour allégé après un écart. S.leger[d] = { k: calories à retirer, e: l'écart }. Seuls ses féculents baissent (35 % au plus, ou ½ tranche de pain) :
   protéines, légumes et courses ne bougent pas. Rend { k: vraiment retiré, x: { repas: { aliment: part gardée } } } */
const coupe = (d, but) => {
  const f = part(), vrac = [], pain = [], x = {}, fib = a => (GF[a] || [0, 0])[1] / 100; let N = 0, reste = but, perte = 0, marge = Math.max(0, fibresHors(d).f - plancher(d)); /* les fibres du jour restent au-dessus du plancher */
  for (let s = 0; s < 5; s++) { const m = repas(d, s); if (!m || !m.r) continue; for (const a in m.r.i) { if (!ING[a][7]) continue; const g = m.r.i[a] * f, k = g * ING[a][2] / 100; if (!ING[a][4]) { N += k; perte += g * fib(a); vrac.push([s, a, k]); } else if (a === 'pain' && g >= 80) pain.push([s, a, g]); } }
  const r = N ? Math.min(.35, but / N, perte ? marge / perte : 1) : 0; marge -= perte * r; vrac.forEach(([s, a, k]) => { (x[s] ??= {})[a] = 1 - r; reste -= k * r; });
  pain.forEach(([s, a, g]) => { if (reste < 50 || marge < 21 * fib(a)) return; marge -= 21 * fib(a); (x[s] ??= {})[a] = 1 - 21 / g; reste -= 21 * ING[a][2] / 100; });
  return { k: but - reste, x };
};
const legerDe = d => { const l = S.leger[d]; return l && S.plan[d] ? coupe(d, l.k) : null; };
const garde = (d, s, a) => { const c = d && legerDe(d); return c && c.x[s] && c.x[s][a] !== undefined ? c.x[s][a] : 1; };
/* Ce qu'il y a dans son assiette à elle ce jour-là */
const assiette = (d, s) => {
  const m = repas(d, s); if (!m || !m.r) return null; const f = part(), c = legerDe(d), v = { k: m.r.k * f, p: m.r.p * f, g: m.r.g * f, f: m.r.f * f };
  if (c && c.x[s]) for (const a in c.x[s]) { const g = m.r.i[a] * f * (1 - c.x[s][a]) / 100; v.k -= ING[a][2] * g; v.p -= ING[a][3] * g; if (GF[a]) { v.g -= GF[a][0] * g; v.f -= GF[a][1] * g; } }
  return v;
};
const somme = (d, ...q) => { const t = q.map(() => 0); for (let s = 0; s < 5; s++) { const v = assiette(d, s); if (v) q.forEach((x, i) => t[i] += v[x]); } return t; };
const fibresJour = d => somme(d, 'g', 'f');
const totalJour = d => somme(d, 'k', 'p');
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
  for (let l = addJ(lun, -35); l <= addJ(lun, 35); l = addJ(l, 7)) { if (l < l0 || addJ(l, 3).slice(0, 7) !== m) continue; const p = l === l0 ? (7 - ecart(l0, S.debut)) / 7 : 1; if (l >= lun) reste += p; else if (joursActifs(l)) { faites += p; avant += totalSem(l); } }
  return Math.max(e * .72, Math.min(e * 1.08, (e * (faites + reste) - avant) / Math.max(.5, reste)));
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
/* Les plats à la charcuterie ne reviennent que si tout le reste est refusé */
const liste = (t, lun) => { const non = interdits(lun), l = Object.values(REC).filter(r => r.t === t && possible(r, non)), b = l.filter(r => !r.tags.includes('rare')); return b.length ? b : l; };
const semainesDepuis = (lun) => { const u = {}; [-3, -2, -1, 1].forEach(k => { for (let i = 0; i < 7; i++) { const j = S.plan[addJ(lun, k * 7 + i)]; if (j) j.forEach(x => { if (REC[x]) u[x] = Math.min(u[x] || 9, Math.abs(k)); }); } }); return u; };

/* ---------- Création d'une semaine ---------- */
const alea = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PM = [0, 1, 0, 2, 1, 3, 2], PC = [0, 1, 2, 0, 1, 2, 0];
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
  const soirOk = J.map((d, i) => ok[i] && !dehors(d, 4)); let lib = (S.libres || {})[lun] ?? rang(S.libreJ);
  if (!soirOk[lib]) lib = -1; if (J.some((d, i) => ok[i] && dehors(d, 4))) lib = -1; /* un repas dehors remplace le repas libre */
  const L = { m: liste('m', lun), c: liste('c', lun), n: liste('n', lun), s: liste('s', lun) };
  const rap = (l, min) => { const f = l.filter(r => r.min <= min); return f.length >= 6 ? f : l; };
  const max = q.temps === 'vite' ? 22 : q.temps === 'long' ? 60 : 35;
  /* Le rythme : boîte les soirs où on ne rentre pas (la 1re se cuisine en double, les suivantes en 10 minutes), souper court le jour des courses et les jours chargés, midi vite fait après une soirée prise */
  const W = J.map(jsem), emp = J.map(emporter), chg = J.map(charge), tard = J.map(d => emporter(addJ(d, -1))), au = (l, n, sinon) => l.length >= n ? l : sinon;
  const BO = au(L.s.filter(boite), 3, L.s), CU = au(L.s.filter(r => !boite(r)), 3, L.s), limS = J.map((d, i) => emp[i] ? 60 : chg[i] && emporter(addJ(d, 1)) ? 20 : chg[i] || W[i] === S.jourC ? Math.min(max, 25) : W[i] < 5 ? max : 60);
  const soirs = J.map((d, i) => emp[i] ? au(BO.filter(r => tard[i] ? r.min <= 12 : r.b && (r.min <= 20 || !charge(chezNous(d)))), 3, BO) : rap(CU, limS[i]));
  const midis = J.map((d, i) => !i || tard[i] || chg[i] ? au(L.n.filter(r => r.min <= 15 && r.tags.includes('bureau')), 4, rap(L.n, 15)) : W[i] < 5 ? rap(L.n, Math.min(max, 20)) : L.n);
  const reste = J.map((d, i) => i > 0 && ([1, 3, 4].includes(W[i]) || chg[i] || emp[i]));
  const dix = L.c.filter(r => r.tags.includes('bureau')).length >= 3 ? L.c.filter(r => r.tags.includes('bureau')) : L.c;
  const tire = l => l[Math.floor(rnd() * l.length)]; if (!L.m.length || !L.c.length || !L.n.length || !L.s.length) return;
  const vu = semainesDepuis(lun); const envies = q.envies || []; const force = q.precis ? chercher(q.precis) : null;
  const avant = lun > lundi(S.debut) ? courses(addJ(lun, -7)).stock : {};
  const cible = (cibleSem(lun) * 0.9 - reserve()) * ok.filter(Boolean).length / 7; const but = kcalJour(), f = part();
  let serre = 3.5, dernier = 0; const co = {}; const coefs = (a, i, s) => co[a + i + s] ??= coef(a, J[i], s);
  /* gènes : 4 matins, 3 dix heures, 3 goûters, 7 midis, 7 soirs */
  const choix = k => k < 4 ? L.m : k < 7 ? dix : k < 10 ? L.c : k < 17 ? midis[k - 10] : soirs[k - 17], tirage = k => tire(choix(k)), peut = t => [...L.m, ...L.n, ...L.s].some(r => r.tags.includes(t));
  const omega = peut('gras'), legumes = peut('legumi'), graines = L.c.some(r => r.tags.includes('noix'));
  const batir = g => J.map((d, i) => !ok[i] ? null : [g[PM[i]], g[4 + PC[i]], dehors(d, 2) ? 'X' : reste[i] && soirOk[i - 1] && lib !== i - 1 && ok[i - 1] && g[17 + i - 1].b ? 'R' : g[10 + i], g[7 + PC[i]], !soirOk[i] ? 'X' : lib === i ? 'L' : g[17 + i]]);
  const note = g => {
    const P = batir(g); const b = {}, n = {}; let s = 0, lait = 0, noix = 0, blanc = 0, actifs = 0, leg = 0; const sem = [];
    P.forEach((j, i) => {
      if (!j) return; let k = 0, p = 0, fib = 0, manque = 0, trous = 0, gr = 0; actifs++; if (j[0].lait) lait++;
      j.forEach((r, m) => {
        if (r === 'R') r = P[i - 1][4]; else { if (r.id && (m === 2 || m === 4)) sem.push(r); if (r.tient < i + 1) s += 11; /* la salade d'abord, les carottes et le chou en fin de semaine */ }
        if (!r.id) { manque += m === 4 ? .31 : .28; trous++; return; } if (r.tags.includes('noix')) gr = 1; if (r.tags.includes('blanc')) blanc++; if (r.tags.includes('legumi')) leg++; k += r.k * f; p += r.p * f; fib += r.f * f; n[r.id] = (n[r.id] || 0) + 1;
        for (const a in r.i) b[a] = (b[a] || 0) + r.i[a] * coefs(a, i, m);
      });
      const vise = but * (1 - manque), e = Math.abs(k - vise) / but; if (e > .035) s += (e - .035) * 170; const pv = 110 * (1 - manque); if (p < pv) s += (pv - p) * .7 + Math.max(0, pv - 10 - p) * .7; const fv = socle(trous); if (fib < fv + 2) s += (fv + 2 - fib) * 3; if (fib < fv) s += 30 + (fv - fib) * 22; if (fib > 33) s += (fib - 33) * 3; noix += gr; /* 25 g au moins, sans grand écart d'un jour à l'autre */
      if (i && P[i - 1] && j[4].id && P[i - 1][4].id && j[4].main === P[i - 1][4].main) s += j[4].id === P[i - 1][4].id ? 150 : 5; if (j[2].id && j[4].id && j[2].main === j[4].main) s += 3; if (j[1].id === j[3].id) s += 40;
    });
    if (lait > 2) s += (lait - 2) * 30; /* 2 matins sucrés au plus, les autres sont salés */
    let c = 0, vrai = 0;
    for (const a in b) {
      const garde = ING[a][6]; const st = avant[a] && avant[a].fin >= lun ? avant[a].g : 0; const g0 = Math.max(0, b[a] - st); if (g0 > b[a] * .03 + .5) vrai += paquets(a, g0).c * ratio(a);
      if (garde >= 90) c += b[a] * auGramme(a); else { const x = paquets(a, g0); c += x.c * ratio(a); if (garde >= 21) c -= .6 * (x.g - g0) * auGramme(a); }
    }
    dernier = vrai; s += c * .3 + vrai * .9 + Math.max(0, vrai - cible) * serre;
    const ids = sem.map(r => r.id); s += (ids.length - new Set(ids).size) * 110;
    const uniq = new Set(g.slice(0, 4).map(r => r.id)); s += (4 - uniq.size) * 30; const cs = new Set(g.slice(4, 10).map(r => r.id)); s += (6 - cs.size) * 50; for (const id in n) if (n[id] > 2) s += (n[id] - 2) * 9;
    const nb = t => sem.filter(r => r.tags.includes(t)).length;
    if (!non.has('thon') && nb('poisson') < 2) s += (2 - nb('poisson')) * 9; if (nb('vege') < 1) s += 7; if (nb('boeuf') > 1) s += (nb('boeuf') - 1) * 20; if (nb('poulet') > 5) s += (nb('poulet') - 5) * 5; if (nb('plaisir') < 1) s += 6;
    for (const id in n) { const r = REC[id], w = r.t === 's' || r.t === 'n' ? 1 : .35; if (vu[id]) s += [0, 20, 9, 3][vu[id]] * w; if (S.aime[id]) s -= 3 * w; }
    const tous = Object.keys(n).map(x => REC[x]);
    /* Anti-inflammatoire : poisson gras 2 fois, légumineuses 4 fois, amandes ou graines presque chaque jour, peu de féculents blancs */
    const pt = actifs / 7, fois = t => tous.filter(r => r.tags.includes(t)).length; if (omega) s += Math.max(0, Math.ceil(2 * pt) - fois('gras')) * 32 + Math.max(0, Math.round(pt) - nb('gras')) * 24 + Math.max(0, P.filter(j => j && j[0].id && j[0].tags.includes('gras')).length - 1) * 12; /* 1 vrai repas au moins, 1 matin au plus */ if (legumes) s += Math.max(0, Math.round(4 * pt) - fois('legumi')) * 9; if (graines) s += Math.max(0, 5 * pt - noix) * 4; s += Math.max(0, blanc - 6 * pt) * 3 + Math.max(0, leg - 6 * pt) * 5;
    envies.forEach(t => { const x = tous.filter(r => r.tags.includes(t)).length; s -= (x ? 16 : 0) + Math.min(2, Math.max(0, x - 1)) * 3; });
    S.gouts.forEach(t => { s -= Math.min(4, tous.filter(r => r.tags.includes(t)).length) * 1.1; });
    if (force) s -= n[force.id] ? 60 : 0;
    return s;
  };
  const lent = (r, i) => emp[i] && tard[i] && r.min > 12; /* le 2e soir de suite, rien de long à préparer */
  let top = null, topS = 1e9; serre = 3.5;
  const placeS = force && [0, 1, 2, 3, 4, 5, 6].filter(i => soirOk[i] && lib !== i && emp[i] === boite(force) && !lent(force, i)).sort((x, y) => (force.min > limS[x]) - (force.min > limS[y]))[0], placeN = [0, 1, 2, 3, 4, 5, 6].find(i => ok[i] && !reste[i]) ?? 0;
  for (let essai = 0; essai < 3; essai++) {
    let g = [...Array(24)].map((_, k) => tirage(k)); if (force) { const k = { m: PM[ok.indexOf(true)], c: 7 + PC[ok.indexOf(true)], n: 10 + placeN, s: 17 + placeS }[force.t]; if (k >= 0) g[k] = force; }
    let cur = note(g); const N = 1500;
    for (let x = 0; x < N; x++) { const T = 9 * (1 - x / N) ** 2 + .05; const h = g.slice(); h[Math.floor(rnd() * 24)] = null; const k = h.indexOf(null); h[k] = tirage(k); const v = note(h); if (v < cur || rnd() < Math.exp((cur - v) / T)) { g = h; cur = v; } if (cur < topS) { topS = cur; top = g.slice(); } }
  }
  /* Une envie cochée a toujours sa place : si la recherche en a oublié une, on la pose là où elle dérange le moins */
  const la = (x, f) => batir(x).some(j => j && j.some(r => r.id && f(r))), GENES = { m: [0, 1, 2, 3], c: [4, 5, 6, 7, 8, 9], n: [10, 11, 12, 13, 14, 15, 16], s: [17, 18, 19, 20, 21, 22, 23] };
  const voulu = [...(force ? [r => r.id === force.id] : []), ...envies.map(t => r => r.tags.includes(t))];
  for (const f of voulu) {
    if (la(top, f)) continue; const tenus = voulu.filter(v => la(top, v)); let b = null;
    for (const t in GENES) for (const r of L[t].filter(f)) for (const k of GENES[t]) { if (t === 's' && ((boite(r) !== emp[k - 17] && BO !== L.s && CU !== L.s) || lent(r, k - 17))) continue; const h = top.slice(); h[k] = r; if (!la(h, f)) continue; const v = note(h) + (t === 's' && r.min > limS[k - 17] ? 60 : t === 'n' && !midis[k - 10].includes(r) ? 40 : 0) + tenus.filter(x => !la(h, x)).length * 200; if (!b || v < b.v) b = { v, h }; }
    if (b) top = b.h;
  }
  /* Dernier passage : on garde ce qui est bon et on ne cherche plus qu'à rentrer dans le budget */
  serre = 9; const perdu = voulu.filter(f => la(top, f)); const note2 = h => { const P = perdu.length ? batir(h) : []; return note(h) + perdu.filter(f => !P.some(j => j && j.some(r => r.id && f(r)))).length * 200; };
  for (let tour = 0; tour < 3; tour++) {
    let cur = note2(top), g = top.slice(); topS = cur; const N2 = 3600, chaud = tour ? 7 : 3;
    for (let x = 0; x < N2; x++) { const T = chaud * (1 - x / N2) + .03; const h = g.slice(); const k = Math.floor(rnd() * 24); h[k] = tirage(k); if (rnd() < .3) { const q = Math.floor(rnd() * 24); h[q] = tirage(q); } const v = note2(h); if (v < cur || rnd() < Math.exp((cur - v) / T)) { g = h; cur = v; } if (cur < topS) { topS = cur; top = g.slice(); } }
    note(top); if (dernier <= cible * 1.02) break; serre = 14;
  }
  /* Dernière vérification : aucun jour sous son plancher de fibres. On change le plat qui dérange le moins, autant de fois qu'il faut */
  const creux = h => batir(h).reduce((t, j, i, P) => { if (!j) return t; let x = 0, n = 0; j.forEach(r => { if (r === 'R') r = P[i - 1][4]; if (r.id) x += r.f * f; else n++; }); return t + Math.max(0, socle(n) - x); }, 0);
  for (let tour = 0; tour < 8; tour++) { const c = creux(top); if (c < .001) break; let b = null; for (let k = 0; k < 24; k++) for (const r of choix(k)) { if (r === top[k]) continue; const h = top.slice(); h[k] = r; const e = creux(h); if (e >= c - .05) continue; const v = note2(h) + e * 60; if (!b || v < b.v) b = { v, h }; } if (!b) break; top = b.h; }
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
  const emp = emporter(d), vite = s === 4 ? (charge(d) || jsem(d) === S.jourC) && 25 : s === 2 && (charge(d) || emporter(addJ(d, -1))) && 15;
  const l = liste(TYPE[s], lun).filter(r => (!ref || r.id !== ref.id) && (s === 0 || !pris.has(r.id)) && (s !== 4 || boite(r) === emp));
  const v = r => Math.abs(r.k - k0) / 14 + Math.max(0, prixPart(r) - c0) * 5 + (vu[r.id] ? [0, 5, 3, 1][vu[r.id]] : 0) - (S.aime[r.id] ? 3 : 0) - Math.min(3, env.filter(t => r.tags.includes(t)).length) + (ref && r.main === ref.main && s > 1 ? 2.5 : 0) + (pris.has(r.id) ? 3 : 0) + (s === 1 && !r.tags.includes('bureau') ? 2 : 0) + (vite && r.min > vite ? 4 : 0) + (vite === 15 && !r.tags.includes('bureau') ? 3 : 0) + (r.tient < ecart(lun, d) + 1 ? 2 : 0);
  /* D'abord les plats qui gardent la journée (et le midi du lendemain, si c'est un reste) au-dessus de son plancher de fibres */
  const dem = addJ(d, 1), suite = s === 4 && S.plan[dem] && S.plan[dem][2] === 'R', h1 = fibresHors(d, s), h2 = suite && fibresHors(dem, 2), trou = r => Math.max(0, socle(h1.n) - h1.f - r.f * part()) + (suite && r.b ? Math.max(0, socle(h2.n) - h2.f - r.f * part()) : 0);
  const bons = l.filter(r => trou(r) < .001), L = bons.length >= 3 ? bons : l; L.sort((x, y) => v(x) + trou(x) * 6 - v(y) - trou(y) * 6); const n = Math.max(1, Math.ceil(L.length / 3)); const p = (page || 0) % n; return L.slice(p * 3, p * 3 + 3);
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
/* Un écart : { id, d, s (0 à 4, ou 5 = entre 2 repas), m ('place', 'plus' ou 'saute'), a (ce qui a été mangé), t, k, c, r }
   a : [{ i: aliment, g: grammes }], i valant un id d'ENPLUS, « i: » + un aliment des recettes, « r: » + une recette, ou « x » pour ce qu'elle écrit elle-même : { n: nom, k: kcal pour 100 g, u: 1 si 100 = 1 part } */
const aliment = x => {
  if (x.i === 'x') return { n: x.n, k: x.k, g: x.u ? 100 : x.q || 100, w: x.u ? '1 part' : '', u: x.u };
  if (x.i.startsWith('r:')) { const r = REC[x.i.slice(2)]; return { n: r ? r.nom : 'Plat retiré', k: r ? r.k * part() : 0, g: 100, w: '1 part', u: 1 }; }
  if (x.i.startsWith('i:')) { const a = x.i.slice(2), I = ING[a]; return { n: I[0].replace(' (préparé nature)', '') + (CRUS.includes(a) ? ', poids cru' : ''), k: I[2], g: I[4] || 100, w: I[4] ? '1 ' + I[5] : '100 g' }; }
  const y = ENPLUS.find(z => z[0] === x.i); return y ? { n: y[1], k: y[2], g: y[3], w: y[4], b: y[5] === 'boire' && y[0] !== 'sucremorceau' } : { n: 'Autre chose', k: 0, g: 100, w: '' };
};
const kcalDe = x => aliment(x).k * x.g / 100;
const kcalEcart = e => e.m === 'saute' ? 0 : Math.round(e.a.reduce((t, x) => t + kcalDe(x), 0) / 10) * 10;
const texteEcart = e => e.a.map((x, i) => { const n = aliment(x).n; return i ? n.charAt(0).toLowerCase() + n.slice(1) : Maj(n); }).join(', ');
const cleDe = x => x.i === 'x' ? 'x:' + x.n : x.i, nomCle = c => c.startsWith('x:') ? c.slice(2) : aliment({ i: c, g: 0 }).n;
/* Les écarts notés avec la version 1.1 (portion peu, normal, beaucoup) deviennent une liste avec des grammes ; leurs calories ne changent pas */
const versListe = e => {
  if (e.a) return; const f = [.5, 1, 1.6][e.q ?? 1]; e.a = [];
  if (e.m !== 'saute') { if (e.kx) e.a = [{ i: 'x', n: e.t || 'Mon repas', k: e.kx, g: 100, u: 1 }]; else { e.a = (e.c || []).map(i => ({ i, g: Math.round(aliment({ i }).g * f / 5) * 5 })); if (e.l) e.a.push({ i: 'x', n: Maj(e.l), k: (e.c || []).length ? 0 : 300 * f, g: 100, u: 1 }); } }
  e.c ??= []; delete e.q; delete e.l; delete e.kx;
};
/* Recherche d'un aliment : la liste du journal, ce qu'elle a déjà écrit, les aliments et les plats de l'appli */
const miens = () => { const v = new Map(); [...S.ecarts].reverse().forEach(e => e.a.forEach(x => { if (x.i === 'x' && x.k && !v.has(x.n)) v.set(x.n, { ...x }); })); return [...v.values()]; };
const chercherAliment = t => {
  const m = sansAccent(t).split(/[^a-z0-9]+/).filter(Boolean); if (!m.length) return [];
  const L = [...miens().map(x => [x, x.n, 0]), ...ENPLUS.map(y => [{ i: y[0], g: y[3] }, y[1] + ' ' + (y[6] || ''), 1]), ...Object.keys(ING).map(a => [{ i: 'i:' + a, g: ING[a][4] || 100 }, ING[a][0], 2]), ...Object.values(REC).map(r => [{ i: 'r:' + r.id, g: 100 }, r.nom, 3])];
  return L.map(([x, n, r]) => { const mots = sansAccent(n).split(/[^a-z0-9]+/); return m.every(w => mots.some(z => z.startsWith(w) || z.startsWith(w.replace(/s$/, '')))) ? [x, r + (mots[0].startsWith(m[0].replace(/s$/, '')) ? 0 : .5)] : null; }).filter(Boolean).sort((x, y) => x[1] - y[1]).slice(0, 14).map(x => x[0]);
};
/* Ce qu'elle note le plus souvent */
const habitudes = () => { const n = {}, v = {}; S.ecarts.forEach(e => e.a.forEach(x => { const c = cleDe(x); n[c] = (n[c] || 0) + 1; v[c] = { ...x }; })); return Object.keys(n).sort((x, y) => n[y] - n[x]).slice(0, 14).map(c => v[c]); };

const ecartsDu = d => S.ecarts.filter(e => e.d === d);
const remplace = (d, s) => S.ecarts.find(e => e.d === d && e.s === s && e.m !== 'plus');
/* Calories prévues d'un repas ; un repas libre ou dehors compte pour sa part habituelle de la journée */
const HORS = [.22, .09, .28, .09, .31];
const kcalPrevu = (d, s) => { const m = repas(d, s); if (!m) return 0; const v = assiette(d, s); return v ? v.k : kcalJour() * HORS[s]; };
const prevuJour = d => S.plan[d] ? [0, 1, 2, 3, 4].reduce((t, s) => t + kcalPrevu(d, s), 0) : kcalJour();
/* La journée : ce qui était prévu (p) et ce qui a été mangé (k). Un repas pas noté compte comme prévu. note = quelque chose a été noté ; sans = pas de menu ce jour-là */
const jourKcal = d => {
  const E = ecartsDu(d), plus = E.filter(e => e.m === 'plus').reduce((t, e) => t + (e.k || 0), 0), f = S.fait[d] || []; if (!S.plan[d]) return { p: kcalJour(), k: E.reduce((t, e) => t + (e.k || 0), 0), note: !!E.length, sans: true, rien: 0 };
  let k = plus, rien = 0; for (let s = 0; s < 5; s++) { const e = remplace(d, s); k += e ? (e.m === 'saute' ? 0 : e.k || 0) : kcalPrevu(d, s); if (!e && !f[s] && S.tenu[d] !== 1) rien++; }
  return { p: prevuJour(d), k, note: !!E.length || f.some(Boolean) || S.tenu[d] === 1, sans: false, rien };
};

/* ---------- S'adapter après un écart ---------- */
/* Échange le repas libre du soir f avec le souper du soir d : le plat prévu passe au soir f, rien n'est perdu dans les courses */
const echangerLibre = (d, f) => {
  const id = S.plan[d][4], dem = addJ(d, 1), lun = lundi(d); S.plan[d][4] = 'L'; S.plan[f][4] = id; (S.libres ??= {})[lun] = ecart(lun, d);
  if (S.plan[dem] && S.plan[dem][2] === 'R') S.plan[dem][2] = dem === f ? remplir(dem, 2) : id;
};
const surplus = e => (e.m === 'saute' ? 0 : e.k || 0) - (e.m === 'plus' ? 0 : kcalPrevu(e.d, e.s));
const retirerLeger = id => { const a = auj(); for (const d in S.leger) if (d > a && S.leger[d].e === id) delete S.leger[d]; };
const tropDur = e => e.r === 'stop' || S.ecarts.filter(x => x.r === 'stop' && x.d > addJ(auj(), -28)).length >= 3;
/* Ce que l'appli propose pour la suite : { sur, l: [{ t: 'libre' | 'leger' | 'reste' | 'plus', … }] }. Jamais sous 1 400 kcal, jamais plus de 100 kcal par jour, 5 jours au plus, jamais de repas sauté */
const adaptations = e => {
  const a = auj(), o = { sur: surplus(e), l: [] }; if (dansLePlan(e) || e.d > a || e.d < addJ(a, -3) || !S.plan[e.d]) return o;
  const id = S.plan[e.d][4], dem = addJ(e.d, 1), dur = tropDur(e), libre = d => S.plan[d] && S.plan[d][4] === 'L' && !(S.fait[d] || [])[4] && !remplace(d, 4);
  if (!dur && o.sur >= 150) {
    if (e.m === 'place' && e.s === 4 && REC[id]) { const f = [...Array(7)].map((_, i) => addJ(lundi(e.d), i)).find(d => d > e.d && d >= a && libre(d)); if (f) o.l.push({ t: 'libre', f, id }); }
    const souvent = S.ecarts.filter(x => x.d > addJ(a, -14) && x.d <= a && !dansLePlan(x) && surplus(x) >= 150).length >= 4;
    if (souvent) { if (S.ajust < 200) o.l.push({ t: 'plus' }); } else {
      const pris = d => S.leger[d] && S.leger[d].e !== e.id, deja = [...Array(7)].filter((_, i) => pris(addJ(a, i + 1))).length; let reste = Math.min(500, o.sur); const J = [];
      for (let i = 1; i <= 7 && J.length + deja < 5 && reste >= 40; i++) { const d = addJ(a, i); if (!S.plan[d] || pris(d) || S.plan[d][4] === 'L') continue; const c = coupe(d, Math.min(100, prevuJour(d) - 1400, Math.max(60, reste))); if (c.k < 40) continue; J.push({ d, k: Math.round(c.k) }); reste -= c.k; }
      if (J.length) o.l.push({ t: 'leger', J, tout: o.sur <= 540 && reste < 60 });
    }
  }
  if (e.s === 4 && e.m !== 'plus' && REC[id] && S.plan[dem] && S.plan[dem][2] === 'R' && dem >= a && !(S.fait[dem] || [])[2] && !remplace(dem, 2)) o.l.push({ t: 'reste', dem, id });
  return o;
};
const adapter = (e, choix, l) => {
  const v = t => choix.includes(t) && l.find(x => x.t === t); let x;
  if (x = v('libre')) { echangerLibre(e.d, x.f); S.fait[e.d] && (S.fait[e.d][4] = 0); } else if (x = v('leger')) x.J.forEach(j => S.leger[j.d] = { k: j.k, e: e.id });
  if ((x = v('reste')) && S.plan[x.dem][2] === 'R') S.plan[x.dem][2] = x.id;
  if (v('plus')) S.ajust += 100;
  garder();
};
/* Son repas libre passe au soir où elle flanche le plus souvent, pour toutes les semaines à venir */
const jourLibre = i => { S.libreJ = i; const a = auj(); [...new Set(joursPlan().filter(d => d > a).map(lundi))].forEach(l => { const d = addJ(l, rang(i)), f = [...Array(7)].map((_, k) => addJ(l, k)).find(x => S.plan[x] && S.plan[x][4] === 'L'); if (f && f > a && d > a && f !== d && S.plan[d] && REC[S.plan[d][4]]) { const dem = addJ(f, 1), id = S.plan[d][4]; echangerLibre(d, f); if (S.plan[dem] && S.plan[dem][2] === 'R' && !(REC[id] && REC[id].b)) S.plan[dem][2] = remplir(dem, 2); } }); garder(); };
/* Un repas libre ou un repas dehors qu'on raconte fait partie du plan */
const dansLePlan = e => { const m = e.m === 'place' && repas(e.d, e.s); return !!(m && !m.r); };
/* Bilan entre 2 dates : repas suivis, remplacés, sautés, pas notés ; calories en plus ou en moins du plan */
const bilanJournal = (du, au) => {
  const b = { prevus: 0, suivis: 0, place: 0, saute: 0, rien: 0, plus: 0, diff: 0, rate: [0, 0, 0, 0, 0], jours: new Set(), ec: S.ecarts.filter(e => e.d >= du && e.d <= au) }; const a = auj();
  joursPlan().filter(d => d >= du && d <= au && d <= a).forEach(d => { for (let s = 0; s < 5; s++) { const e = remplace(d, s), f = (S.fait[d] || [])[s] || S.tenu[d] === 1; if (d === a && !e && !f) continue; b.prevus++; if (e ? dansLePlan(e) : f) b.suivis++; else { b[e ? e.m : 'rien']++; b.rate[s]++; } if (e || f) b.jours.add(d); } });
  b.ec.forEach(e => { b.jours.add(e.d); if (dansLePlan(e)) return; if (e.m === 'plus') b.plus++; b.diff += (e.m === 'saute' ? 0 : e.k || 0) - (e.m === 'plus' ? 0 : kcalPrevu(e.d, e.s)); });
  return b;
};
/* Ce qui revient le plus souvent dans une liste, si cela revient vraiment (3 fois au moins, et au moins 1 fois sur 3) */
const revient = l => { const n = {}; l.filter(x => x !== undefined && x !== '').forEach(x => n[x] = (n[x] || 0) + 1); const t = Object.entries(n).sort((x, y) => y[1] - x[1])[0]; return t && t[1] >= 3 && t[1] * 3 >= l.length ? t : null; };