/* Bonne Mine : les écrans. */
'use strict';
const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n0 = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const n1 = x => { const r = Math.round(x * 10) / 10; return (Number.isInteger(r) ? String(r) : r.toFixed(1)).replace('.', ','); };
const eur = x => x.toFixed(2).replace('.', ',') + ' €', eur0 = x => n0(x) + ' €';
const lire = t => { const v = parseFloat(String(t).replace(',', '.').replace(/[^\d.]/g, '')); return isNaN(v) ? 0 : v; };
const plur = (n, m, p) => n0(n) + ' ' + (n > 1 ? (p || m + 's') : m);

const V = { onglet: 'accueil', vue: 'semaine', sem: null, semC: null, mois: null, f: [], dep: 1, q: null, cherche: '', filtre: 's', reperes: {} };
const ONGLETS = [['accueil', 'Accueil'], ['menus', 'Menus'], ['courses', 'Courses'], ['recettes', 'Recettes'], ['suivi', 'Suivi']];

/* ---------- Petites briques ---------- */
const rond = (ok, a, extra) => `<button class="rond${ok ? ' ok' : ''}" data-a="${a}" ${extra || ''} aria-label="${ok ? 'fait' : 'à faire'}">${ok ? '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M2 6.4 4.8 9 10 3.2" fill="none" stroke="#fff" stroke-width="1.6"/></svg>' : ''}</button>`;
const btn = (t, a, extra, c) => `<button class="btn${c ? ' ' + c : ''}" data-a="${a}" ${extra || ''}>${t}</button>`;
const section = t => `<div class="section"><div class="script">${t}</div></div>`;
const champ = (k, c, v, o) => `<label class="champ"><span class="k">${k}</span><input class="v${o && o.chiffre ? ' chiffre' : ''}" data-c="${c}" value="${esc(v || '')}" type="${(o && o.type) || 'text'}" ${o && o.num ? 'inputmode="decimal"' : ''} placeholder="${esc((o && o.ph) || '')}" autocomplete="off"></label>`;
const chips = (l, sel, a) => `<div class="choix">${l.map(([v, t]) => `<button class="btn${sel.includes(v) ? ' plein' : ' gris'}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
const tete = t => `<div class="tete"><button class="fermer" data-a="fermer" aria-label="Fermer"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 3 13 13M13 3 3 13" stroke="currentColor" stroke-width="1.1"/></svg></button><div class="script${t.length > 22 ? ' long' : ''}">${t}</div></div>`;
const barre = (x, c) => `<div class="barre"><i class="${c || ''}" style="width:${Math.max(0, Math.min(100, x * 100))}%"></i></div>`;
const nav = (t, g, d) => `<div class="nav"><button class="fl" data-a="${g}" aria-label="avant">‹</button><span>${t}</span><button class="fl" data-a="${d}" aria-label="après">›</button></div>`;
let minuteur;
const message = t => { const m = $('#message'); m.textContent = fin(t); m.classList.add('vu'); clearTimeout(minuteur); minuteur = setTimeout(() => m.classList.remove('vu'), 3200); };
const demander = (t, oui, f) => { const d = document.createElement('div'); d.className = 'dialogue'; d.innerHTML = `<div class="boite"><div class="in"><p>${fin(t)}</p><div class="boutons">${btn('ANNULER', '', 'data-d="0"', 'gris')}${btn(oui, '', 'data-d="1"', 'plein')}</div></div></div>`; d.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b && e.target !== d) return; d.remove(); if (b && b.dataset.d === '1') f(); }); document.body.append(d); };

/* Espaces qui ne se coupent pas : devant ? ! : ; » €, après «, entre un nombre et son unité */
const fin = h => h.replace(/ ([?!:;»€])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (kcal|kg|g|min|h|cm|%)(?![\wà-ü])/g, '$1 $2').replace(/(\d) (?=\d{3}\s(kcal|€))/g, '$1\u00a0');
/* Quantités lisibles */
const fq = (a, g) => {
  const I = ING[a];
  if (I[4]) { const n = Math.max(.5, Math.round(g / I[4] * 2) / 2); return (n === .5 ? '½' : Number.isInteger(n) ? n : Math.floor(n) + ' ½') + ' ' + I[5] + (n >= 2 && I[5] !== 'pita' ? 's' : ''); }
  if (a === 'huile') return g <= 4 ? '1 c. à café' : g <= 7 ? '1 petite c. à soupe' : g <= 12 ? '1 c. à soupe' : n0(g / 10 * 2) / 2 + ' c. à soupe'.replace('.', ',');
  if (g < 12 && ['miel', 'bc', 'farine', 'airelle'].includes(a)) return g <= 6 ? '1 c. à café' : '2 c. à café';
  const p = g < 20 ? Math.round(g) : Math.round(g / 5) * 5; return n0(p) + (a === 'lait' || a === 'creme' || a === 'coco' ? ' ml' : ' g');
};
const fachat = (a, q) => { const I = ING[a]; return I[4] ? fq(a, Math.ceil(q / I[4] - .2) * I[4]) : q >= 1000 ? n1(q / 1000) + (a === 'lait' ? ' l' : ' kg') : n0(Math.ceil(q / 10) * 10) + (['lait', 'creme', 'coco'].includes(a) ? ' ml' : ' g'); };

/* ---------- Accueil ---------- */
const jourMontre = () => { const a = auj(); if (S.plan[a]) return a; return joursPlan().find(d => d > a) || null; };
const semQuest = () => { const a = auj(); let l = lundi(a) < lundi(S.debut) ? lundi(S.debut) : lundi(a); if (a >= S.debut && ecart(l, a) >= 3) l = addJ(l, 7); return joursActifsPrevus(l) ? l : null; };
const rappel = () => {
  const a = auj(), q = semQuest(), p = poidsTries();
  if (q && !S.quest[q] && (a < S.debut ? ecart(a, S.debut) <= 9 : true)) return ['envies', a >= q ? 'Choisis tes envies de la semaine' : `Choisis tes envies dès le ${jm(q)}`];
  if (a >= S.debut && p.length && ecart(p[p.length - 1].d, a) >= 7) return ['pesee', 'C’est le moment de ta pesée'];
  return null;
};
const VAGUE = '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M1.6 7c1.4-2.6 2.9-2.6 4.4-1s3 1.600 4.4-1" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
const MOMENTS = [...MOM, 'Entre 2 repas'], AUMOMENT = ['le matin', 'à 10 h', 'le midi', 'à 16 h', 'le soir', 'entre 2 repas'];
const lignePlat = (d, s, coche) => {
  const m = repas(d, s); if (!m) return ''; const f = (S.fait[d] || [])[s], e = remplace(d, s);
  return `<div class="op repas">${!coche ? '' : e ? `<button class="rond autre" data-a="ecart" data-v="${e.id}" aria-label="mangé autre chose">${VAGUE}</button>` : rond(f, 'cocher', `data-d="${d}" data-s="${s}"`)}<div class="txt" data-a="plat" data-d="${d}" data-s="${s}"><div class="mom">${MOM[s]}${m.e === 'reste' ? ' · reste de la veille' : ''}</div><div class="n${m.r ? '' : ' it'}">${esc(nomRepas(m))}</div>${e ? `<div class="petit bx">${e.m === 'saute' ? 'Repas sauté' : 'Mangé : ' + esc(e.t)}</div>` : ''}</div><span class="fleche">›</span></div>`;
};
const lignesPlus = d => ecartsDu(d).filter(e => e.m === 'plus').map(e => `<div class="op repas"><button class="rond autre" data-a="ecart" data-v="${e.id}" aria-label="en plus">${VAGUE}</button><div class="txt" data-a="ecart" data-v="${e.id}"><div class="mom">En plus, ${AUMOMENT[e.s]}</div><div class="n">${esc(e.t)}</div></div><span class="fleche">›</span></div>`).join('');
/* Le total du jour : prévu, mangé, différence */
const r10 = x => Math.round(x / 10) * 10, signe = x => (x > 0 ? '+ ' : x < 0 ? '− ' : '') + n0(Math.abs(x));
const totalAccueil = d => { const t = jourKcal(d), E = ecartsDu(d).length; return E ? `<div class="lien-rappel"><button data-a="jour" data-v="${d}">Environ ${n0(r10(t.k))} kcal aujourd’hui, ${n0(r10(t.p))} prévues ›</button></div>` : legerDe(d) ? `<div class="devise petite">Assiettes un peu plus légères aujourd’hui : ${n0(r10(t.p))} kcal</div>` : ''; };
const bilanJour = d => {
  const t = jourKcal(d), k = r10(t.k), p = r10(t.p), e = k - p; if (!t.note || !ecartsDu(d).length) return '';
  if (t.sans) return `<div class="quatre deux"><div><b>${n0(k)}</b><span>kcal notées</span></div><div><b>${n0(p)}</b><span>mon repère par jour</span></div></div>`;
  return `<div class="quatre trois-c"><div><b>${n0(k)}</b><span>kcal mangées</span></div><div><b>${n0(p)}</b><span>prévues</span></div><div><b>${signe(e)}</b><span>d’écart</span></div></div>${t.rien ? '<div class="note serre">Les repas pas cochés sont comptés comme prévu.</div>' : ''}`;
};
/* Les 7 jours d'une semaine : ce qui a été mangé, et la ligne du prévu */
const semCalories = () => {
  const l = V.semK ??= lundi(auj()), a = auj(), J = [...Array(7)].map((_, i) => { const d = addJ(l, i); return { d, ...(d <= a ? jourKcal(d) : { note: false, p: prevuJour(d) }) }; }), vus = J.filter(x => x.note);
  const tete = nav('Semaine du ' + semTexte(l), 'semk-moins', 'semk-plus'); if (!vus.length) return `${tete}<div class="vide">Coche tes repas ou note ce que tu as mangé, et tes calories de chaque jour s’affichent ici.</div>`;
  const W = 330, H = 132, bas = 20, haut = 18, max = Math.max(...J.map(x => x.p), ...vus.map(x => x.k)) * 1.02, Y = k => haut + (1 - k / max) * (H - bas - haut), c = W / 7;
  const pl = vus.filter(x => !x.sans), m = pl.length ? r10(pl.reduce((t, x) => t + x.k, 0) / pl.length) : 0, mp = pl.length ? r10(pl.reduce((t, x) => t + x.p, 0) / pl.length) : 0;
  return `${tete}<div class="graphe-c"><svg class="courbe barres" viewBox="0 0 ${W} ${H}" width="100%">${J.map((x, i) => `${x.note ? `<g data-a="jour" data-v="${x.d}"><rect x="${i * c}" y="0" width="${c}" height="${H}" fill="transparent"/><rect x="${i * c + c / 2 - 9}" y="${Y(x.k).toFixed(1)}" width="18" height="${(H - bas - Y(x.k)).toFixed(1)}" fill="#4E0710"/><text x="${i * c + c / 2}" y="${(Y(x.k) - 5).toFixed(1)}" text-anchor="middle" class="kc">${n0(r10(x.k))}</text></g>` : ''}<path d="M${i * c + 5} ${Y(x.p).toFixed(1)}h${c - 10}" stroke="#B08D57" stroke-width="1.4"${x.note ? ' style="mix-blend-mode:normal"' : ''}/><text x="${i * c + c / 2}" y="${H - 4}" text-anchor="middle">${JOURS[dt(x.d).getDay()][0].toUpperCase()}</text>`).join('')}<path d="M0 ${H - bas}H${W}" stroke="#EFEAE8"/></svg></div>
  <div class="note serre">${pl.length ? `${pl.length > 1 ? `En moyenne ${n0(m)} kcal par jour noté, pour ${n0(mp)} prévues.` : `${n0(m)} kcal, pour ${n0(mp)} prévues.`} ` : ''}Le trait doré, c’est ce qui est prévu.</div>`;
};
const pasNotes = d => S.plan[d] ? [0, 1, 2, 3, 4].filter(s => !(S.fait[d] || [])[s] && !remplace(d, s)) : [];
const phraseDuJour = () => PHRASES[((ecart('2027-01-04', auj()) % PHRASES.length) + PHRASES.length) % PHRASES.length];
const pAccueil = () => {
  const a = auj(), pr = prochain(), kg = poids(), d0 = depart(), r = rappel(), j = jourMontre();
  const avant = pr ? [d0, ...paliers().map(x => x.kg)].filter(k => k >= kg).pop() : 0;
  const carte = pr ? `<div class="script">Prochain palier</div><div class="montant">${n0(pr.kg)}<span class="u">kg</span></div><div class="sous">Encore ${n1(kg - pr.kg)} kg, tu es à ${n1(kg)} kg</div>${barre((avant - kg) / Math.max(.1, avant - pr.kg))}` : kg ? `<div class="script">Objectif atteint</div><div class="montant">${n1(kg)}<span class="u">kg</span></div><div class="sous">Bravo, vraiment.</div>` : `<div class="script">Mon point de départ</div><div class="sous">Note ta première pesée pour voir tes paliers.</div>`;
  const rit = S.rituels.map(x => RITUELS.find(y => y[0] === x)).filter(Boolean), rf = S.ritFait[a] || [], mf = S.matinFait[a] || [];
  const mt = S.matin.map((t, i) => [t, i]).filter(x => x[0]);
  return `<div class="page accueil"><div class="marque-ligne"><div class="marque">BONNE MINE</div><button class="points" data-a="reglages" aria-label="Réglages"><i></i><i></i><i></i></button></div>
  <div class="script hello">Bonjour${S.prenom ? ' ' + esc(S.prenom) : ''}</div><div class="devise">${Maj(fd(a))}</div>
  ${r ? `<div class="lien-rappel"><button data-a="${r[0]}">${r[1]} ›</button></div>` : a < S.debut ? `<div class="devise petite">On commence ${fd(S.debut)}, dans ${plur(ecart(a, S.debut), 'jour')}</div>` : ''}
  <div class="carte" data-a="aller" data-v="suivi"><div class="in">${carte}</div></div>
  <div class="boutons haut">${btn('MA PESÉE', 'pesee')}${btn('MES ENVIES', 'envies')}${btn('UN JOUR DIFFICILE', 'dur', '', 'gris')}</div>
  ${mt.length ? section('Mon matin') + `<div class="liste">${mt.map(([t, i]) => `<div class="op repas">${rond(mf[i], 'matin', `data-v="${i}"`)}<div class="txt"><div class="mom">${['Au réveil', '30 minutes après', 'Encore 30 minutes après'][i]}</div><div class="n">${esc(t)}</div></div></div>`).join('')}</div>` : ''}
  ${j ? section(j === a ? 'Aujourd’hui à table' : 'Ton premier jour') + (j === a ? '' : `<div class="devise petite">${Maj(fd(j))}</div>`) + `<div class="liste">${[0, 1, 2, 3, 4].map(s => lignePlat(j, s, j === a)).join('')}${j === a ? lignesPlus(a) : ''}</div>${j === a ? totalAccueil(a) : ''}<div class="boutons">${btn('J’AI MANGÉ AUTRE CHOSE', 'ecart')}</div>${pasNotes(addJ(a, -1)).length ? `<div class="lien-rappel"><button data-a="jour" data-v="${addJ(a, -1)}">Hier, ${n0(pasNotes(addJ(a, -1)).length)} repas à noter ›</button></div>` : ''}` : enPause(a) ? section('Vacances') + `<div class="vide">Les menus sont en pause. Profite.</div><div class="boutons">${btn('NOTER CE QUE J’AI MANGÉ', 'ecart')}</div>` : ''}
  ${section('Mes petits rituels')}<div class="liste">${rit.map(x => `<div class="op repas">${rond(rf.includes(x[0]), 'rituel', `data-v="${x[0]}"`)}<div class="txt" data-a="rituel-voir" data-v="${x[0]}"><div class="n">${x[1]}</div></div><span class="fleche">›</span></div>`).join('')}</div><div class="boutons">${btn('CHOISIR MES RITUELS', 'rituels')}</div>
  <div class="phrase"><div class="q">${phraseDuJour()}</div></div></div>`;
};

/* ---------- Menus ---------- */
const bornerSem = l => { const a = lundi(S.debut), j = joursPlan(); const z = j.length ? lundi(j[j.length - 1]) : a; return l < a ? a : l > z ? z : l; };
const semCourante = () => { const a = auj(); return bornerSem(lundi(a)); };
const pMenus = () => {
  const vues = `<div class="vues">${[['semaine', 'SEMAINE'], ['calendrier', 'CALENDRIER']].map(([v, t]) => `<button class="vue${V.vue === v ? ' actif' : ''}" data-a="vue" data-v="${v}">${t}</button>`).join('')}</div>`;
  if (V.vue === 'calendrier') return `<div class="page menus"><div class="tete"><div class="script">Mon calendrier</div></div>${vues}${calendrier()}</div>`;
  const l = V.sem ??= semCourante(), J = [...Array(7)].map((_, i) => addJ(l, i)); const a = auj(); const act = J.filter(d => S.plan[d]);
  const bande = `<div class="bande">${J.map(d => `<button data-a="saut" data-v="${d}" class="${d === a ? 'auj' : ''}${S.plan[d] ? '' : ' off'}"><i>${JOURS[dt(d).getDay()][0].toUpperCase()}</i><b>${dt(d).getDate()}</b></button>`).join('')}</div>`;
  const tot = totalSem(l);
  return `<div class="page menus"><div class="tete"><div class="script">Mes menus</div></div>${vues}${nav('Semaine du ' + semTexte(l), 'sem-moins', 'sem-plus')}${bande}
  ${act.length ? `<div class="resume"><span><b>${n0(kcalJour())}</b> kcal par jour</span><span><b>${eur0(tot)}</b> prévus, repas libre compris</span></div>` : ''}
  ${J.map(d => S.plan[d] ? `<div class="jour" id="j-${d}"><div class="entete"><span>${Maj(fd(d))}</span>${(() => { const [k, p] = totalJour(d); return `<span class="v">${n0(Math.round(k / 10) * 10)} kcal, ${n0(p)} g prot.</span>`; })()}</div>${periodes(d).length ? `<div class="petit bx">${periodes(d).map(nomPeriode).join(', ')}</div>` : ''}${legerDe(d) ? '<div class="petit bx">Un peu plus léger</div>' : ''}${[0, 1, 2, 3, 4].map(s => lignePlat(d, s)).join('')}</div>` : d >= S.debut ? `<div class="jour" id="j-${d}"><div class="entete"><span>${Maj(fd(d))}</span></div><div class="vide g">${enPause(d) ? nomPeriode(periodes(d).find(p => p.type === 'vacances')) + ', menus en pause' : 'Pas encore de menu'}</div></div>` : '').join('')}
  <div class="boutons pile">${btn('MES ENVIES POUR CETTE SEMAINE', 'envies', `data-v="${l}"`, 'plein')}${btn('REFAIRE CETTE SEMAINE', 'refaire', '', 'gris')}</div>
  <div class="note">Touche un plat pour voir la recette ou le changer. Le total des calories et des protéines est pour toi, sans le repas libre.</div></div>`;
};
const TYPEP = { vacances: 'Vacances', dehors: 'Repas dehors', seule: 'Je mange seule', invites: 'Invités' };
const nomPeriode = p => esc(p.nom || TYPEP[p.type]);
const calendrier = () => {
  const m = V.mois ??= (auj() < S.debut ? S.debut : auj()).slice(0, 7); const p1 = m + '-01', n = joursMois(p1), dec = (dt(p1).getDay() + 6) % 7, a = auj();
  let c = ''; for (let i = 0; i < dec; i++) c += '<span></span>';
  for (let k = 1; k <= n; k++) { const d = m + '-' + String(k).padStart(2, '0'), ps = periodes(d); const v = ps.some(p => p.type === 'vacances'), au = ps.length && !v; const fini = (S.fait[d] || []).filter(Boolean).length >= 4;
    c += `<button data-a="jour" data-v="${d}" class="${d === a ? 'auj ' : ''}${v ? 'vac ' : ''}${au ? 'evt ' : ''}${S.plan[d] ? '' : 'off'}"><b>${k}</b><span class="pts">${[S.pesees.some(p => p.d === d) ? 'pesee' : fini ? 'fini' : S.plan[d] ? 'menu' : '', ecartsDu(d).length ? 'autre' : ''].filter(Boolean).map(x => `<i class="${x}"></i>`).join('')}</span></button>`; }
  const liste = S.periodes.filter(p => p.au >= p1 && p.du <= m + '-31').sort((x, y) => x.du < y.du ? -1 : 1);
  return `${nav(Maj(MOIS[dt(p1).getMonth()]) + ' ' + dt(p1).getFullYear(), 'mois-moins', 'mois-plus')}<div class="cal"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>${c}</div>
  <div class="legende"><span><i class="menu"></i>menu prêt</span><span><i class="fini"></i>jour suivi</span><span><i class="pesee"></i>pesée</span><span><i class="autre"></i>écart</span></div>
  <div class="note serre">Touche un jour pour y noter ce que tu as mangé.</div>
  <div class="boutons">${btn('+ J’AI MANGÉ AUTRE CHOSE', 'ecart', '', 'plein')}</div>
  ${section('Mes calories')}${semCalories()}
  ${section('Vacances et sorties')}<div class="boutons">${btn('+ AJOUTER UNE PÉRIODE', 'periode')}</div>
  ${liste.length ? `<div class="liste per">${liste.map(p => `<div class="op" data-a="periode" data-v="${p.id}"><div><div class="n">${nomPeriode(p)}</div><div class="petit">${p.du === p.au ? Maj(fd(p.du)) : 'Du ' + jm(p.du) + ' au ' + jm(p.au)}${p.nom ? ', ' + TYPEP[p.type].toLowerCase() : ''}</div></div><span class="fleche">›</span></div>`).join('')}</div>` : '<div class="note">Vacances, restaurant, invités, jours où tu manges seule : note-les ici, les menus et les courses suivent.</div>'}`;
};

/* ---------- Courses ---------- */
const pCourses = () => {
  const l = V.semC ??= semCourante(); const c = courses(l), co = S.coche[l] || {}, tot = totalSem(l), env = enveloppe(l), m = addJ(l, 3).slice(0, 7);
  const lignes = R => c.lignes.filter(x => ING[x.a][1] === R && (x.achat || x.deja)).sort((x, y) => ING[x.a][0].localeCompare(ING[y.a][0], 'fr'));
  const chez = c.lignes.filter(x => !x.achat && !x.deja); const prevu = prevuMois(m), tick = ticketsMois(m); const nb = c.lignes.filter(x => x.achat).length, faits = c.lignes.filter(x => x.achat && co[x.a]).length;
  const premiere = l === lundi(S.debut) && tot > env;
  return `<div class="page courses"><div class="tete"><div class="script">Mes courses</div></div>${nav('Semaine du ' + semTexte(l), 'semc-moins', 'semc-plus')}
  <div class="carte"><div class="in"><div class="label">À LA CAISSE, ENVIRON</div><div class="montant">${n0(c.total)}<span class="u">€</span></div><div class="sous">${nb ? `${faits} article${faits > 1 ? 's' : ''} sur ${nb} dans le panier` : 'Rien à acheter cette semaine'}</div>${barre(nb ? faits / nb : 0)}</div></div>
  ${premiere ? '<div class="note serre">La première semaine coûte plus : elle remplit ton placard (huile, riz, lait). Les suivantes sont plus légères, et le mois tient dans ton budget.</div>' : ''}
  ${Object.keys(RAYONS).map(R => { const x = lignes(R); return x.length ? `<div class="jour"><div class="entete"><span>${RAYONS[R]}</span><span class="v">${eur(x.reduce((t, y) => t + y.prix, 0))}</span></div>${x.map(y => `<div class="op repas${co[y.a] || y.deja ? ' passe' : ''}">${rond(co[y.a] || y.deja, 'panier', `data-v="${y.a}"`)}<div class="txt" data-a="article" data-v="${y.a}"><div class="n">${ING[y.a][0]}</div><div class="petit">${y.deja ? 'tu en as déjà' : textePaquets(y)}</div></div><span class="chiffre">${y.deja ? '' : eur(y.prix)}</span></div>`).join('')}</div>` : ''; }).join('')}
  ${chez.length ? `<div class="jour"><div class="entete"><span>Déjà chez toi</span></div><div class="petit long">${chez.map(x => ING[x.a][0].toLowerCase()).join(', ')}</div></div>` : ''}
  <div class="jour"><div class="entete"><span>Petit placard</span><span class="v">${eur0(S.placardEuro)} par semaine</span></div><div class="petit long">${PLACARD}. Prends seulement ce qui te manque.</div></div>
  <div class="boutons pile">${btn('NOTER MON TICKET', 'ticket', '', 'plein')}${btn('COPIER MA LISTE', 'copier-liste', '', 'gris')}</div>
  ${section(Maj(MOIS[+m.slice(5) - 1]))}<div class="liste"><div class="op"><span class="n">Prévu avec tes menus</span><span class="chiffre${prevu > S.budget * 1.02 ? ' rouge' : ''}">${eur0(prevu)}</span></div><div class="op" data-a="tickets"><span class="n">Dépensé, d’après tes tickets</span><span class="chiffre${tick > S.budget ? ' rouge' : ''}">${eur0(tick)}</span></div><div class="op fort"><span class="n">${tick > S.budget ? 'Au-delà du budget' : 'Il te reste'}</span><span class="chiffre${tick > S.budget ? ' rouge' : ''}">${eur0(Math.abs(S.budget - tick))}</span></div></div>
  <div class="note">Budget du mois : ${eur0(S.budget)} pour ${plur(S.nb, 'personne')}. Le prévu compte aussi ${eur0(S.libreEuro)} par semaine pour le repas libre. Prix de Delhaize lus le ${PRIX_DU} : touche un article pour corriger le sien.</div></div>`;
};
const textePaquets = y => y.achat.n.map((k, i) => k ? (ING[y.a][8][i][2] === 'à la pièce' || /^1 (pièce|botte|boîte|boule)/.test(ING[y.a][8][i][2]) ? (k > 1 ? k + ' ' + ING[y.a][8][i][2].replace(/^1 |à la /, '').replace(/^(pièce|botte|boîte|boule)/, '$1s') : ING[y.a][8][i][2].replace('à la pièce', '1 pièce')) : (k > 1 ? k + ' fois ' : '') + ING[y.a][8][i][2]) : '').filter(Boolean).join(' et ');

/* ---------- Recettes ---------- */
const FILTRES = [['m', 'MATIN'], ['c', 'COLLATIONS'], ['n', 'MIDI'], ['s', 'SOIR'], ['aime', 'J’ADORE'], ['epingle', 'MES ÉPINGLES'], ['rapide', 'RAPIDE']];
const listeRecettes = () => {
  const t = sansAccent(V.cherche.trim()); let l = Object.values(REC);
  if (t) l = l.filter(r => sansAccent(r.nom + ' ' + Object.keys(r.i).map(a => ING[a][0]).join(' ') + ' ' + r.tags.join(' ')).includes(t));
  else l = l.filter(r => V.filtre.length === 1 ? r.t === V.filtre : V.filtre === 'aime' ? S.aime[r.id] : V.filtre === 'rapide' ? (r.t === 's' || r.t === 'n') && r.min <= 20 : r.tags.includes('epingle'));
  return l.length ? l.map(r => `<div class="op" data-a="${V.choisir ? 'prendre' : 'recette'}" data-v="${r.id}"><div><div class="n">${esc(r.nom)}</div><div class="petit">${n0(r.k * part())} kcal, ${n0(r.p * part())} g de protéines, ${r.min} min${S.ban[r.id] ? ', retiré de tes menus' : ''}</div></div><span class="fleche">›</span></div>`).join('') : `<div class="vide">${t ? 'Aucun plat avec ce mot.' : V.filtre === 'aime' ? 'Touche J’ADORE sur une recette pour la retrouver ici.' : 'Rien ici.'}</div>`;
};
const pRecettes = () => `<div class="page recettes"><div class="tete"><div class="script">Mes recettes</div></div><label class="champ cherche"><input class="v g" id="cherche" placeholder="Chercher un plat ou un aliment" value="${esc(V.cherche)}" autocomplete="off"></label>
  ${chips(FILTRES, [V.filtre], 'filtre')}<div class="liste" id="l-recettes">${listeRecettes()}</div><div class="boutons pile">${btn('+ AJOUTER MON PLAT', 'monplat', '', 'plein')}</div>
  ${S.idees.length ? section('Mes idées de plats') + `<div class="liste">${S.idees.map((x, i) => `<div class="op"><span class="n">${esc(x)}</span><button class="x" data-a="idee-x" data-v="${i}" aria-label="Retirer">×</button></div>`).join('')}</div><div class="boutons">${btn('COPIER MES IDÉES', 'copier-idees', '', 'gris')}</div>` : ''}</div>`;

/* ---------- Suivi ---------- */
const courbe = () => {
  const p = poidsTries(); if (p.length < 2) return '<div class="vide">Ta courbe commence à la 2e pesée.</div>';
  const W = 326, H = 150, g = 34, b = 22; const j = Math.max(7, ecart(p[0].d, p[p.length - 1].d)); const kg = p.map(x => x.kg); const pr = prochain();
  let hi = Math.max(...kg), lo = Math.min(...kg, pr ? pr.kg : 1e9); const m = Math.max(.6, (hi - lo) * .12); hi += m; lo -= m; const X = d => g + ecart(p[0].d, d) / j * (W - g - 14), Y = k => 6 + (hi - k) / (hi - lo) * (H - b - 6);
  const pts = p.map(x => X(x.d).toFixed(1) + ',' + Y(x.kg).toFixed(1)).join(' ');
  return `<svg class="courbe" viewBox="0 0 ${W} ${H}" width="100%">${pr ? `<path d="M${g} ${Y(pr.kg)}H${W}" stroke="#B08D57" stroke-dasharray="3 4"/><text x="0" y="${Y(pr.kg) + 4}" class="or">${pr.kg}</text>` : ''}<path d="M${g} ${H - b}H${W}" stroke="#EFEAE8"/><polyline points="${pts}" fill="none" stroke="#4E0710" stroke-width="1.6" stroke-linejoin="round"/>${p.map((x, i) => i === p.length - 1 || p.length < 14 ? `<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="${i === p.length - 1 ? 3.6 : 2.2}" fill="#4E0710"/>` : '').join('')}<text x="0" y="${Y(p[0].kg) + 4}">${n1(p[0].kg)}</text><text x="${g}" y="${H - 5}">${jm(p[0].d)}</text><text x="${W}" y="${H - 5}" text-anchor="end">${jm(p[p.length - 1].d)}</text></svg>`;
};
/* Ce que j'ai mangé : une ligne par aliment, avec ses grammes, et la liste où choisir */
const demi = x => { const e = Math.floor(x), h = x - e >= .5; return (e ? n0(e) : '') + (h ? (e ? ' ½' : '½') : '') || '0'; };
const petitAliment = x => { const y = aliment(x), k = Math.round(kcalDe(x) / 5) * 5; return `${n0(k)} kcal${y.w && !y.u && Math.abs(x.g - y.g) < 1 ? ', ' + y.w : ''}`; };
const ligneMange = (x, i) => { const y = aliment(x); return `<div class="op mg"><div class="txt"><div class="n">${esc(y.n)}</div><div class="petit" data-mk="${i}">${petitAliment(x)}</div></div><div class="dose"><button data-a="e-moins" data-v="${i}" aria-label="moins">−</button>${y.u ? `<span class="parts">${demi(x.g / 100)} part${x.g >= 200 ? 's' : ''}</span>` : `<input inputmode="numeric" data-g="${i}" value="${n0(x.g)}" aria-label="${y.b ? 'Millilitres' : 'Grammes'}"><span>${y.b ? 'ml' : 'g'}</span>`}<button data-a="e-plus" data-v="${i}" aria-label="plus">+</button></div></div>`; };
const jeton = x => { const y = aliment(x), k = cleDe(x); return `<button class="btn${V.e.a.some(z => cleDe(z) === k) ? ' plein' : ' gris'}" data-a="e-quoi" data-v="${esc(k)}">${esc(y.n)}</button>`; };
const listeAliments = () => {
  if ((V.er || '').trim()) { const l = V.trouve = chercherAliment(V.er); return `<div class="liste">${l.map((x, i) => { const y = aliment(x); return `<div class="op" data-a="e-prendre" data-v="${i}"><div><div class="n">${esc(y.n)}</div><div class="petit">${y.w ? y.w + (y.u || /^\d+ g$/.test(y.w) ? '' : ` de ${n0(y.g)} ${y.b ? 'ml' : 'g'}`) + ', ' : ''}${n0(Math.round(y.k * y.g / 500) * 5)} kcal</div></div><span class="fleche">+</span></div>`; }).join('') || '<div class="vide">Pas dans la liste. Ajoute-le toi-même, c’est rapide.</div>'}</div>`; }
  const h = habitudes(), F1 = [...(h.length >= 3 ? [['moi', 'Mes habitudes']] : []), ...FAMILLES], f = F1.some(x => x[0] === V.ef) ? V.ef : F1[0][0];
  return `<div class="choix petits">${F1.map(([v, t]) => `<button class="btn${f === v ? ' plein' : ' gris'}" data-a="e-fam" data-v="${v}">${t.toUpperCase()}</button>`).join('')}</div><div class="choix">${(f === 'moi' ? h : ENPLUS.filter(y => y[5] === f).map(y => ({ i: y[0], g: y[3] }))).map(jeton).join('')}</div>`;
};
const totalMange = () => { const e = V.e, k = kcalEcart(e), p = e.m === 'place' ? r10(kcalPrevu(e.d, e.s)) : 0; return `<div class="op fort"><span class="n">En tout, environ</span><span class="chiffre bx">${n0(k)} kcal</span></div>${p ? `<div class="op"><span class="n">Prévu à ce repas</span><span class="chiffre">${n0(p)} kcal</span></div>` : ''}`; };
/* Le bilan du journal sur la période choisie */
const journalResume = () => {
  const a = auj(), P = V.jp || '28', du = P === 'tout' ? '2000-01-01' : addJ(a, 1 - P), b = bilanJournal(du, a); const boutons = `<div class="boutons pile">${btn('+ CE QUE J’AI MANGÉ', 'ecart', '', 'plein')}${S.ecarts.length || b.prevus ? btn('TOUT MON JOURNAL', 'journal', '', 'gris') : ''}</div>`;
  if (!b.prevus && !b.ec.length) return `<div class="vide">Coche tes repas et note ce que tu manges en dehors du plan. Ici, tu verras ce qui revient.</div>${boutons}`;
  const ligne = (n, v) => v ? `<div class="op"><span class="n">${n}</span><span class="chiffre bx">${v}</span></div>` : ''; const hors = b.ec.filter(e => !dansLePlan(e));
  const sem = []; let l = addJ(lundi(a), -49); for (let i = 0; i < 8; i++) { sem.push(S.ecarts.filter(e => e.d >= l && e.d <= addJ(l, 6) && !dansLePlan(e)).length); l = addJ(l, 7); } const top = Math.max(1, ...sem);
  const quand = revient(hors.map(e => e.s)), quoi = revient(hors.flatMap(e => e.c)), pq = revient(hors.map(e => e.r)), jr = revient(hors.map(e => dt(e.d).getDay())); const dit = [];
  if (quand) dit.push(`C’est souvent ${AUMOMENT[quand[0]]}${jr ? ', surtout le ' + JOURS[jr[0]] : ''}.`); else if (jr) dit.push(`C’est souvent le ${JOURS[jr[0]]}.`);
  if (quoi) dit.push(`Le plus noté : ${esc(nomCle(quoi[0])).toLowerCase()}, ${n0(quoi[1])} fois.`);
  const pire = b.rate.indexOf(Math.max(...b.rate)); if (b.prevus >= 20 && b.rate[pire] >= 4 && b.rate[pire] * 5 >= 1.6 * b.rate.reduce((x, y) => x + y, 0)) dit.push(`Le repas que tu suis le moins : ${MOM[pire].toLowerCase()}.`);
  if (b.jours.size >= 7) { const m = Math.round(b.diff / b.jours.size / 10) * 10; dit.push(Math.abs(m) < 40 ? 'Sur les jours notés, tu es tout près du plan.' : `Sur les jours notés, environ ${n0(Math.abs(m))} kcal par jour de ${m > 0 ? 'plus' : 'moins'} que le plan.`); }
  const stop = S.ecarts.filter(e => e.r === 'stop' && e.d > addJ(a, -28)).length >= 3; const conseil = stop ? 'Il t’arrive de ne pas pouvoir t’arrêter. Parles-en à ton médecin : cela se soigne bien, et tu n’as pas à porter ça seule.' : pq ? RAISONS.find(x => x[0] === pq[0])[2] : '';
  const gestes = [], js = jr && quand && +quand[0] === 4 ? (+jr[0] + 6) % 7 : -1, envie = quoi && VERSENVIE[quoi[0]];
  if (js >= 0 && js !== S.libreJ) gestes.push(btn(`MON REPAS LIBRE LE ${JOURS[jr[0]].toUpperCase()}`, 'libre-jour', `data-v="${js}"`)); if (envie) gestes.push(btn(`${ENVIES.find(x => x[0] === envie)[1].toUpperCase()} AU MENU`, 'envie-plus', `data-v="${envie}"`)); if (pq && pq[0] === 'faim') gestes.push(btn('MES PORTIONS', 'feuille', 'data-v="r-kcal"'));
  return `${chips([['28', '4 semaines'], ['90', '3 mois'], ['tout', 'Tout']], [P], 'jp')}<div class="liste">${b.prevus ? `<div class="op"><span class="n">Repas suivis</span><span class="chiffre bx">${b.suivis} sur ${b.prevus}</span></div>` : ''}${ligne('Autre chose à la place', b.place)}${ligne('En plus du plan', b.plus)}${ligne('Repas sautés', b.saute)}${ligne('Pas notés', b.rien)}
  ${sem.some(Boolean) ? `<div class="op"><div><div class="n">Écarts par semaine</div><div class="petit">les 8 dernières semaines</div></div><div class="mini">${sem.map(x => `<i style="height:${x ? Math.max(4, Math.round(x / top * 28)) : 1}px"></i>`).join('')}</div></div>` : ''}</div>
  ${dit.length ? `<div class="liste"><div class="entete"><span>Ce qui revient</span></div>${dit.map(x => `<div class="op"><span class="n">${x}</span></div>`).join('')}</div>` : ''}${conseil ? `<div class="note serre">${conseil}</div>` : ''}${stop || !gestes.length ? '' : `<div class="etiquette">Adapter la suite</div><div class="boutons">${gestes.join('')}</div>`}${boutons}`;
};
const ligneEcart = e => `${e.m === 'saute' ? 'Repas sauté' : esc(e.t)}, ${e.m === 'plus' ? 'en plus ' : ''}${AUMOMENT[e.s]}${e.k ? `, environ ${n0(e.k)} kcal` : ''}`;
const semSeances = () => { const l = lundi(auj()); return S.seances.filter(d => d >= l && d <= addJ(l, 6)).length; };
const joursSuivis = () => Object.values(S.fait).filter(x => x.filter(Boolean).length >= 4).length;
const pSuivi = () => {
  const p = poidsTries(), kg = poids(), perdu = depart() - kg, r = rythme(), pr = prochain(), a = auj();
  const rapide = r && poidsTries().length >= 4 && r > Math.max(1.2, kg * .013);
  const pas = pr && r > .15 ? Math.ceil((kg - pr.kg) / r) : null; const q = Object.keys(S.quest).sort().slice(-6).filter(x => S.quest[x].energie);
  return `<div class="page suivi"><div class="tete"><div class="script">Mon suivi</div></div>
  <div class="carte"><div class="in">${p.length ? `<div class="label">${perdu >= .1 ? 'DÉJÀ PERDU' : 'MON POIDS'}</div><div class="montant">${n1(perdu >= .1 ? perdu : kg)}<span class="u">kg</span></div><div class="sous">${n1(kg)} kg le ${jm(p[p.length - 1].d)}${S.taille ? ', IMC ' + n1(imc(kg)) : ''}</div>` : '<div class="script">Ta première pesée</div><div class="sous">Le matin, avant de manger, toujours le même jour.</div>'}</div></div>
  <div class="boutons haut">${btn('+ MA PESÉE', 'pesee', '', 'plein')}</div>
  ${p.length ? `<div class="graphe-c">${courbe()}</div>` : ''}
  ${rapide ? '<div class="note serre">Tu perds vite en ce moment. Mange bien toutes tes portions, et parles-en à ton médecin pour garder tes muscles et ton énergie.</div>' : pas ? `<div class="note serre">Ces dernières semaines, ${n1(r)} kg par semaine en moyenne. À ce rythme, ton palier de ${pr.kg} kg arrive vers ${dt(addJ(a, pas * 7)).getDate() < 11 ? 'le début de' : dt(addJ(a, pas * 7)).getDate() < 21 ? 'la mi-' : 'la fin de'}${dt(addJ(a, pas * 7)).getDate() < 11 || dt(addJ(a, pas * 7)).getDate() > 20 ? ' ' : ''}${MOIS[dt(addJ(a, pas * 7)).getMonth()]}.</div>`.replace(/de (avril|août|octobre)/, 'd’$1') : p.length > 1 ? '<div class="note serre">Le poids bouge de 1 à 2 kg avec l’eau et le cycle. Regarde la ligne sur 4 semaines, pas un seul matin.</div>' : ''}
  ${p.length ? section('Mes paliers') + `<div class="liste">${paliers().map(x => `<div class="op repas" data-a="palier" data-v="${x.kg}"><span class="rond${x.le ? ' ok' : ''}">${x.le ? '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M2 6.4 4.8 9 10 3.2" fill="none" stroke="#fff" stroke-width="1.6"/></svg>' : ''}</span><div class="txt"><div class="n">${x.c ? 'Moins ' + x.c + ' %' : 'Mon objectif'}</div><div class="petit">${x.le ? 'Atteint le ' + jm(x.le) + (S.recomp[x.kg] ? ', ' : '') : S.recomp[x.kg] ? '' : 'Choisis ta récompense'}${esc(S.recomp[x.kg] || '')}</div></div><span class="chiffre bx">${x.kg} kg</span></div>`).join('')}</div>` : ''}
  ${section('Mon journal')}${journalResume()}
  ${section('Ma forme')}<div class="liste"><div class="op repas"><div class="txt" data-a="seance"><div class="n">Ma séance de renforcement</div><div class="petit">${semSeances()} sur 2 cette semaine</div></div>${btn('FAITE', 'seance-faite')}</div>
  <div class="op"><span class="n">Jours bien suivis</span><span class="chiffre bx">${joursSuivis()}</span></div>${q.length ? `<div class="op"><div><div class="n">Mon énergie</div><div class="petit">notée chaque semaine, sur 5</div></div><div class="mini">${q.map(x => `<i style="height:${S.quest[x].energie * 6}px"></i>`).join('')}</div></div>` : ''}</div>
  ${section('Mes victoires')}<div class="liste">${S.victoires.slice(-5).reverse().map(x => `<div class="op"><div><div class="n">${esc(x.t)}</div><div class="petit">${Maj(jm(x.d))}</div></div></div>`).join('') || '<div class="vide">Un jean plus souple, un escalier sans souffler, un compliment. Tout ce que la balance ne voit pas.</div>'}</div><div class="boutons">${btn('+ UNE VICTOIRE', 'victoire')}</div>
  ${p.length ? section('Mes pesées') + `<div class="liste">${(V.toutes ? p : p.slice(-6)).slice().reverse().map(x => { const i = p.indexOf(x), e = i ? x.kg - p[i - 1].kg : 0; return `<div class="op" data-a="pesee" data-v="${x.d}"><div><div class="n">${Maj(fd(x.d))}</div>${x.tt ? `<div class="petit">Tour de taille ${n1(x.tt)} cm</div>` : ''}</div><div class="droite"><span class="petit">${i ? (e > 0 ? '+ ' : e < 0 ? '− ' : '= ') + (e ? n1(Math.abs(e)) : '') : 'départ'}</span><span class="chiffre bx">${n1(x.kg)} kg</span></div></div>`; }).join('')}</div>${p.length > 6 && !V.toutes ? `<div class="boutons">${btn('TOUTES MES PESÉES', 'toutes', '', 'gris')}</div>` : ''}` : ''}</div>`;
};

/* ---------- Feuilles ---------- */
const F = {
  plat: o => {
    const m = o.d ? repas(o.d, o.s) : { r: REC[o.id] }; if (!m) return tete('Repas');
    if (!m.r) return `${tete(nomRepas(m))}<div class="devise">${Maj(fd(o.d))}, ${MOM[o.s].toLowerCase()}</div><div class="intro">${m.e === 'libre' ? 'Ce soir, tu manges ce que tu aimes, sans calcul. Pense juste à une protéine et à un légume, et savoure.' : 'Tu manges dehors. Commence par la protéine et les légumes, le reste vient après.'}</div><div class="boutons pile">${m.e === 'libre' ? btn('METTRE UN PLAT À LA PLACE', 'changer', `data-d="${o.d}" data-s="${o.s}"`) : btn('VOIR LE CALENDRIER', 'aller-cal')}${o.d <= auj() ? btn('NOTER CE QUE J’AI MANGÉ', 'ecart', `data-d="${o.d}" data-s="${o.s}"`, 'gris') : ''}</div>`;
    const r = m.r, f = part(), d = o.d, dem = d && addJ(d, 1), double = d && o.s === 4 && S.plan[dem] && S.plan[dem][2] === 'R';
    const v = (d && assiette(d, o.s)) || { k: r.k * f, p: r.p * f, g: r.g * f, f: r.f * f }, moins = d && Object.keys(r.i).some(a => garde(d, o.s, a) < 1);
    const enTout = a => d ? r.i[a] * (coef(a, d, o.s) - f * (1 - garde(d, o.s, a)) + (double ? coef(a, dem, 2) - f * (1 - garde(dem, 2, a)) : 0)) :r.i[a] * (f + (S.nb > 1 ? (S.nb - 1) * (S.grand ? (ING[a][7] ? 1.6 : 1.1) : 1) : 0));
    const nb = d ? 1 + autres(d, o.s).length : S.nb;
    return `${tete(esc(r.nom))}${d ? `<div class="devise">${Maj(fd(d))}, ${MOM[o.s].toLowerCase()}</div>` : ''}
    <div class="quatre"><div><b>${n0(v.k)}</b><span>kcal</span></div><div><b>${n0(v.p)} g</b><span>protéines</span></div><div><b>${r.min}</b><span>minutes</span></div><div><b>${eur(prixPart(r) * f).replace(' €', '')}</b><span>€ la part</span></div></div>
    <div class="note serre">${n0(v.g)} g de glucides, ${n0(v.f)} g de fibres</div>${moins ? '<div class="note serre bx">Un peu moins de féculents pour toi ce jour-là.</div>' : ''}
    ${m.e === 'reste' ? '<div class="note serre">Déjà cuisiné hier soir. Réchauffe, et c’est prêt.</div>' : double ? `<div class="note serre">Cuisine en double : le reste fait le midi de demain.</div>` : ''}
    <div class="liste"><div class="entete trois"><span>Ingrédients</span><span>Pour toi</span><span>${nb > 1 || double ? 'À cuisiner' : ''}</span></div>${Object.keys(r.i).map(a => `<div class="op trois"><span class="n">${ING[a][0].replace(' (préparé nature)', '')}</span><span>${fq(a, r.i[a] * f * garde(d, o.s, a))}</span><span>${nb > 1 || double ? fq(a, enTout(a)) : ''}</span></div>`).join('')}</div>
    <div class="note serre">Viandes, poissons, pâtes et riz se pèsent crus${nb > 1 || double ? `. « À cuisiner » : ${plur(nb, 'personne')}${double ? ', midi de demain compris' : ''}` : ''}.</div>
    <ol class="pas">${r.pas.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="boutons pile">${d ? btn('CHANGER CE PLAT', 'changer', `data-d="${d}" data-s="${o.s}"`, 'plein') : btn('METTRE DANS MES MENUS', 'placer', `data-v="${r.id}"`, 'plein')}<div class="boutons">${btn(S.aime[r.id] ? '♥ J’ADORE' : 'J’ADORE', 'aime', `data-v="${r.id}"`, S.aime[r.id] ? 'plein' : '')}${btn(S.ban[r.id] ? 'LE REMETTRE' : 'NE PLUS ME LE PROPOSER', 'ban', `data-v="${r.id}"`, 'gris')}</div>${d && d <= auj() ? btn('J’AI MANGÉ AUTRE CHOSE', 'ecart', `data-d="${d}" data-s="${o.s}"`) : ''}${d && o.s === 4 ? btn('EN FAIRE MON REPAS LIBRE', 'libre', `data-d="${d}"`, 'gris') : ''}${r.tags.includes('moi') ? btn('SUPPRIMER MON PLAT', 'monplat-x', `data-v="${r.id}"`, 'gris') : ''}</div>`;
  },
  changer: o => { const m = repas(o.d, o.s), l = autresPlats(o.d, o.s, o.p); return `${tete('Autre idée')}<div class="intro">À la place de « ${esc(nomRepas(m))} », ${fd(o.d)}, ${MOM[o.s].toLowerCase()}.</div><div class="cartes">${l.map(r => { const e = m.r ? prixPart(r) - prixPart(m.r) : 0; return `<button class="alt" data-a="poser" data-v="${r.id}"><span class="n">${esc(r.nom)}</span><span class="petit">${n0(r.k * part())} kcal, ${n0(r.p * part())} g de protéines, ${r.min} min</span><span class="petit">${!m.r || Math.abs(e) < .25 ? 'même budget' : e > 0 ? 'environ ' + eur(e) + ' de plus par part' : 'environ ' + eur(-e) + ' de moins par part'}</span></button>`; }).join('') || '<div class="vide">Plus d’autre idée avec tes choix actuels.</div>'}</div><div class="boutons pile">${btn('3 AUTRES IDÉES', 'encore')}${btn('CHOISIR DANS TOUTES LES RECETTES', 'choisir', '', 'gris')}</div>`; },
  envies: () => {
    const q = V.q, l = q.lun; const e = `<div class="etapes">${q.p} sur 3</div>`; const t = `${tete('Mes envies')}<div class="devise">Semaine du ${semTexte(l)}</div>`;
    if (q.p === 1) return `${t}<div class="intro">Qu’est-ce qui te ferait plaisir ? Touche tout ce qui te tente.</div>${chips(ENVIES, q.envies, 'q-envie')}${champ('Un plat précis', 'precis', q.precis, { ph: 'par exemple un burger' })}<div class="boutons pile">${btn('CONTINUER', 'q-suite', '', 'plein')}</div>${e}`;
    if (q.p === 2) return `${t}<div class="intro">Et ce que tu ne veux pas voir cette semaine ?</div>${chips(REFUS.map(x => [x[0], x[1]]), q.non, 'q-non')}<div class="boutons pile">${btn('CONTINUER', 'q-suite', '', 'plein')}${btn('RETOUR', 'q-retour', '', 'gris')}</div>${e}`;
    const note = (k, n, a, b) => `<div class="echelle"><div class="n">${n}</div><div class="cinq">${[1, 2, 3, 4, 5].map(x => `<button class="${q[k] === x ? 'on' : ''}" data-a="q-note" data-c="${k}" data-v="${x}">${x}</button>`).join('')}</div><div class="bouts"><span>${a}</span><span>${b}</span></div></div>`;
    return `${t}<div class="etiquette">Le temps de cuisiner</div>${chips([['vite', 'Très peu'], ['normal', 'Normal'], ['long', 'J’ai le temps']], [q.temps], 'q-temps')}
    ${note('energie', 'Mon énergie ces derniers jours', 'à plat', 'en pleine forme')}${note('faim', 'Ma faim entre les repas', 'jamais', 'tout le temps')}${note('moral', 'Mon moral', 'bas', 'très bon')}
    <div class="boutons pile">${btn('CRÉER MA SEMAINE', 'q-creer', '', 'plein')}${btn('RETOUR', 'q-retour', '', 'gris')}</div><div class="note">Des vacances, un restaurant ou des invités ? Note‑les dans le calendrier, tes menus s’adaptent.</div>${e}`;
  },
  bilan: o => { const q = S.quest[o.l] || {}; const rit = (q.energie && q.energie <= 2 ? ['dodo', 'marche', 'lumiere', 'pas'] : q.moral && q.moral <= 2 ? ['souffle', 'lumiere', 'moment', 'fiere'] : []).find(x => !S.rituels.includes(x)); const R = rit && RITUELS.find(x => x[0] === rit);
    return `${tete('Ta semaine est prête')}<div class="devise">Du ${semTexte(o.l)}</div><div class="carte"><div class="in"><div class="label">LE TOUT, ENVIRON</div><div class="montant">${n0(totalSem(o.l))}<span class="u">€</span></div><div class="sous">pour ${plur(S.nb, 'personne')}, repas libre compris</div></div></div>
    <div class="liste">${o.t.map(x => `<div class="op"><span class="n">${esc(x)}</span></div>`).join('')}</div>
    ${q.faim >= 4 ? `<div class="note serre">Tu as souvent faim. On peut ajouter 100 kcal par jour, tu restes dans ton plan.</div><div class="boutons">${btn('AJOUTER 100 KCAL', 'plus100', `data-v="${o.l}"`)}</div>` : ''}
    ${R ? `<div class="note serre">Pour ta forme cette semaine, un petit rituel : ${R[1].toLowerCase()}.</div><div class="boutons">${btn('AJOUTER CE RITUEL', 'rituel-plus', `data-v="${rit}"`)}</div>` : ''}
    <div class="boutons pile">${btn('VOIR MES MENUS', 'voir-sem', `data-v="${o.l}"`, 'plein')}${btn('VOIR MES COURSES', 'voir-courses', `data-v="${o.l}"`, 'gris')}</div>`; },
  pesee: o => { const p = S.pesees.find(x => x.d === o.d); return `${tete('Ma pesée')}<div class="intro">Le matin, avant de manger, en tenue légère.</div><div class="gros"><input data-c="kg" inputmode="decimal" placeholder="${n1(poids() || 80)}" value="${p ? n1(p.kg) : ''}" aria-label="Poids en kilos"><span>kg</span></div>${champ('Le', 'd', o.d || auj(), { type: 'date' })}${champ('Tour de taille, si tu veux', 'tt', p && p.tt ? n1(p.tt) : '', { num: 1, ph: 'cm' })}<div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'pesee-ok', '', 'plein')}${p ? btn('SUPPRIMER', 'pesee-x', `data-v="${p.d}"`, 'gris') : ''}</div>`; },
  bravo: o => `${tete('Bravo')}<div class="carte"><div class="in"><div class="label">PALIER ATTEINT</div><div class="montant">${o.kg}<span class="u">kg</span></div><div class="sous">Tu l’as fait, à ta façon.</div></div></div><div class="intro">${S.recomp[o.kg] ? 'Ta récompense t’attend : ' + esc(S.recomp[o.kg]) + '.' : 'Offre-toi quelque chose de beau, tu l’as mérité.'}</div><div class="boutons pile">${btn('MERCI', 'fermer', '', 'plein')}</div>`,
  palier: o => `${tete('Palier de ' + o.v + ' kg')}<div class="intro">Que t’offriras-tu en arrivant ici ? Un soin, un parfum, une journée à deux. Pas forcément cher, juste à toi.</div>${champ('Ma récompense', 'rec', S.recomp[o.v], { ph: 'à toi de choisir' })}<div class="boutons pile">${btn('ENREGISTRER', 'palier-ok', '', 'plein')}</div>`,
  jour: o => `${tete(Maj(fd(o.d)))}${periodes(o.d).map(p => `<div class="devise">${nomPeriode(p)}</div>`).join('')}${o.d <= auj() ? bilanJour(o.d) : ''}<div class="liste">${S.plan[o.d] ? [0, 1, 2, 3, 4].map(s => lignePlat(o.d, s, o.d <= auj())).join('') + lignesPlus(o.d) : lignesPlus(o.d) + `<div class="vide">${enPause(o.d) ? 'Vacances, les menus sont en pause.' : o.d < S.debut ? 'Avant ton premier jour.' : 'Les menus de cette semaine arrivent bientôt.'}</div>`}</div>${S.plan[o.d] ? (() => { const [k, p] = totalJour(o.d), [g, fb] = fibresJour(o.d); return `<div class="note serre">Prévu : ${n0(Math.round(k / 10) * 10)} kcal, ${n0(p)} g de protéines, ${n0(g)} g de glucides et ${n0(fb)} g de fibres.</div>`; })() : ''}${legerDe(o.d) ? `<div class="note serre bx">Un peu plus léger : environ ${n0(r10(legerDe(o.d).k))} kcal de moins, sur les féculents.</div>${o.d >= auj() ? `<div class="boutons">${btn('REPRENDRE MES PORTIONS', 'leger-x', `data-d="${o.d}"`, 'gris')}</div>` : ''}` : ''}<div class="boutons pile">${o.d <= auj() ? btn('J’AI MANGÉ AUTRE CHOSE', 'ecart', `data-d="${o.d}"`, 'plein') : ''}${btn('MARQUER CE JOUR', 'periode', `data-d="${o.d}"`)}${S.plan[o.d] ? btn('VOIR TOUTE LA SEMAINE', 'voir-sem', `data-v="${lundi(o.d)}"`, 'gris') : ''}</div>`,
  periode: () => { const p = V.p; return `${tete(p.id ? 'Ma période' : 'Nouvelle période')}${chips(Object.entries(TYPEP), [p.type], 'p-type')}<div class="intro">${{ vacances: 'Les menus et les courses se mettent en pause.', dehors: 'Le repas sort du plan et des courses.', seule: 'Les courses comptent 1 seule personne.', invites: 'Les courses comptent tes invités.' }[p.type]}</div>
    ${champ('Nom', 'nom', p.nom, { ph: { vacances: 'Vacances de Carnaval', dehors: 'Anniversaire', seule: '', invites: 'Souper en famille' }[p.type] })}${champ('Du', 'du', p.du, { type: 'date' })}${champ('Au', 'au', p.au, { type: 'date' })}
    ${p.type === 'invites' ? champ('Nombre d’invités', 'n', p.n || 2, { num: 1 }) : ''}${p.type === 'dehors' || p.type === 'invites' ? `<div class="etiquette">Quel repas</div>${chips([['2', 'Midi'], ['4', 'Soir']], (p.rep || [4]).map(String), 'p-rep')}` : ''}
    <div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'periode-ok', '', 'plein')}${p.id ? btn('SUPPRIMER', 'periode-x', '', 'gris') : ''}</div>`; },
  article: o => { const y = courses(V.semC).lignes.find(x => x.a === o.v); if (!y) return tete('Article'); return `${tete(ING[o.v][0].replace(' (préparé nature)', ''))}<div class="quatre deux"><div><b>${fachat(o.v, y.q)}</b><span>il t’en faut</span></div><div><b>${y.deja ? 'déjà là' : eur(y.prix)}</b><span>${y.deja ? '' : textePaquets(y)}</span></div></div>
    <div class="liste"><div class="entete"><span>Pour ces repas</span></div>${y.u.map(u => `<div class="op"><div><div class="n">${esc(u[2])}</div><div class="petit">${Maj(fd(u[0]))}, ${MOM[u[1]].toLowerCase()}</div></div></div>`).join('')}</div>
    ${y.deja ? '' : champ('Le vrai prix payé', 'prix', '', { num: 1, chiffre: 1, ph: eur(y.prix) })}<div class="boutons pile">${y.deja ? '' : btn('CORRIGER LE PRIX', 'prix-ok', `data-v="${o.v}"`, 'plein')}${btn(y.deja ? 'JE DOIS EN ACHETER' : 'J’EN AI DÉJÀ', 'deja', `data-v="${o.v}"`)}<a class="btn gris" href="https://www.delhaize.be/fr/shop/search?q=${encodeURIComponent(ING[o.v][0].replace(/ \(.*/, ''))}" target="_blank" rel="noopener">VOIR CHEZ DELHAIZE</a></div>`; },
  ticket: () => `${tete('Mon ticket')}<div class="intro">Le total payé, pour savoir où en est ton budget du mois.</div><div class="gros"><input data-c="e" inputmode="decimal" placeholder="0" aria-label="Montant"><span>€</span></div>${champ('Le', 'd', auj(), { type: 'date' })}<div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'ticket-ok', '', 'plein')}</div>`,
  tickets: () => `${tete('Mes tickets')}<div class="liste">${S.tickets.map((t, i) => [t, i]).reverse().map(([t, i]) => `<div class="op"><span class="n">${Maj(fd(t.d))}</span><div class="droite"><span class="chiffre">${eur(t.e)}</span><button class="x" data-a="ticket-x" data-v="${i}" aria-label="Supprimer">×</button></div></div>`).join('') || '<div class="vide">Pas encore de ticket noté.</div>'}</div><div class="boutons">${btn('NOTER MON TICKET', 'ticket', '', 'plein')}</div>`,
  rituels: () => `${tete('Mes rituels')}<div class="intro">Choisis-en 3 au plus, c’est comme ça qu’on les tient. Tu peux en changer chaque semaine.</div><div class="liste">${RITUELS.map(x => `<div class="op repas">${rond(S.rituels.includes(x[0]), 'rituel-choix', `data-v="${x[0]}"`)}<div class="txt" data-a="rituel-choix" data-v="${x[0]}"><div class="n">${x[1]}</div><div class="petit">${x[2]}</div></div></div>`).join('')}</div>`,
  rituel: o => { const x = RITUELS.find(y => y[0] === o.v); const n = Object.values(S.ritFait).filter(l => l.includes(o.v)).length; return `${tete(x[1])}<div class="intro grand">${x[2]}</div><div class="liste"><div class="entete"><span>Pourquoi</span></div><p class="texte">${x[3]}</p></div>${n ? `<div class="note">Tu l’as fait ${plur(n, 'fois', 'fois')}.</div>` : ''}`; },
  seance: () => `${tete('Ma séance')}<div class="intro">Environ 30 minutes chez toi, 2 fois par semaine. Repose-toi 1 minute entre les séries.</div><div class="liste">${SEANCE.map(e => `<div class="op"><div><div class="n">${e[0]}</div><div class="petit">${e[2]}</div></div><span class="chiffre">${e[1]}</span></div>`).join('')}</div><div class="note">Quand les 2 dernières répétitions deviennent faciles, ajoute du poids ou des répétitions. Une douleur dans une articulation : tu arrêtes l’exercice.</div><div class="boutons pile">${btn('SÉANCE FAITE', 'seance-faite', '', 'plein')}</div>`,
  victoire: () => `${tete('Une victoire')}<div class="intro">Quelque chose dont tu es contente, grand ou minuscule.</div>${champ('Ma victoire', 't', '', { ph: 'ce que la balance ne voit pas' })}<div class="boutons pile">${btn('ENREGISTRER', 'victoire-ok', '', 'plein')}</div>`,
  ecart: () => { const e = V.e, m = e.s < 5 && repas(e.d, e.s); return `${tete(e.id ? 'Mon écart' : 'J’ai mangé')}<div class="intro">Note-le simplement. Ça sert à comprendre, jamais à te juger.</div>
    ${e.m === 'saute' ? '' : `${e.a.length ? `<div class="liste">${e.a.map(ligneMange).join('')}<div id="e-total">${totalMange()}</div></div>` : ''}<label class="champ cherche"><input class="v g" id="aliment" placeholder="${e.a.length ? 'Ajouter un autre aliment' : 'Chercher ce que tu as mangé'}" value="${esc(V.er || '')}" autocomplete="off"></label><div id="l-aliments">${listeAliments()}</div><div class="boutons">${btn('PAS DANS LA LISTE', 'e-autre')}</div>`}
    <div class="etiquette">Quand</div>${chips(MOMENTS.map((x, i) => [String(i), x]), [String(e.s)], 'e-s')}${champ('Le', 'd', e.d, { type: 'date' })}
    ${m ? `<div class="etiquette">Prévu : ${esc(nomRepas(m))}</div>${chips([['place', 'À la place'], ['plus', 'En plus'], ['saute', 'Repas sauté']], [e.m], 'e-m')}` : ''}
    <div class="etiquette">Pourquoi, si tu veux</div>${chips(RAISONS, [e.r], 'e-r')}
    <div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'e-ok', '', 'plein')}${e.id ? btn('SUPPRIMER', 'e-x', '', 'gris') : ''}</div><div class="note">Les calories sont une estimation, pour voir la tendance.</div>`; },
  alim: () => `${tete('Pas dans la liste')}${champ('C’était', 'an', V.er || '', { ph: 'le nom du plat' })}${champ('Calories en tout', 'at', '', { num: 1, ph: 'si tu les connais' })}
    <div class="etiquette">Ou à l’œil</div><div class="choix">${[[300, 'Petite assiette'], [600, 'Assiette normale'], [900, 'Grosse assiette']].map(([v, t]) => `<button class="btn gris" data-a="al-oeil" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="etiquette">Ou avec l’étiquette du produit</div>${champ('Calories pour 100 g', 'ak', '', { num: 1, ph: 'kcal' })}${champ('Quantité mangée', 'ag', '', { num: 1, ph: 'en g' })}
    <div class="erreur" id="err"></div><div class="boutons pile">${btn('AJOUTER', 'al-ok', '', 'plein')}</div><div class="note">Tu le retrouveras dans la recherche la prochaine fois.</div>`,
  adapter: () => {
    const { e, r, on } = V.ad, p = r10(kcalPrevu(e.d, e.s)), s = r10(r.sur), g = r10(r.sur / 7.7), gros = r.sur >= 150 && e.m !== 'saute';
    const TXT = {
      libre: x => ['C’était mon repas libre', `« ${esc(REC[x.id].nom)} » passe ${fd(x.f)} au soir. Rien à rattraper.${ecart(e.d, x.f) >= 2 && Object.keys(REC[x.id].i).some(a => ING[a][1] === 'V') ? ' Congèle la viande en attendant.' : ''}`],
      leger: x => [x.J.length > 1 ? `${x.J.length} jours un peu plus légers` : 'Un jour un peu plus léger', `Environ ${n0(r10(x.J.reduce((t, j) => t + j.k, 0) / x.J.length))} kcal de moins ${x.J.length > 1 ? `par jour, entre ${fd(x.J[0].d)} et ${fd(x.J[x.J.length - 1].d)}` : fd(x.J[0].d)}. Seulement un peu moins de riz, de pâtes, de pommes de terre ou de pain.${x.tout ? '' : ' Le reste, on le laisse passer.'}`],
      reste: x => [`${Maj(fd(x.dem))}, midi à cuisiner`, `C’était un reste de « ${esc(REC[x.id].nom)} ». Tu as déjà les ingrédients.`],
      plus: () => ['Un plan un peu moins serré', 'Plusieurs écarts en 2 semaines, c’est souvent un plan trop serré. 100 kcal de plus par jour peuvent t’aider à tenir.'],
    };
    return `${tete('On s’adapte')}<div class="devise">${Maj(fd(e.d))}, ${AUMOMENT[e.s]}</div>${gros ? `<div class="quatre trois-c"><div><b>${n0(e.k)}</b><span>kcal mangées</span></div><div><b>${e.m === 'plus' ? 0 : n0(p)}</b><span>prévues</span></div><div><b>${signe(s)}</b><span>d’écart</span></div></div><div class="intro">Sur la balance, cela pèse environ ${n0(g)} g. Si elle monte plus demain, c’est surtout de l’eau.</div>` : ''}
    <div class="liste">${r.l.map(x => { const [n, t] = TXT[x.t](x); return `<div class="op repas">${rond(on.includes(x.t), 'ad-choix', `data-v="${x.t}"`)}<div class="txt" data-a="ad-choix" data-v="${x.t}"><div class="n">${n}</div><div class="petit">${t}</div></div></div>`; }).join('')}</div>
    <div class="boutons pile">${btn('ADAPTER LA SUITE', 'ad-ok', '', 'plein')}${btn('LAISSER COMME PRÉVU', 'ad-non', '', 'gris')}</div>
    <div class="note">Aucun repas sauté, et jamais moins de 1 400 kcal prévues par jour. Les personnes souples avec leur plan craquent moins que celles qui se serrent la vis (Westenhoefer, 1999).</div>`;
  },
  journal: () => { const a = auj(), J = [...new Set([...joursPlan().filter(d => d <= a), ...S.ecarts.map(e => e.d)])].sort().reverse(), sem = [...new Set(J.map(lundi))];
    return `${tete('Mon journal')}${sem.map(l => { const b = bilanJournal(l, addJ(l, 6)); const lignes = J.filter(d => lundi(d) === l).map(d => { const ec = ecartsDu(d), rien = d < a ? pasNotes(d) : []; return ec.length || rien.length ? `<div class="op" data-a="jour" data-v="${d}"><div><div class="n">${Maj(fd(d))}</div>${ec.map(e => `<div class="petit">${ligneEcart(e)}</div>`).join('')}${rien.length ? `<div class="petit pale">${rien.length === 5 ? 'Rien de noté' : 'Pas noté : ' + rien.map(s => MOM[s].toLowerCase()).join(', ')}</div>` : ''}</div><span class="fleche">›</span></div>` : ''; }).join(''); return `<div class="jour"><div class="entete"><span>Semaine du ${semTexte(l)}</span><span class="v">${b.prevus ? `${b.suivis} sur ${b.prevus} suivis` : ''}</span></div>${lignes || `<div class="vide g">${b.prevus && b.suivis === b.prevus ? 'Semaine suivie comme prévu. Bravo.' : 'Rien de noté pour l’instant.'}</div>`}</div>`; }).join('') || '<div class="vide">Ton journal commence avec ton premier repas coché.</div>'}<div class="boutons pile">${btn('+ CE QUE J’AI MANGÉ', 'ecart', '', 'plein')}${J.length ? btn('COPIER MON JOURNAL', 'copier-journal', '', 'gris') : ''}</div>`; },
  dur: o => { if (!o.v) return `${tete('Un jour difficile')}<div class="intro">Ça arrive à tout le monde. Qu’est-ce qui se passe ?</div><div class="liste">${DUR.map(x => `<div class="op" data-a="dur-voir" data-v="${x[0]}"><span class="n">${x[1]}</span><span class="fleche">›</span></div>`).join('')}</div>`;
    const x = DUR.find(y => y[0] === o.v); const d = auj(); if (o.v === 'cuisiner') { const l = liste('s', lundi(d)).filter(r => r.min <= 15).concat(liste('n', lundi(d)).filter(r => r.min <= 12)).slice(0, 5); return `${tete('En 15 minutes')}<div class="intro">Des repas presque sans cuisine. Choisis, c’est suffisant.</div><div class="liste">${l.map(r => `<div class="op" data-a="recette" data-v="${r.id}"><div><div class="n">${esc(r.nom)}</div><div class="petit">${r.min} minutes</div></div><span class="fleche">›</span></div>`).join('')}</div>`; }
    return `${tete(x[1])}<div class="textes">${x[2].split('|').map(p => `<p>${p}</p>`).join('')}</div><div class="boutons pile">${o.v === 'craque' ? btn('LE NOTER ET ADAPTER LA SUITE', 'ecart', '', 'plein') : ''}${btn('MERCI', 'fermer-tout', '', o.v === 'craque' ? 'gris' : 'plein')}</div>`; },
  placer: o => { const r = REC[o.v], ss = TYPE.map((t, i) => t === r.t ? i : -1).filter(i => i >= 0); const J = joursPlan().filter(d => d >= auj()).slice(0, 14); return `${tete('Quel jour ?')}<div class="intro">« ${esc(r.nom)} » prend la place du plat prévu.</div><div class="liste">${J.flatMap(d => ss.map(s => { const m = repas(d, s); return `<div class="op" data-a="placer-ok" data-d="${d}" data-s="${s}"><div><div class="n">${Maj(fd(d))}, ${MOM[s].toLowerCase()}</div><div class="petit">${esc(nomRepas(m))}</div></div><span class="fleche">›</span></div>`; })).join('')}</div>`; },
  choisir: () => `${tete('Toutes les recettes')}<label class="champ cherche"><input class="v g" id="cherche" placeholder="Chercher un plat ou un aliment" value="${esc(V.cherche)}" autocomplete="off"></label><div class="liste" id="l-recettes">${listeRecettes()}</div>`,
  monplat: () => { const p = V.mp; const i = {}; p.l.forEach(([a, g]) => { if (a && g) i[a] = (i[a] || 0) + g; }); const [k, pr] = valeurs(i); return `${tete('Mon plat')}${champ('Nom', 'nom', p.nom, { ph: 'le nom de ton plat' })}${chips([['m', 'Matin'], ['c', 'Collation'], ['n', 'Midi'], ['s', 'Soir']], [p.t], 'mp-type')}<div class="liste"><div class="entete"><span>Pour 1 personne, poids cru</span></div>${p.l.map(([a, g], n) => `<div class="op ing"><select data-mp="${n}" aria-label="Aliment"><option value="">Choisir un aliment</option>${Object.keys(ING).sort((x, y) => ING[x][0].localeCompare(ING[y][0], 'fr')).map(x => `<option value="${x}"${x === a ? ' selected' : ''}>${ING[x][0]}</option>`).join('')}</select><input inputmode="numeric" data-mg="${n}" value="${g || ''}" placeholder="g" aria-label="Grammes"></div>`).join('')}</div><div class="boutons">${btn('+ UN ALIMENT', 'mp-plus', '', 'gris')}</div>
    <div class="quatre trois-c"><div><b id="mp-k">${n0(k)}</b><span>kcal</span></div><div><b id="mp-p">${n0(pr)} g</b><span>protéines</span></div><div><b id="mp-e">${eur(prixPart({ i }))}</b><span>la part</span></div></div>${champ('Préparation', 'pas', p.pas, { ph: 'en quelques mots' })}<div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER MON PLAT', 'monplat-ok', '', 'plein')}</div>`; },
  reglages: () => `${tete('Réglages')}<div class="liste">${[['r-moi', 'Moi', `${S.taille} cm, ${S.age} ans, objectif ${n1(S.objectif)} kg`], ['r-budget', 'Budget et personnes', `${eur0(S.budget)} par mois pour ${plur(S.nb, 'personne')}`], ['r-gouts', 'Mes goûts', 'Ce que j’aime, ce que je n’aime jamais'], ['r-matin', 'Mon rituel du matin', S.matin.filter(Boolean).length ? S.matin.filter(Boolean).map(esc).join(', ') : 'Ce que je fais au réveil, dans l’ordre'], ['r-kcal', 'Mes portions', `${n0(kcalJour())} kcal par jour`]].map(x => `<div class="op" data-a="feuille" data-v="${x[0]}"><div><div class="n">${x[1]}</div><div class="petit">${x[2]}</div></div><span class="fleche">›</span></div>`).join('')}</div>
    ${section('Mes données')}<div class="note serre">Tout reste sur ce téléphone. Fais une sauvegarde de temps en temps.</div><div class="boutons">${btn('SAUVEGARDER', 'sauver')}${btn('RESTAURER', 'restaurer', '', 'gris')}</div><input type="file" id="fichier" accept=".json,application/json" hidden><div class="boutons">${btn('TOUT RECOMMENCER', 'effacer', '', 'gris')}</div><div class="note">Bonne Mine ${VERSION}. Prix de Delhaize du ${PRIX_DU}. Valeurs : étiquettes Delhaize et table Ciqual de l’Anses. L’appli accompagne ton suivi médical, elle ne le remplace pas.</div>`,
  'r-moi': () => `${tete('Moi')}${formMoi()}<div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'r-moi-ok', '', 'plein')}</div>`,
  'r-budget': () => `${tete('Budget et personnes')}${formBudget()}<div class="erreur" id="err"></div><div class="boutons pile">${btn('ENREGISTRER', 'r-budget-ok', '', 'plein')}</div><div class="note">Tes menus à venir seront refaits avec ce budget.</div>`,
  'r-gouts': () => `${tete('Mes goûts')}<div class="etiquette">Ce que j’aime</div>${chips(ENVIES, S.gouts, 'gout')}<div class="etiquette">Ce que je n’aime jamais</div>${chips(REFUS.map(x => [x[0], x[1]]), S.jamais, 'jamais')}<div class="note">C’est pris en compte pour les prochaines semaines créées.</div>${Object.keys(S.ban).length ? `<div class="liste"><div class="entete"><span>Plats retirés</span></div>${Object.keys(S.ban).filter(x => REC[x]).map(x => `<div class="op"><span class="n">${esc(REC[x].nom)}</span><button class="x" data-a="ban" data-v="${x}" aria-label="Remettre">×</button></div>`).join('')}</div>` : ''}`,
  'r-matin': () => `${tete('Mon matin')}<div class="intro">Ce que tu fais au réveil, dans l’ordre, avec 30 minutes entre chaque étape. Laisse vide ce qui ne te sert pas.</div>${champ('Au réveil', 'a0', S.matin[0], {})}${champ('30 minutes après', 'a1', S.matin[1], {})}${champ('Encore 30 min après', 'a2', S.matin[2], {})}<div class="boutons pile">${btn('ENREGISTRER', 'r-matin-ok', '', 'plein')}</div>`,
  'r-kcal': () => `${tete('Mes portions')}<div class="carte"><div class="in"><div class="label">PAR JOUR</div><div class="montant">${n0(kcalJour())}<span class="u">kcal</span></div><div class="sous">calculées avec ta taille, ton âge et ton poids</div></div></div><div class="boutons haut">${btn('UN PEU MOINS', 'kcal', 'data-v="-50"', 'gris')}${btn('UN PEU PLUS', 'kcal', 'data-v="50"', 'gris')}</div><div class="note">L’appli ne descend jamais sous 1 400 kcal. Les quantités des recettes et des courses suivent.</div>`,
};
const formMoi = () => `${champ('Prénom', 'prenom', S.prenom, { ph: 'ton prénom' })}${champ('Taille', 'taille', S.taille || '', { num: 1, ph: 'en cm' })}${champ('Âge', 'age', S.age || '', { num: 1, ph: 'ans' })}${S.pesees.length ? '' : champ('Poids aujourd’hui', 'kg', '', { num: 1, ph: 'en kg' })}${champ('Mon objectif', 'objectif', S.objectif || '', { num: 1, ph: 'en kg' })}`;
const formBudget = () => `${champ('Budget du mois, en €', 'budget', S.budget, { num: 1 })}${champ('Repas libre, en € par semaine', 'libreEuro', S.libreEuro, { num: 1 })}${champ('Nombre de personnes', 'nb', S.nb, { num: 1 })}${champ('Je commence le', 'debut', S.debut, { type: 'date' })}<div class="etiquette">La faim de l’autre personne</div>${chips([['0', 'Comme moi'], ['1', 'Plus grande']], [String(S.grand)], 'grand')}<div class="etiquette">Les repas que nous partageons</div>${chips(MOM.map((m, i) => [String(i), m]), S.partage.map((x, i) => x ? String(i) : '').filter(Boolean), 'partage')}`;

/* ---------- Mise en route ---------- */
const pDepart = () => {
  if (V.dep === 0 || V.attente) return `<div class="page depart"><div class="attente"><div class="script">Bonne Mine</div><div class="devise">Je prépare tes menus…</div></div></div>`;
  const e = `<div class="etapes">${V.dep} sur 3</div>`;
  if (V.dep === 1) return `<div class="page depart"><div class="marque haut">BONNE MINE</div><div class="tete"><div class="script">Bienvenue</div></div><div class="intro">3 petites questions, et tes menus sont prêts. Tout reste sur ton téléphone.</div>${formMoi()}<div class="erreur" id="err"></div><div class="boutons pile">${btn('CONTINUER', 'dep-1', '', 'plein')}<button class="lien" data-a="restaurer">J’ai déjà une sauvegarde</button></div><input type="file" id="fichier" accept=".json,application/json" hidden>${e}</div>`;
  if (V.dep === 2) return `<div class="page depart"><div class="tete"><div class="script">Notre table</div></div>${formBudget()}<div class="erreur" id="err"></div><div class="boutons pile">${btn('CONTINUER', 'dep-2', '', 'plein')}${btn('RETOUR', 'dep-r', '', 'gris')}</div>${e}</div>`;
  return `<div class="page depart"><div class="tete"><div class="script">Mes goûts</div></div><div class="etiquette">Ce que j’aime</div>${chips(ENVIES, S.gouts, 'gout')}<div class="etiquette">Ce que je n’aime jamais</div>${chips(REFUS.map(x => [x[0], x[1]]), S.jamais, 'jamais')}<div class="boutons pile">${btn('PRÉPARER MES MENUS', 'dep-3', '', 'plein')}${btn('RETOUR', 'dep-r', '', 'gris')}</div>${e}</div>`;
};

/* ---------- Affichage ---------- */
const PAGES = { accueil: pAccueil, menus: pMenus, courses: pCourses, recettes: pRecettes, suivi: pSuivi };
const rendre = haut => {
  const y = scrollY; document.body.classList.toggle('sans-onglets', !S.pret);
  $('#app').innerHTML = fin(S.pret ? PAGES[V.onglet]() : pDepart());
  $('#tabs').innerHTML = S.pret ? ONGLETS.map(([v, t]) => `<button class="tab${V.onglet === v ? ' actif' : ''}" data-a="aller" data-v="${v}">${t}</button>`).join('') : ''; $('#tabs').hidden = !S.pret;
  if (haut) scrollTo(0, 0); else scrollTo(0, y); rendreF();
};
const rendreF = haut => {
  const e = $('#feuille'), o = V.f[V.f.length - 1]; document.body.classList.toggle('bloque', !!o); if (!o) { e.classList.remove('ouverte'); return; }
  const y = e.scrollTop; $('.feuille-in', e).innerHTML = fin(F[o.n](o)); e.classList.add('ouverte'); e.scrollTop = haut ? 0 : y;
};
const ouvrir = (n, o) => { V.f.push({ n, ...(o || {}) }); rendreF(true); };
const fermer = () => { const x = V.f.pop(); if (x && x.n === 'choisir') { V.choisir = null; V.cherche = ''; } rendre(); if (V.f.length) rendreF(true); };
const toutFermer = () => { V.f = []; V.choisir = null; rendre(); };
const val = c => { const e = $(`${V.f.length ? '#feuille' : '#app'} [data-c="${c}"]`); return e ? e.value.trim() : ''; };
const erreur = t => { const e = $(`${V.f.length ? '#feuille' : '#app'} #err`); if (e) e.textContent = t; return false; };
const bascule = (l, v) => { const i = l.indexOf(v); if (i < 0) l.push(v); else l.splice(i, 1); };
const plusTard = f => new Promise(r => setTimeout(() => { f(); r(); }, 30));
/* Crée les semaines qui manquent, une par une, pour ne pas bloquer l'écran */
const completer = async () => { for (const l of manquantes()) await plusTard(() => generer(l)); };
const refaireAvenir = async () => { const a = auj(); const l = [...new Set(joursPlan().filter(d => d > a).map(lundi))]; for (const x of l) for (let i = 0; i < 7; i++) if (addJ(x, i) > a) delete S.plan[addJ(x, i)]; for (const x of l) await plusTard(() => generer(x)); await completer(); };

const lireMoi = () => {
  const t = lire(val('taille')), a = lire(val('age')), o = lire(val('objectif')), k = S.pesees.length ? poids() : lire(val('kg'));
  if (t < 120 || t > 220) return erreur('Ta taille en centimètres, par exemple 165.'); if (a < 18 || a > 99) return erreur('L’appli est faite pour les adultes de 18 ans et plus.');
  if (k < 35 || k > 300) return erreur('Ton poids en kilos.'); const min = Math.ceil(20 * (t / 100) ** 2); if (o < min) return erreur(`Pour ta taille, l’appli ne descend pas sous ${min} kg. Choisis un objectif plus doux.`); if (o >= k) return erreur('Ton objectif est au-dessus de ton poids actuel.');
  Object.assign(S, { prenom: val('prenom'), taille: t, age: a, objectif: o }); if (!S.pesees.length) S.pesees.push({ d: auj(), kg: k }); S.kcal = besoin(poids()); return true;
};
const lireBudget = () => {
  const b = lire(val('budget')), n = Math.round(lire(val('nb'))), d = val('debut'), l = lire(val('libreEuro')); if (b < 100) return erreur('Un budget d’au moins 100 € par mois.'); if (n < 1 || n > 6) return erreur('Entre 1 et 6 personnes.'); if (!d) return erreur('Choisis ta date de début.');
  Object.assign(S, { budget: b, nb: n, debut: d, libreEuro: l }); return true;
};
const verifKcal = () => { const b = besoin(poids()); if (Math.abs(b - S.kcal) >= 50) { S.kcal = b; garder(); return true; } return false; };

/* ---------- Gestes ---------- */
const A = {
  aller: e => { V.onglet = e.v; V.toutes = false; rendre(true); }, fermer, 'fermer-tout': toutFermer, reglages: () => ouvrir('reglages'), feuille: e => ouvrir(e.v),
  vue: e => { V.vue = e.v; rendre(true); }, 'aller-cal': () => { V.f = []; V.onglet = 'menus'; V.vue = 'calendrier'; rendre(true); },
  'sem-moins': () => { V.sem = bornerSem(addJ(V.sem, -7)); rendre(true); }, 'sem-plus': () => { V.sem = bornerSem(addJ(V.sem, 7)); rendre(true); },
  'semc-moins': () => { V.semC = bornerSem(addJ(V.semC, -7)); rendre(true); }, 'semc-plus': () => { V.semC = bornerSem(addJ(V.semC, 7)); rendre(true); },
  'mois-moins': () => { const d = dt(V.mois + '-01'); d.setMonth(d.getMonth() - 1); V.mois = iso(d).slice(0, 7); rendre(); }, 'mois-plus': () => { const d = dt(V.mois + '-01'); d.setMonth(d.getMonth() + 1); V.mois = iso(d).slice(0, 7); rendre(); },
  saut: e => { const x = $('#j-' + e.v); if (x) scrollTo({ top: x.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); },
  jour: e => ouvrir('jour', { d: e.v }), plat: e => ouvrir('plat', { d: e.d, s: +e.s }), recette: e => ouvrir('plat', { id: e.v }),
  cocher: e => { const l = S.fait[e.d] ??= [0, 0, 0, 0, 0]; l[e.s] = l[e.s] ? 0 : 1; garder(); rendre(); if (l.filter(Boolean).length === 5) message('Journée complète. Bravo à toi.'); },
  matin: e => { const l = S.matinFait[auj()] ??= [0, 0, 0]; l[e.v] = l[e.v] ? 0 : 1; garder(); rendre(); },
  rituel: e => { bascule(S.ritFait[auj()] ??= [], e.v); garder(); rendre(); }, 'rituel-voir': e => ouvrir('rituel', { v: e.v }), rituels: () => ouvrir('rituels'),
  'rituel-choix': e => { if (!S.rituels.includes(e.v) && S.rituels.length >= 3) return message('3 au plus. Retires-en 1 d’abord.'); bascule(S.rituels, e.v); garder(); rendre(); },
  'rituel-plus': e => { if (S.rituels.length >= 3) S.rituels.pop(); S.rituels.unshift(e.v); garder(); rendreF(); message('C’est ajouté à ton accueil.'); },
  aime: e => { if (S.aime[e.v]) delete S.aime[e.v]; else { S.aime[e.v] = 1; delete S.ban[e.v]; } garder(); rendre(); },
  ban: e => { if (S.ban[e.v]) { delete S.ban[e.v]; garder(); rendre(); return; } S.ban[e.v] = 1; delete S.aime[e.v]; const a = auj(); joursPlan().filter(d => d >= a).forEach(d => [0, 1, 2, 3, 4].forEach(s => { if (S.plan[d][s] === e.v) poser(d, s, remplir(d, s)); })); garder(); V.f = V.f.filter(x => x.n !== 'plat'); rendre(); message('C’est noté, il ne reviendra plus.'); },
  changer: e => ouvrir('changer', { d: e.d, s: +e.s, p: 0 }), encore: () => { V.f[V.f.length - 1].p++; rendreF(true); },
  poser: e => { const o = V.f.find(x => x.n === 'changer'); poser(o.d, o.s, e.v); V.f = V.f.filter(x => x.n !== 'changer' && x.n !== 'plat' && x.n !== 'choisir'); V.choisir = null; rendre(); message('C’est changé, tes courses aussi.'); },
  choisir: () => { const o = V.f[V.f.length - 1]; V.choisir = o; V.filtre = TYPE[o.s]; V.cherche = ''; ouvrir('choisir'); }, prendre: e => A.poser(e),
  libre: e => { rendreLibre(e.d); V.f = V.f.filter(x => x.n !== 'plat'); rendre(); message('Repas libre ce soir-là.'); },
  placer: e => ouvrir('placer', { v: e.v }), 'placer-ok': e => { const o = V.f[V.f.length - 1]; poser(e.d, +e.s, o.v); V.f = []; rendre(); message('C’est dans tes menus.'); },
  refaire: () => demander('Refaire toute la semaine du ' + semTexte(V.sem) + ' ? Les plats que tu as choisis changeront aussi.', 'REFAIRE', async () => { V.attente = 1; message('Je prépare ta semaine…'); await plusTard(() => generer(V.sem)); V.attente = 0; rendre(true); message('Nouvelle semaine prête.'); }),
  envies: e => { const l = e.v || semQuest() || (V.sem ??= semCourante()); const q = S.quest[l] || {}; const der = S.quest[Object.keys(S.quest).sort().pop()] || {}; V.q = { lun: l, p: 1, envies: [...(q.envies || [])], non: [...(q.non || der.non || [])], precis: q.precis || '', temps: q.temps || der.temps || 'normal', energie: q.energie || 0, faim: q.faim || 0, moral: q.moral || 0 }; V.f = []; ouvrir('envies'); },
  'q-envie': e => { V.q.precis = val('precis'); bascule(V.q.envies, e.v); rendreF(); }, 'q-non': e => { bascule(V.q.non, e.v); rendreF(); }, 'q-temps': e => { V.q.temps = e.v; rendreF(); }, 'q-note': e => { V.q[e.c] = +e.v; rendreF(); },
  'q-suite': () => { if (V.q.p === 1) V.q.precis = val('precis'); V.q.p++; rendreF(true); }, 'q-retour': () => { V.q.p--; rendreF(true); },
  'q-creer': async () => {
    const { lun, p, ...q } = V.q; S.quest[lun] = { ...q, le: auj() }; const t = []; message('Je prépare ta semaine…'); await plusTard(() => generer(lun));
    const ids = new Set(); for (let i = 0; i < 7; i++) (S.plan[addJ(lun, i)] || []).forEach(x => REC[x] && ids.add(x)); const R = [...ids].map(x => REC[x]);
    const min1 = x => x.charAt(0).toLowerCase() + x.slice(1), mot = v => ENVIES.find(x => x[0] === v)[1], par = new Map(), rate = [];
    q.envies.forEach(v => { const n = R.filter(r => r.tags.includes(v)).sort((x, y) => 'snmc'.indexOf(x.t) - 'snmc'.indexOf(y.t)); if (!n.length) return rate.push(mot(v).toLowerCase()); const r = n.find(x => !par.has(x)) || n[0]; par.set(r, [...(par.get(r) || []), mot(v)]); });
    if (q.precis) { const r = chercher(q.precis); if (r && ids.has(r.id)) { par.delete(r); t.push('Ton envie : ' + min1(r.nom)); } else if (r) t.push('« ' + q.precis + ' » ne tenait pas cette semaine. Tu peux le mettre toi-même depuis Recettes.'); else { if (!S.idees.includes(q.precis)) S.idees.push(q.precis); t.push('« ' + q.precis + ' » n’est pas encore dans tes recettes. Je le garde dans tes idées.'); } }
    par.forEach((v, r) => t.push(v.join(', ') + ' : ' + min1(r.nom))); if (rate.length) t.push('Pas possible avec tes choix cette semaine : ' + rate.join(', ') + '.');
    if (!t.length) t.push('Une semaine équilibrée, dans ton budget.'); await completer(); garder(); V.sem = V.semC = lun; V.f = []; rendre(); ouvrir('bilan', { l: lun, t });
  },
  plus100: e => { S.ajust += 100; garder(); rendreF(); message('C’est fait, tes portions suivent.'); e.b.remove(); },
  'voir-sem': e => { V.sem = e.v; V.vue = 'semaine'; V.onglet = 'menus'; V.f = []; rendre(true); }, 'voir-courses': e => { V.semC = e.v; V.onglet = 'courses'; V.f = []; rendre(true); },
  pesee: e => ouvrir('pesee', { d: e.v || '' }),
  'pesee-ok': () => {
    const kg = lire(val('kg')), d = val('d'), tt = lire(val('tt')); if (kg < 35 || kg > 300) return erreur('Écris ton poids en kilos, par exemple 97,4.'); if (!d || d > auj()) return erreur('Choisis une date passée ou aujourd’hui.');
    const av = poids(), pa = paliers().filter(x => !x.le).map(x => x.kg); const w = S.pesees.find(x => x.d === d); if (w) { w.kg = kg; w.tt = tt || undefined; } else S.pesees.push({ d, kg, ...(tt ? { tt } : {}) }); garder(); V.f = [];
    const g = paliers().filter(x => x.le && pa.includes(x.kg)).pop(); const ch = g && verifKcal(); rendre(); if (g) return ouvrir('bravo', { kg: g.kg }); message(poidsTries().length < 2 ? 'Ton point de départ est noté.' : poids() < av ? 'C’est noté. Tu avances.' : 'C’est noté. On regarde la tendance, pas un seul matin.');
  },
  'pesee-x': e => demander('Supprimer cette pesée ?', 'SUPPRIMER', () => { S.pesees = S.pesees.filter(x => x.d !== e.v); garder(); toutFermer(); }), toutes: () => { V.toutes = true; rendre(); },
  palier: e => ouvrir('palier', { v: +e.v }), 'palier-ok': () => { const o = V.f[V.f.length - 1]; const t = val('rec'); if (t) S.recomp[o.v] = t; else delete S.recomp[o.v]; garder(); fermer(); },
  periode: e => { const p = e.v && S.periodes.find(x => x.id === e.v); const d = e.d || (auj() < S.debut ? S.debut : auj()); V.p = p ? { ...p } : { type: 'vacances', nom: '', du: d, au: d }; ouvrir('periode'); },
  'p-type': e => { lireP(); V.p.type = e.v; if (!V.p.id && e.v !== 'vacances') V.p.au = V.p.du; rendreF(); }, 'p-rep': e => { lireP(); V.p.rep = [...(V.p.rep || [4])]; bascule(V.p.rep, +e.v); if (!V.p.rep.length) V.p.rep = [4]; rendreF(); },
  'periode-ok': async () => { lireP(); const p = V.p; if (!p.du) return erreur('Choisis le premier jour.'); if (!p.au || p.au < p.du) p.au = p.du; if (ecart(p.du, p.au) > 120) return erreur('Une période de 4 mois au plus.'); const old = S.periodes.find(x => x.id === p.id); if (old) Object.assign(old, p); else { p.id = 'p' + Date.now(); S.periodes.push({ ...p }); } garder(); const du = old && V.pAv && V.pAv.du < p.du ? V.pAv.du : p.du; ajusterEntre(du, p.au); await completer(); V.f = V.f.filter(x => x.n !== 'periode' && x.n !== 'jour'); V.mois = p.du.slice(0, 7); rendre(); message('C’est noté, tes menus suivent.'); },
  'periode-x': () => { const p = S.periodes.find(x => x.id === V.p.id); S.periodes = S.periodes.filter(x => x !== p); garder(); ajusterEntre(p.du, p.au); completer().then(() => { toutFermer(); message('Période retirée, les menus reviennent.'); }); },
  panier: e => { const c = S.coche[V.semC] ??= {}; const d = (S.deja[V.semC] || {}); if (d[e.v]) { delete d[e.v]; } else if (c[e.v]) delete c[e.v]; else c[e.v] = 1; garder(); rendre(); },
  article: e => ouvrir('article', { v: e.v }), deja: e => { const d = S.deja[V.semC] ??= {}; if (d[e.v]) delete d[e.v]; else d[e.v] = 1; garder(); fermer(); },
  'prix-ok': e => { const p = lire(val('prix')); const y = courses(V.semC).lignes.find(x => x.a === e.v); if (!p || !y || !y.achat) return message('Écris le prix que tu as payé.'); S.prix[e.v] = Math.max(.2, Math.min(5, p / y.achat.c)); garder(); fermer(); message('Prix corrigé pour toutes tes semaines.'); },
  ticket: () => ouvrir('ticket'), tickets: () => ouvrir('tickets'), 'ticket-ok': () => { const e = lire(val('e')), d = val('d'); if (!e || !d) return erreur('Écris le montant payé.'); S.tickets.push({ d, e }); S.tickets.sort((x, y) => x.d < y.d ? -1 : 1); garder(); fermer(); message('Ticket noté.'); }, 'ticket-x': e => { S.tickets.splice(+e.v, 1); garder(); rendre(); },
  'copier-liste': () => { const c = courses(V.semC), co = S.coche[V.semC] || {}; const t = Object.keys(RAYONS).map(R => { const x = c.lignes.filter(y => y.achat && ING[y.a][1] === R && !co[y.a]); return x.length ? RAYONS[R] + '\n' + x.map(y => '- ' + ING[y.a][0] + ' : ' + textePaquets(y)).join('\n') : ''; }).filter(Boolean).join('\n\n'); copier('Courses du ' + semTexte(V.semC) + '\n\n' + t); },
  'copier-idees': () => copier('Mes idées de plats pour Bonne Mine :\n' + S.idees.map(x => '- ' + x).join('\n')), 'idee-x': e => { S.idees.splice(+e.v, 1); garder(); rendre(); },
  filtre: e => { V.filtre = e.v; V.cherche = ''; rendre(); }, monplat: () => { V.mp = { nom: '', t: 's', pas: '', l: [['', 0], ['', 0], ['', 0]] }; ouvrir('monplat'); }, 'mp-type': e => { lireMp(); V.mp.t = e.v; rendreF(); }, 'mp-plus': () => { lireMp(); V.mp.l.push(['', 0]); rendreF(); },
  'monplat-ok': () => { lireMp(); const p = V.mp, i = {}; p.l.forEach(([a, g]) => { if (a && g) i[a] = (i[a] || 0) + g; }); if (!p.nom) return erreur('Donne un nom à ton plat.'); if (!Object.keys(i).length) return erreur('Ajoute au moins 1 aliment avec son poids.'); S.perso.push({ id: 'moi' + Date.now(), nom: p.nom, t: p.t, i, pas: [p.pas || 'À ta façon.'] }); relierPerso(); garder(); V.filtre = p.t; fermer(); message('Ton plat est dans tes recettes.'); },
  'monplat-x': e => demander('Supprimer ce plat ?', 'SUPPRIMER', () => { const a = auj(); joursPlan().filter(d => d >= a).forEach(d => [0, 1, 2, 3, 4].forEach(s => { if (S.plan[d][s] === e.v) { S.ban[e.v] = 1; poser(d, s, remplir(d, s)); } })); delete S.ban[e.v]; S.perso = S.perso.filter(p => p.id !== e.v); if (!joursPlan().some(d => S.plan[d].includes(e.v))) delete REC[e.v]; garder(); toutFermer(); }),
  jp: e => { V.jp = e.v; rendre(); }, journal: () => ouvrir('journal'),
  ecart: e => { const x = e.v && S.ecarts.find(y => y.id === e.v); const h = new Date().getHours() + new Date().getMinutes() / 60, d = e.d || auj(); const s = e.s !== undefined ? +e.s : d === auj() ? [10, 11.5, 14.5, 17.5, 21.5, 25].findIndex(y => h < y) : pasNotes(d)[0] ?? 5;
    V.er = ''; V.ef = null; V.e = x ? { ...x, a: x.a.map(y => ({ ...y })) } : { d, s, m: s < 5 && S.plan[d] ? 'place' : 'plus', a: [], c: [], r: '' }; ouvrir('ecart'); },
  'e-quoi': e => { lireE(); const i = V.e.a.findIndex(x => cleDe(x) === e.v); if (i >= 0) V.e.a.splice(i, 1); else { const h = habitudes().find(x => cleDe(x) === e.v), y = ENPLUS.find(x => x[0] === e.v); V.e.a.push(V.ef && V.ef !== 'moi' && y ? { i: e.v, g: y[3] } : h ? { ...h } : { i: e.v, g: y[3] }); } rendreF(); },
  'e-fam': e => { lireE(); V.ef = e.v; rendreF(); }, 'e-prendre': e => { lireE(); const x = { ...V.trouve[+e.v] }; if (!V.e.a.some(y => cleDe(y) === cleDe(x))) V.e.a.push(x); V.er = ''; rendreF(); },
  'e-plus': e => { lireE(); const x = V.e.a[+e.v], p = pasDe(x); x.g = Math.min(5000, Math.round((x.g + p) / 5) * 5); rendreF(); }, 'e-moins': e => { lireE(); const x = V.e.a[+e.v], p = pasDe(x); if (x.g <= p + 1) V.e.a.splice(+e.v, 1); else x.g = Math.max(5, Math.round((x.g - p) / 5) * 5); rendreF(); },
  'e-autre': () => { lireE(); ouvrir('alim'); }, 'al-oeil': e => { $('#feuille [data-c="at"]').value = e.v; $$('#feuille [data-a="al-oeil"]').forEach(b => { b.classList.toggle('plein', b === e.b); b.classList.toggle('gris', b !== e.b); }); },
  'al-ok': () => { const n = Maj(val('an')) || 'Autre chose', t = Math.min(5000, lire(val('at'))), k = Math.min(900, lire(val('ak'))), g = Math.min(5000, lire(val('ag'))); if (!t && !k) return erreur('Écris les calories, ou choisis une assiette à l’œil.'); if (!t && !g) return erreur('Écris combien de grammes tu as mangés.'); V.e.a.push(t ? { i: 'x', n, k: t, g: 100, u: 1 } : { i: 'x', n, k, g, q: g }); V.er = ''; fermer(); },
  'e-m': e => { lireE(); V.e.m = e.v; rendreF(); }, 'e-r': e => { lireE(); V.e.r = V.e.r === e.v ? '' : e.v; rendreF(); },
  'e-s': e => { lireE(); V.e.s = +e.v; if (V.e.s === 5) V.e.m = 'plus'; rendreF(); },
  'e-ok': () => { lireE(); const e = V.e; if (!e.d || e.d > auj()) return erreur('Choisis aujourd’hui ou un jour passé.'); if (e.s === 5 || !S.plan[e.d]) e.m = 'plus'; if (e.m === 'saute') e.a = []; else if (!e.a.length) return erreur('Choisis ce que tu as mangé.');
    e.t = texteEcart(e); e.k = kcalEcart(e); e.c = e.a.map(cleDe); if (e.id) retirerLeger(e.id); S.ecarts = S.ecarts.filter(x => x.id !== e.id && !(e.m !== 'plus' && x.m !== 'plus' && x.d === e.d && x.s === e.s)); if (!e.id) e.id = 'e' + Date.now() + Math.floor(Math.random() * 1000); S.ecarts.push(e); S.ecarts.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.s - y.s); if (e.m !== 'plus' && S.fait[e.d]) S.fait[e.d][e.s] = 0;
    garder(); V.f = V.f.filter(x => !['ecart', 'plat', 'dur'].includes(x.n)); const r = adaptations(e); rendre();
    if (r.l.length) { V.ad = { e, r, on: r.l.map(x => x.t).filter(t => t !== 'plus' && !(t === 'leger' && r.l.some(x => x.t === 'libre'))) }; return ouvrir('adapter'); }
    message(e.r === 'stop' ? 'C’est noté. Rien à rattraper, sois douce avec toi.' : dansLePlan(e) ? 'C’est noté. C’était prévu, rien à changer.' : e.m === 'saute' ? 'C’est noté. Mange normalement au prochain repas.' : S.plan[e.d] && r.sur < 150 ? 'C’est noté. Rien à changer pour la suite.' : 'C’est noté. On reprend au repas suivant.'); },
  'ad-choix': e => { const o = V.ad.on; bascule(o, e.v); if (o.includes(e.v) && (e.v === 'libre' || e.v === 'leger')) V.ad.on = o.filter(t => t !== (e.v === 'libre' ? 'leger' : 'libre')); rendreF(); },
  'ad-ok': () => { const { e, r, on } = V.ad; adapter(e, on, r.l); V.f = V.f.filter(x => x.n !== 'adapter'); rendre(); message(on.length ? 'C’est adapté. Reprends simplement au prochain repas.' : 'Rien n’a changé. On reprend au prochain repas.'); },
  'ad-non': () => { V.f = V.f.filter(x => x.n !== 'adapter'); rendre(); message('C’est noté. On reprend au prochain repas.'); },
  'leger-x': e => { delete S.leger[e.d]; garder(); rendre(); message('Tes portions habituelles sont revenues.'); },
  'libre-jour': e => { jourLibre(+e.v); rendre(); message(`Ton repas libre passe le ${JOURS[(+e.v + 1) % 7]}.`); }, 'envie-plus': e => { A.envies({}); if (!V.q.envies.includes(e.v)) V.q.envies.push(e.v); rendreF(); },
  'semk-moins': () => { V.semK = addJ(V.semK, -7); rendre(); }, 'semk-plus': () => { V.semK = addJ(V.semK, 7); rendre(); },
  'e-x': () => { retirerLeger(V.e.id); S.ecarts = S.ecarts.filter(x => x.id !== V.e.id); garder(); fermer(); message('C’est effacé.'); },
  'copier-journal': () => { const a = auj(); const J = [...new Set([...joursPlan().filter(d => d <= a), ...S.ecarts.map(e => e.d)])].sort(); copier('Mon journal\n' + J.map(d => { const ec = ecartsDu(d), f = (S.fait[d] || []).filter(Boolean).length; return `${Maj(fd(d))} : ${S.plan[d] ? f + ' repas suivis sur 5' : 'pas de menu'}${ec.length ? '\n' + ec.map(e => `  - ${e.m === 'saute' ? 'Repas sauté' : e.t}, ${e.m === 'plus' ? 'en plus ' : ''}${AUMOMENT[e.s]}${e.k ? `, environ ${n0(e.k)} kcal` : ''}`).join('\n') : ''}`; }).join('\n')); },
  dur: () => ouvrir('dur'), 'dur-voir': e => ouvrir('dur', { v: e.v }), seance: () => ouvrir('seance'), 'seance-faite': () => { const a = auj(); if (S.seances.includes(a)) return message('Déjà notée pour aujourd’hui.'); S.seances.push(a); garder(); V.f = V.f.filter(x => x.n !== 'seance'); rendre(); message(semSeances() >= 2 ? '2 séances cette semaine. Magnifique.' : 'Séance notée. Ton corps te dit merci.'); },
  victoire: () => ouvrir('victoire'), 'victoire-ok': () => { const t = val('t'); if (!t) return; S.victoires.push({ d: auj(), t }); garder(); fermer(); },
  gout: e => { bascule(S.gouts, e.v); garder(); rendre(); }, jamais: e => { bascule(S.jamais, e.v); garder(); rendre(); }, grand: e => { garderForm(); S.grand = +e.v; garder(); rendre(); }, partage: e => { garderForm(); S.partage[+e.v] = S.partage[+e.v] ? 0 : 1; garder(); rendre(); },
  kcal: e => { const n = S.ajust + +e.v; if (S.kcal + n < 1400) return message('L’appli ne descend pas sous 1 400 kcal.'); if (n > 500) return; S.ajust = n; garder(); rendre(); },
  'r-moi-ok': () => { if (lireMoi()) { garder(); fermer(); message('C’est enregistré.'); } }, 'r-matin-ok': () => { S.matin = [val('a0'), val('a1'), val('a2')]; garder(); fermer(); },
  'r-budget-ok': async () => { if (!lireBudget()) return; garder(); message('Je refais tes menus à venir…'); Object.keys(S.plan).forEach(d => { if (d < S.debut && d >= auj()) delete S.plan[d]; }); await refaireAvenir(); V.sem = V.semC = null; toutFermer(); message('C’est enregistré.'); },
  'dep-1': () => { if (lireMoi()) { V.dep = 2; garder(); rendre(true); } }, 'dep-2': () => { if (lireBudget()) { V.dep = 3; garder(); rendre(true); } }, 'dep-r': () => { if (V.dep === 2) garderForm(); V.dep--; rendre(true); },
  'dep-3': async () => { V.attente = 1; rendre(true); await completer(); V.attente = 0; S.pret = true; garder(); rendre(true); },
  sauver: async () => { const n = 'Bonne Mine ' + auj() + '.json', f = new File([JSON.stringify(S)], n, { type: 'application/json' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }); } catch (x) { return; } const l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = n; l.click(); },
  restaurer: () => { const i = $(`${V.f.length ? '#feuille' : '#app'} #fichier`); i.onchange = async () => { try { const x = JSON.parse(await i.files[0].text()); if (!x.v || !x.pesees) throw 0; reprendre(x); garder(); V.f = []; V.sem = V.semC = null; rendre(true); await miseAJour(); message('Tes données sont revenues.'); } catch (x) { message('Ce fichier n’est pas une sauvegarde Bonne Mine.'); } }; i.click(); },
  effacer: () => demander('Tout effacer et recommencer ? Fais d’abord une sauvegarde si tu veux garder tes pesées.', 'TOUT EFFACER', () => { S = NEUF(); garder(); V.f = []; V.dep = 1; V.sem = V.semC = null; rendre(true); }),
};
const lireP = () => { V.pAv ??= {}; const o = S.periodes.find(x => x.id === V.p.id); V.pAv = o ? { ...o } : null; V.p.nom = val('nom'); V.p.du = val('du'); V.p.au = val('au'); if ($('#feuille [data-c="n"]')) V.p.n = Math.max(1, Math.min(12, Math.round(lire(val('n'))) || 2)); };
const pasDe = x => { const y = aliment(x); return y.u ? 50 : Math.max(5, y.g / 2); };
const lireE = () => { const e = V.e; e.a = e.a.filter(x => x.g > 0); e.d = val('d') || e.d; if (!S.plan[e.d]) e.m = 'plus'; };
const lireMp = () => { V.mp.nom = val('nom'); V.mp.pas = val('pas'); };
const garderForm = () => { const n = lire(val('nb')); if (n >= 1 && n <= 6) S.nb = Math.round(n); const b = lire(val('budget')); if (b >= 100) S.budget = b; if (val('debut')) S.debut = val('debut'); if (val('libreEuro')) S.libreEuro = lire(val('libreEuro')); };
const copier = async t => { try { await navigator.clipboard.writeText(t); message('Copié.'); } catch (x) { const z = document.createElement('textarea'); z.value = t; document.body.append(z); z.select(); document.execCommand('copy'); z.remove(); message('Copié.'); } };

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !A[b.dataset.a]) return; A[b.dataset.a]({ ...b.dataset, b }); });
document.addEventListener('input', e => {
  if (e.target.id === 'cherche') { V.cherche = e.target.value; $$('#l-recettes').forEach(x => x.innerHTML = fin(listeRecettes())); }
  if (e.target.id === 'aliment') { V.er = e.target.value; $('#l-aliments').innerHTML = fin(listeAliments()); }
  if (e.target.dataset.g !== undefined) { const x = V.e.a[+e.target.dataset.g]; x.g = Math.min(5000, lire(e.target.value)); $(`[data-mk="${e.target.dataset.g}"]`).textContent = fin(petitAliment(x)); $('#e-total').innerHTML = fin(totalMange()); }
  const n = e.target.dataset.mp ?? e.target.dataset.mg; if (n !== undefined) { if (e.target.dataset.mp !== undefined) V.mp.l[n][0] = e.target.value; else V.mp.l[n][1] = lire(e.target.value); const i = {}; V.mp.l.forEach(([a, g]) => { if (a && g) i[a] = (i[a] || 0) + g; }); const [k, p] = valeurs(i); $('#mp-k').textContent = n0(k); $('#mp-p').textContent = n0(p) + ' g'; $('#mp-e').textContent = eur(prixPart({ i })); }
});

document.addEventListener('change', e => { const o = V.f[V.f.length - 1]; if (o && o.n === 'ecart' && e.target.dataset.c === 'd') { const avant = !!S.plan[V.e.d]; lireE(); if (!avant && S.plan[V.e.d] && V.e.s < 5) V.e.m = 'place'; rendreF(); } });

/* ---------- Démarrage ---------- */
const miseAJour = async () => { if (!aRefaire || !S.pret) return; aRefaire = false; garder(); message('Je mets tes menus à jour…'); await refaireAvenir(); V.sem = V.semC = null; rendre(true); message('Tes nouveaux petits-déjeuners sont prêts.'); };
const demarrer = () => {
  charger(); if (URLP.has('photo')) document.body.classList.add('photo'); if (DEMO) demo();
  if (S.pret) { rendre(true); if (!DEMO) (aRefaire ? miseAJour() : completer().then(() => rendre())); } else { V.dep = V.dep || 1; rendre(true); }
  if (DEMO) ecranDemo(); else if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if (!DEMO && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
};
/* Jeu d'essai pour les photos et les essais, jamais enregistré */
const demo = () => {
  if (URLP.get('demo') === 'vide') { V.dep = +(URLP.get('etape') || 1); return; }
  Object.assign(S, { pret: true, prenom: 'Camille', taille: 165, age: 30, objectif: 65, pesees: [{ d: '2027-01-04', kg: 85 }], recomp: { 81: 'un massage' }, matin: ['', '', ''] }); S.kcal = besoin(85);
  let l = '2027-01-04'; for (let i = 0; i < 6; i++) { generer(l, 40 + i); l = addJ(l, 7); }
  if (URLP.has('suite')) { S.pesees = [['2027-01-04', 85], ['2027-01-11', 84.2], ['2027-01-18', 83.9], ['2027-01-25', 83.1], ['2027-02-01', 82.6]].map(([d, kg]) => ({ d, kg })); S.victoires = [{ d: '2027-01-20', t: '3 étages sans m’arrêter' }]; S.tickets = [{ d: '2027-01-02', e: 98.4 }, { d: '2027-01-09', e: 84.15 }]; S.seances = ['2027-02-01']; ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'].forEach((d, i) => S.quest[d] = { envies: ['thon'], non: [], energie: [2, 3, 3, 4][i] }); for (let i = 0; i < 27; i++) S.fait[addJ('2027-01-04', i)] = i % 6 ? [1, 1, 1, 1, 1] : [1, 0, 1, 0, 1]; [['2027-01-08', 4, 'place', ['frites', 'burger'], 'sortie', 1], ['2027-01-12', 5, 'plus', ['choco'], 'fatigue', 1], ['2027-01-15', 4, 'place', ['pizza'], 'fatigue', 1], ['2027-01-19', 5, 'plus', ['choco', 'biscuit'], 'stress', 1], ['2027-01-22', 4, 'place', ['pates'], 'fatigue', 1], ['2027-01-29', 4, 'plus', ['choco'], 'fatigue', 1]].forEach(([d, s, m, c, r, q], i) => { const e = { id: 'e' + i, d, s, m, c, a: c.map(x => ({ i: x, g: aliment({ i: x }).g * q })), r }; e.t = texteEcart(e); e.k = kcalEcart(e); S.ecarts.push(e); if (m !== 'plus') S.fait[d][s] = 0; }); S.periodes = [{ id: 'a', type: 'vacances', nom: 'Carnaval', du: '2027-02-06', au: '2027-02-10' }, { id: 'b', type: 'invites', nom: 'Souper en famille', du: '2027-02-13', au: '2027-02-13', n: 3 }]; garder(); ajusterEntre('2027-02-06', '2027-02-14'); }
};
const ecranDemo = () => {
  const x = URLP.get('ecran') || 'accueil', o = Object.fromEntries(URLP); if (PAGES[x]) { V.onglet = x; if (o.vue) V.vue = o.vue; if (o.filtre) V.filtre = o.filtre; rendre(true); }
  else if (x === 'plat' || x === 'changer') ouvrir(x, { d: o.d, s: +o.s, p: 0 }); else if (x === 'envies') { A.envies({}); V.q.envies = ['thon', 'crudites', 'burger']; V.q.p = +(o.p || 1); V.q.energie = 2; rendreF(true); } else if (x === 'creer') { A.envies({}); V.q.envies = ['thon', 'crudites', 'burger', 'epingle']; V.q.precis = o.precis || 'boulettes suédoises'; V.q.energie = 2; V.q.faim = 4; A['q-creer'](); }
  else if (x === 'periode') A.periode({ d: o.d }); else if (x === 'ecart') { A.ecart({ d: o.d, s: o.s, v: o.v }); if (o.cherche) V.er = o.cherche; else if (!o.v) { V.e.a = (o.a || 'burger,frites,andalouse').split(',').map(i => ({ i, g: aliment({ i }).g })); V.e.r = 'fatigue'; V.ef = 'snack'; } if (o.ok) A['e-ok'](); else rendreF(); if (o.ok === '2') A['ad-ok'](); if (o.puis) { V.f = []; ouvrir(o.puis, { d: o.pd, s: +o.ps }); } } else if (x === 'monplat') { A.monplat(); V.mp.l = [['thon', 100], ['riz', 60], ['concombre', 100]]; V.mp.nom = 'Mon bol au thon'; rendreF(); } else if (x === 'article') { V.semC = '2027-01-04'; ouvrir('article', { v: o.v || 'thon' }); } else if (F[x]) ouvrir(x, { d: o.d, v: o.v, kg: o.kg });
  if (o.bas) { const e = V.f.length ? $('#feuille') : document.scrollingElement; setTimeout(() => { e.scrollTop = +o.bas; }, 50); }
};
demarrer();
