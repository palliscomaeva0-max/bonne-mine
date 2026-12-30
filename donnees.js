/* Bonne Mine : aliments, recettes, rituels, phrases. Aucune donnée personnelle ici (le dépôt est public).
   Prix : site public de Delhaize Belgique, lus le 26/12/2026. Calories et protéines pour 100 g cru : étiquettes Delhaize, sinon table Ciqual 2020 (Anses). */
'use strict';
const PRIX_DU = '26 et 30 décembre 2026';
/* id : [nom, rayon, kcal, protéines, poids d'une pièce (0 = au poids), mot de la pièce, garde en jours, féculent, [[grammes utiles, prix, texte du paquet]…]] */
const RAYONS = { V: 'Viandes', F: 'Frais', L: 'Légumes', R: 'Fruits', P: 'Pains', E: 'Épicerie', S: 'Surgelés' };
const ING = {
  poulet:   ['Filet de poulet', 'V', 110, 23.4, 0, '', 28, 0, [[1000, 9.69, '1 kg environ'], [600, 7.80, '600 g']]],
  hpoulet:  ['Haché de poulet', 'V', 155, 19, 0, '', 28, 0, [[500, 4.85, '500 g']]],
  hboeuf:   ['Haché de bœuf maigre (préparé nature)', 'V', 107, 22, 0, '', 28, 0, [[400, 6.40, '400 g environ']]],
  pouletr:  ['Filet de poulet en tranches', 'V', 106, 18, 0, '', 10, 0, [[150, 2.45, '150 g']]],
  dinde:    ['Escalope de dinde', 'V', 109, 24.1, 0, '', 28, 0, [[385, 4.81, '385 g environ'], [750, 9.74, '750 g environ']]],
  porc:     ['Filet pur de porc', 'V', 123, 21.2, 0, '', 28, 0, [[515, 6.69, '515 g environ']]],
  jambon:   ['Jambon cuit dégraissé', 'V', 119, 20.3, 0, '', 10, 0, [[225, 3.45, '225 g'], [420, 5.69, '420 g']]],
  saumonf:  ['Saumon fumé', 'V', 178, 22, 0, '', 10, 0, [[200, 4.39, '200 g']]],
  skyr:     ['Skyr nature', 'F', 62, 11, 0, '', 10, 0, [[1000, 2.79, '1 kg'], [500, 1.45, '500 g']]],
  fb:       ['Fromage blanc maigre', 'F', 39, 6.9, 0, '', 10, 0, [[500, 1.02, '500 g']]],
  grec:     ['Yaourt à la grecque 2 %', 'F', 57, 5.1, 0, '', 10, 0, [[500, 2.05, '500 g']]],
  cottage:  ['Cottage cheese', 'F', 92, 12, 0, '', 10, 0, [[200, 0.99, '200 g']]],
  feta:     ['Feta', 'F', 285, 15.1, 0, '', 21, 0, [[200, 2.05, '200 g']]],
  mozza:    ['Mozzarella', 'F', 227, 16.5, 0, '', 10, 0, [[125, 0.69, '1 boule de 125 g']]],
  emm:      ['Emmental râpé', 'F', 367, 28.1, 0, '', 21, 0, [[200, 1.64, '200 g']]],
  grana:    ['Grana padano', 'F', 396, 34.1, 0, '', 28, 0, [[100, 1.99, '100 g']]],
  ricotta:  ['Ricotta', 'F', 158, 8.8, 0, '', 7, 0, [[250, 0.99, '250 g']]],
  houmous:  ['Houmous', 'F', 276, 6.9, 0, '', 7, 0, [[200, 2.19, '200 g'], [400, 2.99, '400 g']]],
  creme:    ['Crème légère 7 %', 'F', 98, 3, 0, '', 8, 0, [[250, 0.77, '25 cl']]],
  oeuf:     ['Œufs', 'F', 140, 12.7, 55, 'œuf', 21, 0, [[330, 2.09, '6 pièces'], [550, 3.49, '10 pièces'], [660, 4.29, '12 pièces']]],
  tomc:     ['Tomates cerises', 'L', 34, 1.3, 0, '', 7, 0, [[250, 0.99, '250 g']]],
  oignon:   ['Oignons', 'L', 36, 1.1, 0, '', 28, 0, [[750, 1.69, 'filet de 750 g']]],
  carotte:  ['Carottes', 'L', 40, 0.6, 0, '', 21, 0, [[1000, 1.49, '1 kg']]],
  courgette:['Courgettes', 'L', 17, 1.2, 0, '', 7, 0, [[250, 0.85, '1 pièce']]],
  poivron:  ['Poivrons rouges', 'L', 37, 1.1, 0, '', 7, 0, [[160, 0.99, '1 pièce']]],
  concombre:['Concombre', 'L', 16, 0.6, 0, '', 7, 0, [[350, 0.99, '1 pièce']]],
  champi:   ['Champignons', 'L', 22, 2.4, 0, '', 6, 0, [[500, 1.89, '500 g'], [230, 0.95, '230 g']]],
  salade:   ['Salade mélangée', 'L', 15, 1.2, 0, '', 5, 0, [[200, 0.70, '200 g']]],
  roquette: ['Roquette', 'L', 25, 2.6, 0, '', 5, 0, [[100, 1.09, '100 g']]],
  chou:     ['Chou blanc', 'L', 37, 1.4, 0, '', 21, 0, [[1000, 2.19, '1 pièce']]],
  chicon:   ['Chicons', 'L', 20, 1.2, 0, '', 8, 0, [[500, 3.59, '500 g']]],
  avocat:   ['Avocat', 'L', 205, 1.6, 0, '', 4, 0, [[140, 1.45, '1 pièce']]],
  betterave:['Betteraves cuites', 'L', 43, 1.4, 0, '', 10, 0, [[500, 1.65, '500 g']]],
  radis:    ['Radis', 'L', 15, 0.8, 0, '', 5, 0, [[150, 1.00, '1 botte']]],
  legsoupe: ['Légumes coupés pour la soupe', 'L', 31, 1.1, 0, '', 5, 0, [[750, 1.29, '750 g']]],
  pdt:      ['Pommes de terre', 'L', 81, 2.1, 0, '', 28, 1, [[2000, 3.99, '2 kg']]],
  patate:   ['Patate douce en quartiers', 'L', 86, 1.5, 0, '', 5, 1, [[600, 3.19, '600 g']]],
  butternut:['Butternut en cubes', 'L', 30, 1, 0, '', 6, 0, [[1000, 2.19, '1 kg']]],
  pomme:    ['Pommes', 'R', 52, 0.3, 145, 'pomme', 21, 0, [[870, 2.19, '6 pièces']]],
  poire:    ['Poires', 'R', 53, 0.4, 140, 'poire', 8, 0, [[560, 1.69, '4 pièces']]],
  banane:   ['Bananes', 'R', 90, 1.1, 100, 'banane', 6, 0, [[650, 1.25, '1 kg']]],
  mandarine:['Mandarines ou clémentines', 'R', 47, 0.8, 60, 'mandarine', 12, 0, [[60, 0.39, 'à la pièce'], [1700, 5.99, 'caisse de 2,3 kg']]],
  orange:   ['Oranges', 'R', 46, 0.8, 180, 'orange', 14, 0, [[720, 3.29, '4 pièces']]],
  raisin:   ['Raisins sans pépins', 'R', 70, 0.7, 0, '', 7, 0, [[500, 2.19, '500 g']]],
  pain:     ['Pain complet en tranches', 'P', 269, 8.7, 42, 'tranche', 12, 1, [[500, 2.39, '500 g']]],
  wrap:     ['Wraps', 'P', 311, 9.9, 62, 'wrap', 14, 1, [[370, 1.43, '6 pièces']]],
  wrapc:    ['Wraps complets', 'P', 301, 9.3, 62, 'wrap', 14, 1, [[370, 1.99, '6 pièces']]],
  pita:     ['Pains pita', 'P', 245, 8.4, 80, 'pita', 12, 1, [[400, 0.88, '5 pièces']]],
  bun:      ['Pains à burger', 'P', 289, 8.4, 50, 'pain', 12, 1, [[300, 1.29, '300 g']]],
  avoine:   ['Flocons d’avoine fins', 'E', 367, 13.3, 0, '', 180, 1, [[500, 0.48, '500 g']]],
  granola:  ['Granola à la stevia', 'E', 389, 10, 0, '', 120, 1, [[350, 3.35, '350 g']]],
  riz:      ['Riz basmati', 'E', 352, 7, 0, '', 365, 1, [[1000, 1.84, '1 kg']]],
  penne:    ['Penne complètes', 'E', 353, 11.8, 0, '', 365, 1, [[500, 1.29, '500 g']]],
  spag:     ['Spaghetti complets', 'E', 353, 11.8, 0, '', 365, 1, [[500, 1.02, '500 g']]],
  orzo:     ['Pâtes grains de riz complètes', 'E', 353, 11.8, 0, '', 365, 1, [[500, 1.65, '500 g']]],
  vermi:    ['Vermicelles de riz', 'E', 365, 7.4, 0, '', 365, 1, [[250, 1.29, '250 g']]],
  nouille:  ['Nouilles chinoises', 'E', 365, 11.5, 0, '', 365, 1, [[250, 0.89, '250 g']]],
  quinoa:   ['Quinoa', 'E', 358, 13.2, 0, '', 365, 1, [[500, 2.99, '500 g']]],
  couscous: ['Couscous', 'E', 365, 12, 0, '', 365, 1, [[500, 1.23, '500 g']]],
  boulg:    ['Boulgour', 'E', 345, 11.9, 0, '', 365, 1, [[500, 1.75, '500 g']]],
  gnocchi:  ['Gnocchi de pommes de terre', 'E', 152, 4.2, 0, '', 60, 1, [[500, 2.05, '500 g']]],
  lentille: ['Lentilles cuites en conserve', 'E', 86, 6.3, 0, '', 365, 0, [[265, 0.64, '265 g']]],
  corail:   ['Lentilles corail', 'E', 328, 27.7, 0, '', 365, 0, [[1000, 2.99, '1 kg']]],
  pch:      ['Pois chiches en conserve', 'E', 122, 6.7, 0, '', 365, 0, [[240, 0.79, '240 g']]],
  hrouge:   ['Haricots rouges en conserve', 'E', 108, 8.3, 0, '', 365, 0, [[250, 0.51, '250 g']]],
  thon:     ['Thon au naturel', 'E', 111, 26.8, 0, '', 365, 0, [[420, 4.99, '3 boîtes de 200 g'], [105, 1.89, '1 boîte de 150 g']]],
  sardine:  ['Sardines en conserve, égouttées', 'E', 207, 21, 0, '', 365, 0, [[90, 1.02, '1 boîte de 125 g']]],
  maq:      ['Filets de maquereau à l’huile d’olive, égouttés', 'E', 271, 21, 0, '', 365, 0, [[85, 1.81, '1 boîte de 125 g']]],
  tomp:     ['Tomates pelées', 'E', 18, 1.1, 0, '', 365, 0, [[1200, 1.35, '3 boîtes de 400 g']]],
  coulis:   ['Purée de tomates', 'E', 30, 1.4, 0, '', 365, 0, [[500, 0.59, '50 cl']]],
  coco:     ['Lait de coco', 'E', 188, 1.8, 0, '', 5, 0, [[250, 0.65, '25 cl'], [400, 1.02, '40 cl']]],
  pesto:    ['Pesto vert', 'E', 365, 4.1, 0, '', 21, 0, [[190, 1.22, '190 g']]],
  olive:    ['Olives noires', 'E', 160, 1.4, 0, '', 14, 0, [[180, 1.03, '180 g']]],
  cornichon:['Cornichons', 'E', 30, 0.6, 0, '', 90, 0, [[360, 1.19, '360 g']]],
  airelle:  ['Compote d’airelles', 'E', 170, 0.3, 0, '', 30, 0, [[410, 2.59, '410 g']]],
  chap:     ['Chapelure', 'E', 374, 11.6, 0, '', 180, 0, [[400, 0.59, '400 g']]],
  farine:   ['Farine complète', 'E', 345, 11, 0, '', 180, 0, [[1000, 1.49, '1 kg']]],
  amande:   ['Amandes', 'E', 600, 18.8, 0, '', 120, 0, [[200, 2.55, '200 g']]],
  lin:      ['Graines de lin brisées', 'E', 495, 19, 0, '', 90, 0, [[500, 3.19, '500 g']]],
  cacah:    ['Cacahuètes non salées', 'E', 623, 23.4, 0, '', 120, 0, [[275, 1.09, '275 g']]],
  bc:       ['Beurre de cacahuète 100 %', 'E', 635, 22.2, 0, '', 120, 0, [[600, 4.25, '600 g'], [350, 2.89, '350 g']]],
  choco:    ['Chocolat noir 70 %', 'E', 591, 10.4, 0, '', 120, 0, [[100, 1.99, '100 g']]],
  miel:     ['Miel', 'E', 330, 0.6, 0, '', 365, 0, [[500, 1.85, '500 g']]],
  lait:     ['Lait demi-écrémé', 'E', 47, 3.4, 0, '', 90, 0, [[6000, 6.29, '6 briques de 1 l']]],
  huile:    ['Huile d’olive', 'E', 900, 0, 0, '', 365, 0, [[915, 5.99, '1 l']]],
  saumon:   ['Filets de saumon sauvage', 'S', 97, 19, 125, 'filet', 90, 0, [[250, 3.59, '2 filets, 250 g']]],
  colin:    ['Filets de colin d’Alaska', 'S', 55, 12, 0, '', 90, 0, [[400, 3.29, '400 g']]],
  cabillaud:['Filets de cabillaud', 'S', 78, 18.1, 0, '', 90, 0, [[400, 7.19, '400 g'], [900, 14.25, '900 g']]],
  crevette: ['Queues de crevettes', 'S', 65, 15, 0, '', 90, 0, [[425, 6.59, '425 g']]],
  brocoli:  ['Brocoli', 'S', 27, 2.8, 0, '', 90, 0, [[600, 1.09, '600 g']]],
  choufl:   ['Chou-fleur', 'S', 26, 2.1, 0, '', 90, 0, [[600, 0.69, '600 g']]],
  hvert:    ['Haricots verts', 'S', 34, 2, 0, '', 90, 0, [[800, 2.05, '800 g']]],
  epinard:  ['Épinards en portions', 'S', 25, 2.9, 0, '', 90, 0, [[1000, 1.12, '1 kg']]],
  pois:     ['Petits pois', 'S', 75, 5.9, 0, '', 90, 0, [[450, 1.27, '450 g']]],
  poireau:  ['Poireaux coupés', 'S', 27, 1.4, 0, '', 90, 0, [[600, 0.89, '600 g']]],
  framb:    ['Framboises', 'S', 50, 1.2, 0, '', 90, 0, [[750, 5.49, '750 g']]],
};
const PLACARD = 'Sel, poivre, ail, citron, vinaigre, moutarde, sauce soja, bouillon, curry, cumin, paprika, cannelle, herbes séchées, graines de sésame';

/* Recettes. Quantités crues pour 1 part. Types : m matin, c collation, n midi, s soir. b = se cuisine en double pour le midi du lendemain. */
const REC = {};
const R = (id, t, nom, min, tags, ing, pas, b) => {
  const i = {}; ing.split(',').forEach(x => { const [k, g] = x.trim().split(' '); if (!ING[k]) throw new Error('Aliment inconnu : ' + k + ' dans ' + id); i[k] = +g; });
  REC[id] = { id, t, nom, min, tags: tags ? tags.split(' ') : [], i, pas: pas.split('|'), b: !!b };
};

/* ---- Matins ---- */
R('m1', 'm', 'Avoine, fruits rouges et yaourt grec', 5, 'sucre', 'avoine 42, grec 150, skyr 140, framb 50', 'Sors les fruits rouges la veille, ou passe-les 1 minute au micro-ondes.|Mélange le yaourt grec et le skyr, c’est ce qui le rend plus nourrissant.|Ajoute l’avoine et les fruits rouges.');
R('m2', 'm', 'Granola à la stevia et yaourt grec', 3, 'sucre', 'granola 42, grec 150, skyr 140, framb 40', 'Mélange le yaourt grec et le skyr.|Ajoute les fruits rouges, puis le granola au dernier moment, pour qu’il reste croquant.');
R('m3', 'm', 'Tartines express au poulet en tranches', 3, 'sale bureau', 'pain 84, pouletr 90, tomc 80', 'Grille le pain, tartine un peu de moutarde.|Pose le poulet et les tomates coupées en 2, avec du poivre.');
R('m4', 'm', 'Œufs brouillés, pain grillé et tomates', 10, 'sale', 'oeuf 110, pain 63, tomc 60, huile 2', 'Bats les œufs avec du sel et du poivre.|Cuis à feu doux en remuant, arrête quand c’est encore crémeux.|Sers avec le pain grillé et les tomates.');
R('m5', 'm', 'Tartines au saumon fumé', 5, 'sale crudites', 'pain 84, saumonf 65, concombre 80', 'Grille le pain.|Pose le saumon et le concombre en fines tranches, avec du citron et de l’aneth ou de la ciboulette.');
R('m6', 'm', 'Tartines au poulet, houmous et concombre', 5, 'sale crudites bureau', 'pain 84, poulet 70, houmous 18, concombre 60', 'Prends un reste de poulet, ou cuis-le la veille à la poêle.|Tartine le pain de houmous.|Pose le poulet et le concombre en rondelles, avec un filet de citron.');
R('m7', 'm', 'Tartines au poulet grillé et avocat', 5, 'sale', 'pain 84, poulet 65, avocat 35', 'Prends un reste de poulet, ou cuis-le la veille à la poêle.|Écrase l’avocat sur le pain grillé, avec du citron et du poivre.|Pose le poulet en fines lamelles.');
R('m8', 'm', 'Tartines cottage cheese et concombre', 5, 'sale crudites', 'pain 84, cottage 120, concombre 60', 'Grille le pain.|Étale le cottage cheese, ajoute le concombre, du poivre et un filet de citron.');
R('m9', 'm', 'Wrap du matin, œuf et jambon', 10, 'sale wrap bureau', 'wrapc 62, oeuf 55, jambon 50, tomc 50', 'Cuis l’œuf battu en fine omelette.|Pose-la sur le wrap avec le jambon et les tomates, puis roule bien serré.');
R('m10', 'm', 'Toast à l’avocat et aux œufs', 10, 'sale', 'pain 42, avocat 35, oeuf 110, tomc 60', 'Cuis les œufs 6 minutes dans l’eau bouillante.|Écrase l’avocat sur le pain grillé, avec du citron et du poivre.|Pose les œufs dessus, croque les tomates à côté.');
R('m11', 'm', 'Tartines au jambon et cornichons', 3, 'sale bureau', 'pain 84, jambon 70, cornichon 20, tomc 80', 'Tartine le pain de moutarde.|Pose le jambon et les cornichons, croque les tomates à côté.');
R('m12', 'm', 'Tartines au thon et tomates', 5, 'sale crudites', 'pain 84, thon 80, tomc 60, huile 3', 'Écrase le thon avec l’huile, du citron, du poivre et de la ciboulette.|Tartine le pain grillé et ajoute les tomates en rondelles.');
R('m13', 'm', 'Omelette au jambon et pain grillé', 10, 'sale', 'oeuf 110, jambon 45, pain 42, champi 60, huile 2', 'Fais dorer les champignons et le jambon en morceaux, 3 minutes.|Verse les œufs battus, laisse cuire à feu doux.|Sers avec le pain grillé.');
R('m14', 'm', 'Wrap au poulet et carotte', 10, 'sale wrap crudites bureau', 'wrapc 62, poulet 80, houmous 18, carotte 50, salade 20', 'Prends un reste de poulet, ou cuis-le la veille à la poêle.|Étale le houmous, ajoute la carotte râpée, la salade et le poulet.|Roule bien serré.');
R('m15', 'm', 'Pita au poulet et crudités', 5, 'sale crudites bureau', 'pita 80, poulet 75, houmous 18, concombre 60, tomc 40', 'Prends ton poulet déjà cuit, en fines lamelles.|Ouvre le pain pita, étale le houmous.|Garnis avec le poulet, le concombre et les tomates.');
R('m16', 'm', 'Tartines au poulet, moutarde et tomates', 5, 'sale bureau', 'pain 84, poulet 80, tomc 50, huile 2', 'Prends ton poulet déjà cuit, il se garde 3 jours au frigo. L’accueil te dit quel soir en cuire d’avance.|Grille le pain, tartine un peu de moutarde.|Pose le poulet en lamelles et les tomates, avec du poivre.');
R('m17', 'm', 'Tartines à l’œuf dur et cornichons', 5, 'sale bureau', 'pain 63, oeuf 110, cornichon 20, salade 30, huile 2', 'Cuis les œufs 9 minutes, la veille si tu veux.|Tartine le pain de moutarde et d’un filet d’huile.|Ajoute la salade, les œufs en rondelles et les cornichons.');
R('m18', 'm', 'Pita aux œufs brouillés', 8, 'sale crudites bureau', 'pita 80, oeuf 110, concombre 60', 'Bats les œufs avec du sel et du poivre, cuis-les à feu doux en remuant.|Ouvre le pain pita tiède.|Garnis avec les œufs et le concombre en rondelles.');
R('m19', 'm', 'Pita au poulet et cornichons', 5, 'sale bureau', 'pita 80, poulet 90, cornichon 20, chou 40, huile 3', 'Prends ton poulet déjà cuit, en fines lamelles.|Ouvre le pain pita, ajoute un peu de moutarde.|Garnis avec le poulet, le chou émincé et les cornichons.');
R('m20', 'm', 'Wrap aux œufs et à la carotte', 8, 'sale wrap crudites bureau', 'wrapc 62, oeuf 110, carotte 40', 'Cuis les œufs battus en fine omelette.|Pose-la sur le wrap avec la carotte râpée et un peu de moutarde, puis roule bien serré.');

R('m21', 'm', 'Tartines aux sardines, citron et tomates', 5, 'sale', 'pain 84, sardine 45, tomc 80', 'Égoutte les sardines, écrase-les avec du citron, du poivre et de la ciboulette.|Tartine le pain grillé.|Croque les tomates à côté.');
R('m22', 'm', 'Omelette aux épinards et champignons, pain grillé', 10, 'sale', 'oeuf 110, pain 63, epinard 60, champi 60, huile 2', 'Fais revenir les champignons et les épinards 4 minutes.|Verse les œufs battus, laisse cuire à feu doux.|Sers avec le pain grillé.');
R('m23', 'm', 'Tartines au maquereau et concombre', 5, 'sale crudites', 'pain 84, maq 42, concombre 80', 'Égoutte le maquereau, écrase-le avec un peu de moutarde et du citron.|Tartine le pain grillé.|Pose le concombre en rondelles, avec du poivre.');
R('m24', 'm', 'Wrap du matin, œuf et poulet', 8, 'sale wrap bureau', 'wrapc 62, oeuf 55, poulet 60, tomc 50', 'Prends ton poulet déjà cuit, en fines lamelles.|Cuis l’œuf battu en fine omelette.|Pose tout sur le wrap avec les tomates, puis roule bien serré.');

/* ---- Collations ---- */
R('c1', 'c', 'Skyr et 2 mandarines', 2, 'bureau', 'skyr 130, mandarine 120', 'Mets le skyr dans un petit pot fermé si tu l’emportes.');
R('c2', 'c', 'Pomme et cacahuètes', 1, 'bureau', 'pomme 145, cacah 12', 'Croque la pomme avec 1 petite poignée de cacahuètes.');
R('c3', 'c', 'Pomme et amandes', 1, 'bureau', 'pomme 145, amande 12', 'Prépare les amandes à l’avance, dans une petite boîte.');
R('c4', 'c', 'Œuf dur et tomates cerises', 2, 'bureau crudites', 'oeuf 55, tomc 100', 'Cuis plusieurs œufs le dimanche, 9 minutes, ils se gardent 5 jours au frigo.');
R('c5', 'c', 'Yaourt grec, framboises et miel', 2, 'sucre', 'grec 150, framb 70, miel 5', 'Mélange, c’est prêt.');
R('c6', 'c', 'Crudités et houmous', 5, 'crudites bureau', 'carotte 80, concombre 80, houmous 35', 'Coupe les légumes en bâtonnets, ils se gardent 3 jours dans l’eau froide au frigo.');
R('c7', 'c', 'Crudités et sauce blanche aux herbes', 5, 'crudites bureau', 'carotte 80, concombre 80, tomc 80, fb 120', 'Mélange le fromage blanc, des herbes, du citron, du sel et du poivre.|Trempe les légumes dedans.');
R('c8', 'c', 'Fromage blanc et chocolat noir', 2, 'chocolat', 'fb 180, choco 12', 'Râpe le chocolat sur le fromage blanc.');
R('c9', 'c', 'Roulés de jambon au cottage cheese', 3, 'bureau', 'jambon 45, cottage 70, concombre 50', 'Pose 1 cuillère de cottage cheese et 1 bâton de concombre sur le jambon, roule.');
R('c10', 'c', 'Cottage cheese et poire', 2, '', 'cottage 90, poire 140', 'Coupe la poire en dés sur le cottage cheese, avec un peu de cannelle.');
R('c11', 'c', 'Skyr et banane', 2, 'bureau', 'skyr 120, banane 100', 'Mélange, c’est prêt.');
R('c12', 'c', 'Petite tartine au thon', 3, '', 'pain 42, thon 30, fb 20', 'Écrase le thon avec le fromage blanc et du citron, tartine.');
R('c13', 'c', 'Yaourt grec et raisins', 2, 'sucre', 'grec 130, raisin 90', 'Mélange, c’est prêt.');
R('c14', 'c', 'Bouchées d’avoine et beurre de cacahuète', 10, 'bureau', 'avoine 15, bc 10, miel 6', 'Mélange tout, forme 2 petites boules.|Prépare plusieurs portions d’un coup, elles se gardent 1 semaine au frigo.');
R('c15', 'c', 'Concombre garni au thon', 5, 'crudites', 'concombre 150, thon 50, fb 40', 'Mélange le thon, le fromage blanc, du citron et de la ciboulette.|Pose-le sur de grosses rondelles de concombre.');
R('c16', 'c', 'Radis et cottage cheese', 3, 'crudites', 'radis 100, cottage 100', 'Croque les radis avec le cottage cheese, du poivre et de la ciboulette.');
R('c17', 'c', 'Yaourt à boire à la framboise', 3, 'bureau', 'skyr 100, lait 100, framb 60', 'Mixe tout, verse dans une petite bouteille.');
R('c18', 'c', 'Chocolat noir et 2 mandarines', 1, 'chocolat bureau', 'choco 15, mandarine 120', 'Prends le temps, laisse fondre le chocolat.');

R('c19', 'c', 'Skyr, framboises et graines de lin', 2, 'sucre bureau', 'skyr 100, framb 80, lin 8', 'Mélange le skyr et les framboises.|Ajoute les graines de lin, attends 5 minutes, c’est plus doux.');
R('c20', 'c', 'Poire et amandes', 1, 'bureau', 'poire 140, amande 12', 'Croque la poire avec 1 petite poignée d’amandes.');
R('c21', 'c', 'Pois chiches croustillants au paprika', 25, 'bureau', 'pch 100, huile 2', 'Rince et sèche bien les pois chiches, mélange avec l’huile, du paprika et du sel.|25 minutes au four à 200 °C, en remuant 1 fois.|Fais-en pour 2 jours, garde-les dans une boîte.');
R('c22', 'c', 'Yaourt grec, poire et graines de lin', 3, 'sucre', 'grec 80, poire 140, lin 6', 'Coupe la poire en dés.|Mélange avec le yaourt, les graines de lin et un peu de cannelle.');
R('c23', 'c', 'Fromage blanc, avoine et framboises', 3, 'sucre bureau', 'fb 120, framb 60, avoine 15', 'Mélange tout.|Laisse reposer 10 minutes, l’avoine devient moelleuse.');
R('c24', 'c', 'Crudités et crème de petits pois', 8, 'crudites bureau', 'pois 80, fb 40, carotte 80, concombre 80', 'Cuis les petits pois 4 minutes, écrase-les avec le fromage blanc, du citron et de la menthe.|Trempe les légumes dedans. Se garde 2 jours au frigo.');

/* ---- Midis ---- */
R('n1', 'n', 'Wrap poulet, houmous et crudités', 15, 'wrap crudites bureau', 'wrapc 62, poulet 110, houmous 25, carotte 60, concombre 60, salade 30', 'Poêle le poulet en lanières 8 minutes, avec du paprika.|Étale le houmous, ajoute la carotte râpée, le concombre, la salade et le poulet.|Roule bien serré.');
R('n2', 'n', 'Salade niçoise', 25, 'salade crudites', 'thon 105, oeuf 55, pdt 150, hvert 120, tomc 100, salade 40, huile 8', 'Cuis les pommes de terre 15 minutes, ajoute les haricots verts les 8 dernières minutes.|Cuis l’œuf 9 minutes.|Mélange tout avec l’huile, du vinaigre et de la moutarde.');
R('n3', 'n', 'Pain au thon, yaourt et concombre', 10, 'epingle crudites bureau', 'pain 84, thon 105, grec 60, concombre 80, oignon 15, cornichon 20, salade 30, carotte 100', 'Mélange le thon, le yaourt, l’oignon rouge et les cornichons en petits dés, avec du citron.|Garnis le pain avec la salade, le concombre et le thon.|Croque les carottes en bâtonnets à côté.');
R('n4', 'n', 'Bol de riz, thon crémeux et concombre', 15, 'epingle asiat crudites bureau', 'riz 60, thon 105, grec 50, concombre 100, carotte 60, huile 5', 'Cuis le riz.|Mélange le thon, le yaourt, la sauce soja et un peu de piment si tu aimes.|Sers sur le riz avec le concombre et la carotte râpée. Si tu as des feuilles de nori, sers-toi de ça comme cuillère.');
R('n5', 'n', 'Salade de pâtes, poulet et pesto', 20, 'pates italien bureau', 'penne 65, poulet 100, pesto 15, tomc 100, salade 40', 'Cuis les pâtes, rince-les à l’eau froide.|Poêle le poulet en dés 8 minutes.|Mélange avec le pesto, les tomates et la salade.');
R('n6', 'n', 'Grand bol quinoa, feta et betterave', 20, 'salade crudites', 'quinoa 45, pch 60, feta 30, oeuf 55, carotte 60, concombre 80, betterave 80', 'Cuis le quinoa 12 minutes, l’œuf 9 minutes.|Dispose tout dans un grand bol.|Assaisonne avec du citron, du vinaigre et du cumin.');
R('n7', 'n', 'Salade grecque au poulet et pita', 15, 'salade crudites', 'pita 80, poulet 100, feta 25, concombre 100, tomc 100, oignon 15', 'Poêle le poulet 8 minutes, avec de l’origan.|Mélange les légumes, la feta, du citron et du vinaigre.|Sers avec le pain pita tiède.');
R('n8', 'n', 'Soupe maison et tartines au jambon', 25, 'soupe', 'legsoupe 250, pain 84, jambon 80, fb 40', 'Cuis les légumes 20 minutes dans du bouillon, puis mixe.|Tartine le pain de fromage blanc et de moutarde, pose le jambon.');
R('n9', 'n', 'Taboulé au poulet', 15, 'salade crudites bureau', 'boulg 60, poulet 110, tomc 100, concombre 80, huile 6', 'Cuis le boulgour 10 minutes à l’eau, égoutte-le bien.|Poêle le poulet en dés 8 minutes.|Mélange avec les légumes, l’huile, du citron et de la menthe.');
R('n10', 'n', 'Salade de lentilles, œufs et feta', 12, 'salade bureau', 'lentille 200, oeuf 110, feta 25, carotte 60, salade 30, huile 2', 'Cuis les œufs 9 minutes.|Rince les lentilles, mélange avec la carotte râpée, l’huile, du vinaigre et de la moutarde.|Ajoute la feta, les œufs et la salade.');
R('n11', 'n', 'Croque-monsieur au four et salade', 15, 'plaisir', 'pain 84, jambon 60, emm 25, tomc 100, salade 50', 'Tartine le pain de moutarde, ajoute le jambon et le fromage.|Au four 8 minutes à 200 °C.|Sers avec la salade et les tomates.');
R('n12', 'n', 'Pizza express sur wrap', 15, 'pizza italien plaisir', 'wrapc 62, coulis 50, mozza 60, jambon 50, champi 60, salade 40', 'Étale la purée de tomates sur le wrap, avec de l’origan.|Ajoute les champignons, le jambon et la mozzarella.|Au four 8 minutes à 210 °C, sers avec la salade.');
R('n13', 'n', 'Salade verte croquante et poulet', 15, 'epingle salade crudites', 'chou 150, concombre 100, poulet 120, grec 80, pesto 10, pain 42, huile 4', 'Coupe le chou et le concombre en tout petits dés.|Mixe le yaourt, le pesto, du citron et de l’ail, c’est la sauce verte.|Mélange tout, ajoute le poulet poêlé et sers avec le pain grillé.');
R('n14', 'n', 'Pita au poulet, sauce yaourt', 15, 'crudites plaisir', 'pita 80, poulet 120, grec 60, chou 60, tomc 60, oignon 15', 'Poêle le poulet en lanières avec du paprika et du cumin.|Mélange le yaourt, de l’ail et du citron.|Garnis le pain pita avec le chou émincé, les tomates et le poulet.');
R('n15', 'n', 'Assiette fraîche au saumon fumé', 20, 'crudites', 'pdt 200, saumonf 60, fb 100, betterave 100, concombre 60, huile 6', 'Cuis les pommes de terre 15 à 20 minutes.|Mélange le fromage blanc, de l’aneth et du citron.|Sers le tout avec la betterave et le concombre, un filet d’huile dessus.');
R('n16', 'n', 'Riz sauté aux œufs et aux légumes', 20, 'asiat', 'riz 55, oeuf 110, brocoli 120, carotte 60, pois 40, huile 3', 'Cuis le riz, ou prends un reste.|Fais sauter les légumes 6 minutes.|Pousse-les, brouille les œufs, puis mélange avec le riz et la sauce soja.');

/* ---- Soirs ---- */
R('s1', 's', 'Poulet rôti, patate douce et brocoli', 35, '', 'poulet 160, patate 200, brocoli 180, huile 10', 'Chauffe le four à 200 °C.|Étale la patate douce et le poulet sur une plaque, avec l’huile et du paprika.|Au four 25 minutes. Ajoute le brocoli après 10 minutes.', 1);
R('s2', 's', 'Chili aux haricots rouges', 30, 'mexicain epice', 'hpoulet 110, hrouge 90, tomp 200, poivron 80, oignon 40, riz 40', 'Dore l’oignon, le poivron et le haché.|Ajoute les tomates, les haricots rouges, du cumin et du paprika, 20 minutes à feu doux.|Sers avec le riz.', 1);
R('s3', 's', 'Cabillaud au citron, pommes de terre et haricots', 30, '', 'cabillaud 180, pdt 230, hvert 180, huile 11', 'Cuis les pommes de terre 20 minutes à l’eau ou à la vapeur, ajoute les haricots les 8 dernières minutes.|Cuis le poisson au four 12 à 15 minutes à 200 °C, avec du citron.|Ajoute l’huile à la fin, sur les légumes.');
R('s4', 's', 'Poisson blanc, petits pois crémeux', 25, 'epingle', 'colin 220, pdt 220, pois 120, creme 40, huile 5', 'Cuis les pommes de terre 20 minutes.|Chauffe les petits pois avec la crème, écrases-en la moitié.|Poêle le poisson 3 à 4 minutes de chaque côté, sers sur les petits pois.');
R('s5', 's', 'Curry de poulet et pois chiches', 30, 'curry epice', 'poulet 120, pch 100, tomp 130, epinard 120, grec 60, oignon 40, riz 30, huile 4', 'Dore l’oignon et le poulet dans l’huile.|Ajoute le curry, les tomates, les pois chiches et les épinards, 15 minutes.|Ajoute le yaourt hors du feu, sers avec le riz.', 1);
R('s6', 's', 'Omelette feta et champignons', 15, '', 'oeuf 165, feta 30, champi 150, salade 50, pain 42, huile 3', 'Poêle les champignons 5 minutes.|Verse les œufs battus, émiette la feta, laisse cuire à feu doux.|Sers avec la salade et le pain.');
R('s7', 's', 'Wok de crevettes aux légumes', 20, 'asiat', 'crevette 170, carotte 80, poivron 80, courgette 120, riz 60, huile 9', 'Cuis le riz.|Fais sauter les légumes en lanières 6 minutes à feu vif.|Ajoute les crevettes, de l’ail et de la sauce soja, 3 minutes.');
R('s8', 's', 'Filet pur, carottes rôties et quinoa', 35, '', 'porc 150, carotte 200, quinoa 40, huile 8', 'Chauffe le four à 190 °C.|Badigeonne la viande de moutarde, étale les carottes autour avec l’huile.|Au four 25 minutes, sers avec le quinoa.', 1);
R('s9', 's', 'Spaghetti bolognaise', 30, 'pates italien', 'spag 65, hpoulet 110, tomp 200, carotte 50, oignon 40, grana 8', 'Dore l’oignon, la carotte en petits dés et le haché.|Ajoute les tomates et du basilic, 20 minutes à feu doux.|Sers sur les pâtes avec le fromage.', 1);
R('s10', 's', 'Saumon, lentilles et épinards', 20, 'saumon', 'saumon 125, lentille 200, epinard 200, creme 40, huile 8', 'Cuis le saumon au four 12 minutes à 190 °C.|Réchauffe les lentilles et les épinards avec la crème, l’huile et de l’ail.|Ajoute du citron au moment de servir.');
R('s11', 's', 'Dinde aux champignons, purée de chou-fleur', 30, '', 'dinde 170, choufl 220, pdt 160, lait 50, champi 120, huile 9', 'Cuis le chou-fleur et les pommes de terre 15 minutes, écrase avec le lait.|Poêle la dinde et les champignons dans l’huile, 8 à 10 minutes.', 1);
R('s12', 's', 'Boulettes suédoises, purée et petits pois', 35, 'epingle plaisir', 'hpoulet 120, chap 10, pdt 200, lait 40, pois 80, creme 40, airelle 10', 'Mélange le haché et la chapelure, forme de petites boulettes.|Dore-les 10 minutes, ajoute la crème, un peu de bouillon et de moutarde.|Sers avec la purée, les petits pois et les airelles.', 1);
R('s13', 's', 'Rösti maison et saumon fumé', 25, 'epingle saumon plaisir', 'pdt 220, oeuf 55, saumonf 70, grec 80, salade 60, huile 6', 'Râpe les pommes de terre, presse-les bien, mélange avec l’œuf battu.|Dore 2 galettes dans l’huile, 5 minutes de chaque côté.|Sers avec le saumon, le yaourt au citron et la salade.');
R('s14', 's', 'Vermicelles sautés, œufs et chou', 20, 'epingle asiat', 'vermi 50, oeuf 110, crevette 70, chou 150, carotte 60, huile 5', 'Trempe les vermicelles dans l’eau chaude, 5 minutes.|Brouille les œufs, garde-les de côté.|Fais sauter le chou, la carotte et les crevettes 6 minutes, remets tout avec de la sauce soja.');
R('s15', 's', 'Vermicelles au poulet et aux carottes', 20, 'epingle asiat', 'vermi 50, poulet 140, carotte 100, poivron 80, oignon 30, huile 7', 'Trempe les vermicelles dans l’eau chaude, 5 minutes.|Fais sauter le poulet, puis les légumes en fines lanières.|Ajoute les vermicelles, de la sauce soja, de l’ail et du sésame.', 1);
R('s16', 's', 'Rouleaux de chou, haché et riz', 40, 'epingle asiat', 'chou 200, hpoulet 125, riz 40, carotte 60, huile 5', 'Cuis les feuilles de chou 4 minutes à l’eau bouillante.|Dore le haché avec la carotte râpée, de l’ail et de la sauce soja, ajoute le riz cuit.|Roule la farce dans les feuilles, dore-les 5 minutes, ajoute du sésame.', 1);
R('s17', 's', 'Bœuf aux poivrons et riz', 20, 'epingle asiat', 'hboeuf 140, poivron 160, oignon 50, riz 55, huile 8', 'Cuis le riz.|Fais dorer le bœuf à feu vif, garde-le de côté.|Fais fondre les poivrons et l’oignon 8 minutes, remets le bœuf, ajoute de la sauce soja et du poivre.', 1);
R('s18', 's', 'Bœuf minute, roquette et grana', 30, 'epingle italien', 'hboeuf 150, roquette 50, grana 12, pdt 230, huile 9', 'Coupe les pommes de terre en quartiers, 25 minutes au four à 200 °C.|Forme un steak très fin, saisis-le 2 minutes de chaque côté.|Couvre de roquette, de copeaux de grana, de citron et d’huile.');
R('s19', 's', 'Pâtes crémeuses, crevettes et courgette', 20, 'epingle pates italien', 'orzo 60, crevette 170, courgette 150, carotte 40, creme 40, grana 8, huile 5', 'Cuis les pâtes dans du bouillon.|Poêle la courgette et la carotte 6 minutes, ajoute les crevettes 3 minutes.|Mélange avec les pâtes, la crème et le fromage.');
R('s20', 's', 'Burger maison et frites au four', 35, 'burger frites plaisir', 'bun 50, hboeuf 120, pdt 200, salade 40, tomc 50, cornichon 10, grec 20, huile 7', 'Coupe les pommes de terre en frites, mélange avec l’huile, 30 minutes au four à 210 °C.|Forme un steak, cuis-le 3 minutes de chaque côté.|Garnis le pain : yaourt et moutarde, salade, tomates, cornichons.');
R('s21', 's', 'Pizza sur pita, thon et mozzarella', 15, 'pizza italien plaisir', 'pita 80, coulis 60, mozza 62, thon 70, oignon 20, salade 60, huile 3', 'Étale la purée de tomates sur le pain pita, avec de l’origan.|Ajoute le thon, l’oignon et la mozzarella.|Au four 10 minutes à 210 °C, sers avec la salade.');
R('s22', 's', 'Fajitas de poulet', 20, 'mexicain wrap epice', 'wrapc 62, poulet 140, poivron 120, oignon 50, grec 40, huile 5', 'Fais dorer le poulet en lanières, avec du paprika et du cumin.|Ajoute le poivron et l’oignon, 8 minutes.|Garnis le wrap, ajoute le yaourt au citron.');
R('s23', 's', 'Shakshuka et pain complet', 25, 'epice', 'oeuf 165, tomp 300, poivron 100, oignon 40, feta 15, pain 42', 'Fais fondre l’oignon et le poivron.|Ajoute les tomates, du cumin et du paprika, 10 minutes.|Casse les œufs dedans, couvre 6 minutes, ajoute la feta.');
R('s24', 's', 'Riz cantonais léger', 20, 'asiat', 'riz 55, oeuf 55, jambon 70, pois 80, carotte 50, huile 5', 'Cuis le riz.|Brouille l’œuf, garde-le de côté.|Fais sauter la carotte et les petits pois, ajoute le jambon, le riz, l’œuf et la sauce soja.', 1);
R('s25', 's', 'Penne au poulet, brocoli et pesto', 20, 'pates italien', 'penne 60, poulet 130, brocoli 180, pesto 20', 'Cuis les pâtes, ajoute le brocoli les 5 dernières minutes.|Poêle le poulet en dés 8 minutes.|Mélange avec le pesto et un peu d’eau de cuisson.', 1);
R('s26', 's', 'Poisson pané maison, purée et épinards', 30, 'plaisir', 'colin 200, chap 22, oeuf 27, pdt 180, epinard 150, lait 40, huile 8', 'Passe le poisson dans l’œuf battu, puis dans la chapelure.|Dore-le 4 minutes de chaque côté dans l’huile.|Sers avec la purée et les épinards.');
R('s27', 's', 'Poulet tikka au yaourt, riz et concombre', 25, 'curry epice', 'poulet 160, grec 80, riz 50, concombre 120, tomc 60, huile 4', 'Mélange le poulet, la moitié du yaourt, du curry et du paprika.|Cuis à la poêle ou au four, 12 à 15 minutes.|Sers avec le riz, le concombre et le reste du yaourt.', 1);
R('s28', 's', 'Dahl de lentilles corail', 25, 'curry epice', 'corail 80, tomp 150, epinard 100, oignon 40, riz 25, grec 70, huile 4', 'Dore l’oignon dans l’huile, avec du curry et du cumin.|Ajoute les lentilles, les tomates et un grand verre d’eau, 15 minutes.|Ajoute les épinards, sers avec le riz et le yaourt.', 1);
R('s29', 's', 'Chicons au jambon, sauce légère', 40, 'belge', 'chicon 250, jambon 90, lait 150, farine 8, emm 22, pdt 180', 'Fais fondre les chicons 20 minutes à feu doux, égoutte-les bien.|Épaissis le lait avec la farine et de la muscade, ajoute la moitié du fromage.|Roule les chicons dans le jambon, nappe, gratine 10 minutes. Sers avec les pommes de terre.');
R('s30', 's', 'Stoemp carottes et poireaux, dinde', 30, 'belge', 'pdt 220, carotte 100, poireau 100, dinde 160, lait 40, huile 5', 'Cuis les pommes de terre, les carottes et les poireaux 20 minutes.|Écrase grossièrement avec le lait et de la muscade.|Poêle la dinde dans l’huile, 8 minutes.', 1);
R('s31', 's', 'Waterzooi de poulet', 35, 'belge soupe', 'poulet 160, pdt 200, carotte 100, poireau 120, creme 60', 'Cuis les légumes et le poulet 20 minutes dans du bouillon.|Ajoute la crème et du persil, laisse chauffer sans bouillir.', 1);
R('s32', 's', 'Hachis parmentier léger', 40, 'plaisir', 'hpoulet 120, pdt 180, choufl 100, carotte 60, oignon 40, lait 40, emm 18', 'Dore l’oignon, la carotte et le haché.|Cuis les pommes de terre et le chou-fleur, écrase avec le lait.|Couvre la viande de purée et de fromage, 15 minutes au four à 200 °C.', 1);
R('s33', 's', 'Boulettes sauce tomate, pommes de terre', 35, 'belge plaisir', 'hpoulet 120, chap 10, coulis 180, oignon 40, pdt 220, huile 3', 'Mélange le haché et la chapelure, forme les boulettes, dore-les.|Ajoute l’oignon, la purée de tomates et du thym, 20 minutes à feu doux.|Sers avec les pommes de terre.', 1);
R('s34', 's', 'Soupe repas au poulet et haricots', 30, 'soupe italien', 'legsoupe 300, poulet 120, spag 40, hrouge 60, grana 10', 'Cuis les légumes et le poulet 15 minutes dans du bouillon.|Ajoute les pâtes cassées et les haricots, 10 minutes.|Sers avec le fromage.', 1);
R('s35', 's', 'Gratin de courgettes, poulet et mozzarella', 35, 'italien', 'courgette 250, tomp 150, mozza 62, poulet 110, pain 42, huile 4', 'Poêle le poulet et les courgettes 8 minutes.|Mets-les dans un plat avec les tomates, couvre de mozzarella.|20 minutes au four à 200 °C, sers avec le pain.');
R('s36', 's', 'Gnocchi, épinards, ricotta et jambon', 15, 'italien', 'gnocchi 160, epinard 150, ricotta 60, coulis 100, jambon 60, grana 8', 'Fais dorer les gnocchi 6 minutes à la poêle.|Ajoute la purée de tomates, les épinards et le jambon, 5 minutes.|Ajoute la ricotta et le fromage hors du feu.');
R('s37', 's', 'Nouilles sautées au bœuf et chou', 20, 'epingle asiat', 'nouille 55, hboeuf 120, carotte 80, chou 100, poivron 60, huile 6', 'Cuis les nouilles.|Fais dorer le bœuf à feu vif, puis ajoute les légumes en lanières, 6 minutes.|Mélange avec les nouilles, la sauce soja et de l’ail.');
R('s38', 's', 'Butternut rôti, feta et pois chiches', 35, '', 'butternut 300, pch 100, feta 45, boulg 30, grec 80, huile 3', 'Étale le butternut et les pois chiches sur une plaque, avec l’huile et du cumin.|25 minutes au four à 200 °C.|Cuis le boulgour 10 minutes à l’eau, sers avec la feta et le yaourt.', 1);
R('s39', 's', 'Poulet croustillant au four et salade de chou', 35, 'plaisir frites', 'poulet 150, chap 18, oeuf 27, pdt 180, chou 80, grec 40, huile 5', 'Passe le poulet en lanières dans l’œuf, puis dans la chapelure et le paprika.|25 minutes au four à 210 °C, avec les pommes de terre en frites et l’huile.|Mélange le chou émincé et le yaourt au citron.');
R('s40', 's', 'Pâtes au thon, tomates et olives', 20, 'pates italien', 'penne 65, thon 105, tomp 200, oignon 40, olive 20, huile 4', 'Cuis les pâtes.|Fais fondre l’oignon, ajoute les tomates et les olives, 10 minutes.|Ajoute le thon à la fin, mélange avec les pâtes.');
R('s41', 's', 'Bol de riz au saumon et avocat', 20, 'asiat saumon crudites', 'saumon 125, riz 50, avocat 70, concombre 80, carotte 60', 'Cuis le riz, et le saumon 12 minutes au four à 190 °C.|Dispose tout dans un bol, avec l’avocat et les crudités.|Assaisonne avec de la sauce soja, du citron et du sésame.');
R('s42', 's', 'Steak, purée maison et haricots verts', 25, 'epingle', 'hboeuf 150, pdt 220, lait 50, hvert 150, huile 8', 'Cuis les pommes de terre 20 minutes, écrase avec le lait.|Cuis les haricots 8 minutes.|Forme le steak, saisis-le 3 minutes de chaque côté dans l’huile.');

/* ---- Midis tout simples, à emporter ---- */
R('n17', 'n', 'Sandwich au poulet et crudités', 5, 'crudites bureau', 'pain 84, poulet 110, tomc 80, carotte 80, huile 3', 'Prends ton poulet déjà cuit, en fines lamelles.|Tartine le pain de moutarde et d’un filet d’huile, garnis avec le poulet et les tomates.|Croque la carotte en bâtonnets à côté.');
R('n18', 'n', 'Pita au thon et houmous', 5, 'crudites bureau', 'pita 80, thon 105, houmous 25, concombre 80, tomc 80', 'Ouvre le pain pita, étale le houmous.|Ajoute le thon bien égoutté et le concombre, avec du citron et du poivre.|Croque les tomates à côté.');
R('n19', 'n', 'Wrap au jambon, œuf et carotte', 10, 'wrap crudites bureau', 'wrapc 62, jambon 80, oeuf 55, fb 30, salade 30, carotte 100', 'Cuis l’œuf 9 minutes, la veille si tu veux.|Étale le fromage blanc et un peu de moutarde sur le wrap.|Ajoute la salade, le jambon, l’œuf en rondelles et la carotte râpée, roule bien serré.');

R('n20', 'n', 'Bol de riz, haricots rouges et œuf', 15, 'mexicain crudites bureau', 'riz 45, hrouge 125, oeuf 55, fb 60, tomc 60, carotte 60, huile 1', 'Cuis le riz, et l’œuf 9 minutes.|Rince les haricots, mélange avec le riz, du cumin, du paprika et du citron.|Ajoute les crudités et l’œuf. Fromage blanc et herbes par-dessus.');
/* ---- Midis riches en fibres (1.4) ---- */
R('n21', 'n', 'Salade de lentilles, maquereau et carottes', 8, 'salade crudites bureau', 'lentille 200, maq 85, carotte 80, oignon 15', 'Rince les lentilles, mélange avec la carotte râpée et l’oignon en petits dés.|Ajoute du vinaigre, de la moutarde et du persil.|Pose le maquereau égoutté par-dessus.');
R('n22', 'n', 'Salade de pois chiches, sardines et tomates', 8, 'salade crudites bureau', 'pch 150, sardine 90, tomc 100, concombre 80, oignon 15', 'Rince les pois chiches, mélange avec les tomates, le concombre et l’oignon.|Ajoute du citron, du cumin et du persil.|Pose les sardines égouttées par-dessus.');
R('n23', 'n', 'Wrap aux pois chiches et crudités', 10, 'wrap crudites bureau', 'wrapc 62, pch 120, grec 60, carotte 80, salade 30, feta 12', 'Écrase les pois chiches avec le yaourt, du citron et du cumin.|Étale sur le wrap, ajoute la carotte râpée, la salade et la feta.|Roule bien serré.');
R('n24', 'n', 'Soupe de lentilles corail et carottes', 25, 'soupe', 'corail 55, carotte 100, tomp 100, oignon 40, pain 42, grec 50, huile 3', 'Dore l’oignon et les carottes dans l’huile, avec du cumin.|Ajoute les lentilles, les tomates et 40 cl de bouillon, 15 minutes, puis mixe.|Sers avec le yaourt et le pain grillé.');
R('n25', 'n', 'Pizza express sur wrap complet, thon et champignons', 15, 'pizza italien plaisir', 'wrapc 62, coulis 50, mozza 60, thon 60, champi 60, salade 40', 'Étale la purée de tomates sur le wrap, avec de l’origan.|Ajoute les champignons, le thon et la mozzarella.|Au four 8 minutes à 210 °C, sers avec la salade.');
R('n26', 'n', 'Soupe maison et tartines au poulet', 25, 'soupe', 'legsoupe 250, pain 84, poulet 90, fb 40', 'Cuis les légumes 20 minutes dans du bouillon, puis mixe.|Prends ton poulet déjà cuit, en fines lamelles.|Tartine le pain de fromage blanc et de moutarde, pose le poulet.');
R('n27', 'n', 'Wrap au poulet, œuf et carotte', 10, 'wrap crudites bureau', 'wrapc 62, poulet 90, oeuf 55, fb 30, salade 30, carotte 100', 'Cuis l’œuf 9 minutes, la veille si tu veux.|Étale le fromage blanc et un peu de moutarde sur le wrap.|Ajoute la salade, ton poulet déjà cuit, l’œuf en rondelles et la carotte râpée, roule bien serré.');
/* ---- Soupers complets à petit prix ---- */
R('s43', 's', 'Bolognaise de lentilles corail', 25, 'pates italien', 'spag 60, corail 55, tomp 200, carotte 60, oignon 40, grana 8', 'Dore l’oignon et la carotte en petits dés.|Ajoute les lentilles, les tomates, un grand verre d’eau et du basilic, 15 minutes à feu doux.|Sers sur les pâtes avec le fromage.', 1);
R('s44', 's', 'Curry d’œufs, lentilles corail et épinards', 20, 'curry epice', 'corail 45, oeuf 110, tomp 150, epinard 100, oignon 40, riz 35', 'Cuis les œufs 9 minutes, et le riz.|Dore l’oignon avec du curry, ajoute les lentilles, les tomates et un verre d’eau, 12 minutes.|Ajoute les épinards, puis les œufs coupés en 2.', 1);

/* ---- Soupers riches en fibres (1.4) ---- */
R('s45', 's', 'Chili de haricots rouges et lentilles corail', 25, 'mexicain epice', 'hrouge 125, corail 35, tomp 200, poivron 80, oignon 40, riz 35, grec 40, huile 3', 'Dore l’oignon et le poivron dans l’huile.|Ajoute les lentilles, les tomates, un verre d’eau, du cumin et du paprika, 12 minutes.|Ajoute les haricots rincés, 5 minutes. Sers avec le riz et le yaourt.', 1);
R('s46', 's', 'Saumon au four, boulgour et brocoli', 25, 'saumon', 'saumon 125, boulg 50, brocoli 200, carotte 60, grec 60, huile 8', 'Cuis le saumon au four 12 minutes à 190 °C, avec du citron.|Cuis le boulgour 10 minutes, et les légumes 8 minutes à la vapeur.|Ajoute l’huile sur les légumes. Yaourt, citron et aneth pour la sauce.');
R('s47', 's', 'Poulet, pois chiches et légumes façon tajine', 30, 'epice', 'poulet 120, pch 100, carotte 120, courgette 100, tomp 100, boulg 35, huile 4', 'Dore le poulet et les carottes dans l’huile, avec du cumin et de la cannelle.|Ajoute la courgette, les tomates et un verre d’eau, 15 minutes.|Ajoute les pois chiches, 5 minutes. Sers avec le boulgour.', 1);
R('s48', 's', 'Penne aux sardines, brocoli et ail', 20, 'pates italien', 'penne 60, sardine 90, brocoli 180, tomc 60, huile 2', 'Cuis les pâtes, ajoute le brocoli les 5 dernières minutes.|Chauffe doucement l’huile, l’ail et les tomates, ajoute les sardines égouttées.|Mélange avec les pâtes, du citron et du poivre.');
R('s49', 's', 'Riz cantonais aux crevettes', 20, 'asiat', 'riz 50, oeuf 55, crevette 110, pois 110, carotte 60, huile 5', 'Cuis le riz.|Brouille l’œuf, garde-le de côté.|Fais sauter la carotte, les petits pois et les crevettes 6 minutes, ajoute le riz, l’œuf et la sauce soja.');
R('s50', 's', 'Gnocchi, épinards, pois chiches et ricotta', 15, 'italien', 'gnocchi 140, epinard 150, ricotta 60, coulis 100, pch 80, grana 8', 'Fais dorer les gnocchi et les pois chiches 6 minutes à la poêle.|Ajoute la purée de tomates et les épinards, 5 minutes.|Ajoute la ricotta et le fromage hors du feu.');

/* ---- Soupers en boîte : ils se préparent la veille et se mangent froids ---- */
R('b1', 's', 'Salade de pâtes au thon et tomates', 15, 'boite pates italien crudites', 'penne 65, thon 120, tomc 120, concombre 100, olive 20, huile 5', 'Cuis les pâtes, rince-les à l’eau froide.|Mélange avec le thon, les olives, l’huile, du citron et du basilic.|Ajoute les tomates et le concombre. Ferme la boîte, au frigo.', 1);
R('b2', 's', 'Boîte de riz, poulet et crudités', 20, 'boite asiat crudites', 'riz 55, poulet 140, carotte 80, concombre 100, grec 70, huile 6', 'Cuis le riz, laisse-le refroidir vite, étalé sur une assiette, puis au frigo.|Poêle le poulet en dés 8 minutes, avec du paprika.|Range le riz, le poulet et les crudités dans la boîte. Yaourt et citron dans un petit pot à part.', 1);
R('b3', 's', 'Taboulé au poulet et feta', 15, 'boite salade crudites', 'boulg 55, poulet 110, feta 30, tomc 100, concombre 100, huile 3', 'Cuis le boulgour 10 minutes à l’eau, égoutte-le bien.|Poêle le poulet en dés 8 minutes.|Mélange avec les légumes, la feta, l’huile, du citron et de la menthe.', 1);
R('b4', 's', 'Vermicelles froids au poulet et cacahuètes', 20, 'boite asiat crudites', 'vermi 50, poulet 140, carotte 100, concombre 100, chou 60, cacah 10', 'Trempe les vermicelles dans l’eau chaude 5 minutes, rince-les à l’eau froide.|Poêle le poulet en lanières 8 minutes.|Mélange avec le chou et la carotte râpée, de la sauce soja et du citron. Cacahuètes par-dessus.', 1);
R('b5', 's', 'Salade de pommes de terre, thon et haricots', 25, 'boite salade', 'pdt 230, thon 115, hvert 150, oeuf 55, huile 6', 'Cuis les pommes de terre 15 minutes, ajoute les haricots les 8 dernières minutes.|Cuis l’œuf 9 minutes.|Mélange avec le thon, l’huile, du vinaigre et de la moutarde.', 1);
R('b6', 's', 'Quinoa, pois chiches, œuf et feta', 20, 'boite salade crudites', 'quinoa 50, pch 100, oeuf 55, feta 25, concombre 100, tomc 100, huile 2', 'Cuis le quinoa 12 minutes, l’œuf 9 minutes.|Rince les pois chiches, mélange avec le quinoa, l’huile, du citron et du cumin.|Ajoute les légumes, la feta et l’œuf.', 1);
R('b7', 's', 'Wrap au poulet et pesto, et une pomme', 10, 'boite wrap crudites italien', 'wrapc 62, poulet 150, pesto 14, carotte 80, salade 30, pomme 145', 'Prends ton poulet déjà cuit, en lamelles.|Étale le pesto sur le wrap, ajoute la salade, la carotte râpée et le poulet.|Roule bien serré dans du papier. La pomme, c’est pour la pause.');
R('b8', 's', 'Pita au thon, œuf et crudités', 10, 'boite crudites', 'pita 80, thon 105, oeuf 55, grec 40, concombre 100, tomc 80, cornichon 20', 'Cuis l’œuf 9 minutes, la veille si tu veux.|Mélange le thon, le yaourt et les cornichons, avec du citron.|Garnis le pain pita avec le thon et l’œuf. Les crudités à côté, dans la boîte.');
R('b9', 's', 'Sandwich jambon et fromage, crudités', 8, 'boite crudites', 'pain 84, jambon 100, fb 50, emm 20, tomc 120', 'Tartine le pain de fromage blanc et de moutarde.|Ajoute le jambon et le fromage.|Emballe bien, et croque les tomates à côté.');
R('b10', 's', 'Lentilles, saumon fumé et concombre', 8, 'boite salade', 'lentille 220, saumonf 80, concombre 120, fb 60, pain 42', 'Rince les lentilles, mélange avec le fromage blanc, du citron et de l’aneth.|Ajoute le concombre et le saumon en lanières.|Le pain à part, pour qu’il reste bon.');
R('b11', 's', 'Wrap aux œufs, jambon et carotte', 10, 'boite wrap crudites', 'wrapc 62, oeuf 110, jambon 60, salade 40, carotte 80, grec 30', 'Cuis les œufs battus en fine omelette, laisse refroidir.|Étale le yaourt et un peu de moutarde sur le wrap.|Ajoute l’omelette, le jambon, la salade et la carotte râpée, roule bien serré.');
R('b12', 's', 'Pita au poulet et houmous', 8, 'boite crudites', 'pita 80, poulet 130, houmous 30, carotte 80, concombre 80', 'Prends ton poulet déjà cuit, en fines lamelles.|Ouvre le pain pita, étale le houmous, garnis avec le poulet.|Carotte et concombre en bâtonnets, à côté.');
R('b13', 's', 'Pâtes froides, œufs et petits pois', 15, 'boite pates salade', 'penne 60, oeuf 110, pois 90, carotte 80, emm 10, huile 1', 'Cuis les pâtes, ajoute les petits pois les 4 dernières minutes, rince à l’eau froide.|Cuis les œufs 9 minutes.|Mélange avec la carotte râpée, le fromage, du vinaigre et de la moutarde. Les œufs par-dessus.', 1);
R('b14', 's', 'Wrap aux haricots rouges, œuf et carotte', 10, 'boite wrap mexicain crudites', 'wrapc 62, hrouge 125, oeuf 55, grec 40, salade 30, carotte 60, emm 10', 'Cuis l’œuf 9 minutes, la veille si tu veux.|Écrase les haricots avec le yaourt, du cumin, du paprika et du citron, étale sur le wrap.|Ajoute l’œuf, la salade, la carotte râpée et le fromage, roule bien serré.');
R('b15', 's', 'Boulgour, pois chiches et poulet', 20, 'boite salade crudites', 'boulg 40, pch 90, poulet 100, tomc 100, concombre 100, huile 7', 'Cuis le boulgour 10 minutes à l’eau, laisse-le refroidir.|Poêle le poulet en dés 8 minutes, avec du cumin.|Mélange avec les pois chiches rincés, les légumes, l’huile, du citron et de la menthe.', 1);
R('b16', 's', 'Lentilles, sardines et carottes, et une pomme', 8, 'boite salade crudites', 'lentille 220, sardine 90, carotte 80, salade 30, pomme 145', 'Rince les lentilles, mélange avec la carotte râpée, du vinaigre et de la moutarde.|Ajoute les sardines égouttées et la salade.|La pomme, c’est pour la pause.');
R('b17', 's', 'Wrap aux œufs, feta et carotte', 10, 'boite wrap crudites', 'wrapc 62, oeuf 110, feta 20, salade 40, carotte 100, grec 40', 'Cuis les œufs battus en fine omelette, laisse refroidir.|Étale le yaourt et un peu de moutarde sur le wrap.|Ajoute l’omelette, la feta, la salade et la carotte râpée, roule bien serré.');
R('b18', 's', 'Pois chiches, maquereau et poivron', 8, 'boite salade crudites', 'pch 160, maq 85, poivron 80, concombre 100, oignon 10', 'Rince les pois chiches, mélange avec le poivron, le concombre et l’oignon en petits dés.|Ajoute du citron, du paprika et du persil.|Pose le maquereau égoutté par-dessus.');
/* Dates où les soirs à emporter redeviennent des soirs normaux */
const PAUSES = [['2027-02-17', '2027-03-01'], ['2027-03-29', '2027-03-29'], ['2027-04-21', '2027-05-09'], ['2027-05-17', '2027-05-17'], ['2027-06-07', '2027-06-07'], ['2027-06-15', '2027-12-31']];

/* Étiquettes calculées à partir des aliments */
const DE = { thon: ['thon'], yaourt: ['skyr', 'grec', 'fb'], poulet: ['poulet', 'hpoulet', 'pouletr'], boeuf: ['hboeuf'], poisson: ['thon', 'saumon', 'saumonf', 'colin', 'cabillaud', 'sardine', 'maq'],
  saumon: ['saumon', 'saumonf'], crevettes: ['crevette'], oeufs: ['oeuf'], pates: ['penne', 'spag', 'orzo', 'gnocchi', 'nouille'], riz: ['riz'], pdt: ['pdt'], chocolat: ['choco'],
  fruits: ['framb', 'pomme', 'poire', 'banane', 'mandarine', 'raisin', 'orange'],
  gras: ['saumon', 'saumonf', 'sardine', 'maq'], legumi: ['lentille', 'corail', 'pch', 'hrouge'], noix: ['amande', 'cacah', 'bc', 'lin'], blanc: ['pita', 'riz', 'couscous', 'vermi', 'nouille', 'bun', 'wrap', 'gnocchi'] };
/* Charcuterie : le Conseil Supérieur de la Santé en admet 30 g par semaine. Ces plats restent dans les recettes, les menus ne les proposent plus */
const CHARCUTERIE = ['jambon', 'pouletr'];
const VIANDE = ['poulet', 'pouletr', 'hpoulet', 'hboeuf', 'dinde', 'porc', 'jambon', 'saumonf', 'thon', 'saumon', 'colin', 'cabillaud', 'crevette', 'sardine', 'maq'];
/* Glucides et fibres pour 100 g cru : table Ciqual 2020 (Anses), étiquettes Delhaize pour le granola et le poulet en tranches, laitages déduits de leur étiquette */
const GF = { hpoulet: [1, 0], pouletr: [.5, 1.9], jambon: [1, 0], skyr: [4, 0], fb: [3, 0], grec: [4, 0], cottage: [2.5, 0], feta: [1, 0], mozza: [1, 0], ricotta: [4, 0], houmous: [7.1, 6], creme: [4, 0], oeuf: [.5, 0],
  tomc: [3.6, 1.2], oignon: [6.3, 1.7], carotte: [7.6, 2.7], courgette: [1.8, 1.1], poivron: [6, 3.2], concombre: [2.5, .6], champi: [2.5, 1.7], salade: [1.3, 1.2], roquette: [2.1, 1.6], chou: [4.6, 3.5], chicon: [2.8, 1.1], avocat: [.8, 3.6],
  betterave: [7.1, 2.5], radis: [1.5, 1.4], legsoupe: [4.5, 2.2], pdt: [16.2, 1.8], patate: [18.3, 2.9], butternut: [5.4, 2], pomme: [11, 1.3], poire: [11.4, 2.9], banane: [19.7, 2.7], mandarine: [9.2, 1.7], orange: [8, 2.7], raisin: [16.6, .9],
  sardine: [.5, .5], maq: [0, 0], lin: [7.3, 31], boulg: [68.6, 6.2], wrapc: [48, 7.7],
  pain: [43.7, 6.2], wrap: [52.1, 3.8], pita: [50, 2.7], bun: [50, 2.5], avoine: [57.9, 10.2], granola: [54, 20], riz: [78, 1], penne: [67.6, 6.1], spag: [67.6, 6.1], orzo: [67.6, 6.1], vermi: [80.5, 1.2], nouille: [71, 3], quinoa: [58.1, 7], couscous: [70, 4],
  gnocchi: [33, 2.2], lentille: [11.8, 4], corail: [44.9, 15.4], pch: [16, 6], hrouge: [13, 7], tomp: [3, 1.2], coulis: [5, 1.5], coco: [3, 0], pesto: [6.6, 2.5], olive: [0, 6.2], cornichon: [3, 1.5], airelle: [40, 1.5], chap: [70, 4.5], farine: [62, 9],
  amande: [9.5, 12.5], cacah: [11.3, 8.7], bc: [16, 5], choco: [36, 11], miel: [81, 0], lait: [4.8, 0], brocoli: [1.6, 2.8], choufl: [2.6, 1.8], hvert: [3.5, 3], epinard: [.9, 2.7], pois: [8.8, 6.4], poireau: [3.4, 2.5], framb: [6.4, 6] };
const LAIT = ['skyr', 'grec', 'fb', 'cottage', 'lait', 'ricotta'];
const valeurs = i => { let k = 0, p = 0; for (const a in i) { k += ING[a][2] * i[a] / 100; p += ING[a][3] * i[a] / 100; } return [k, p]; };
const finir = r => {
  [r.k, r.p] = valeurs(r.i); r.g = 0; r.f = 0; for (const a in r.i) if (GF[a]) { r.g += GF[a][0] * r.i[a] / 100; r.f += GF[a][1] * r.i[a] / 100; } r.lait = LAIT.some(a => r.i[a] >= 30);
  for (const t in DE) if (DE[t].some(a => (r.i[a] || 0) >= (t === 'yaourt' ? 60 : t === 'oeufs' ? 50 : t === 'legumi' || t === 'blanc' ? 30 : 5)) && !r.tags.includes(t)) r.tags.push(t);
  if (!VIANDE.some(a => r.i[a])) r.tags.push('vege');
  if (!r.tags.includes('moi') && CHARCUTERIE.some(a => r.i[a] >= 20)) r.tags.push('rare');
  if (r.min <= 20) r.tags.push('rapide');
  r.main = ['hboeuf', 'porc', 'dinde', 'poulet', 'hpoulet', 'thon', 'saumon', 'saumonf', 'sardine', 'maq', 'colin', 'cabillaud', 'crevette', 'jambon', 'oeuf'].find(a => r.i[a] >= 50) || 'vege';
  if (r.main === 'hpoulet') r.main = 'poulet';
  r.cuit = !!r.i.poulet && /déjà cuit|reste de poulet/.test(r.pas.join(' ')); /* se fait avec du poulet cuit d'avance */
  r.tient = Math.min(99, ...Object.keys(r.i).filter(a => 'LRF'.includes(ING[a][1])).map(a => ING[a][6])); /* jours où ses produits frais restent beaux */
  return r;
};
Object.values(REC).forEach(finir);

const ENVIES = [['thon', 'Thon'], ['yaourt', 'Yaourt'], ['crudites', 'Crudités'], ['salade', 'Salade'], ['poulet', 'Poulet'], ['boeuf', 'Bœuf'], ['saumon', 'Saumon'], ['poisson', 'Poisson'], ['crevettes', 'Crevettes'],
  ['oeufs', 'Œufs'], ['pates', 'Pâtes'], ['riz', 'Riz'], ['pdt', 'Pommes de terre'], ['frites', 'Frites maison'], ['burger', 'Burger'], ['pizza', 'Pizza'], ['wrap', 'Wraps'], ['asiat', 'Asiatique'], ['italien', 'Italien'],
  ['mexicain', 'Mexicain'], ['belge', 'Belge'], ['curry', 'Curry'], ['soupe', 'Soupe'], ['vege', 'Sans viande'], ['legumi', 'Lentilles et pois chiches'], ['chocolat', 'Chocolat'], ['fruits', 'Fruits'], ['epingle', 'Mes épingles']];
const REFUS = [['poisson', 'Poisson', 'thon saumon saumonf colin cabillaud sardine maq'], ['sardine', 'Sardines et maquereau', 'sardine maq'], ['crevette', 'Crevettes', 'crevette'], ['boeuf', 'Bœuf', 'hboeuf'], ['porc', 'Porc et jambon', 'porc jambon'], ['oeuf', 'Œufs', 'oeuf'], ['feta', 'Feta', 'feta'],
  ['champi', 'Champignons', 'champi'], ['chicon', 'Chicons', 'chicon'], ['courgette', 'Courgettes', 'courgette'], ['epinard', 'Épinards', 'epinard'], ['brocoli', 'Brocoli', 'brocoli'], ['chou', 'Chou', 'chou'], ['choufl', 'Chou-fleur', 'choufl'],
  ['poireau', 'Poireaux', 'poireau legsoupe'], ['pois', 'Petits pois', 'pois'], ['hvert', 'Haricots verts', 'hvert'], ['poivron', 'Poivrons', 'poivron'], ['lentille', 'Lentilles', 'lentille corail'], ['pch', 'Pois chiches', 'pch houmous'],
  ['betterave', 'Betterave', 'betterave'], ['avocat', 'Avocat', 'avocat'], ['coco', 'Lait de coco', 'coco'], ['banane', 'Banane', 'banane'], ['cottage', 'Cottage cheese', 'cottage']];

/* Petits rituels : [id, nom, comment, pourquoi] */
const RITUELS = [
  ['marche', '10 minutes de marche après un repas', 'Juste après le midi ou le soir, tranquillement. Autour du bureau, ça compte.', 'Marcher un peu fait baisser le sucre et l’insuline dans le sang après le repas. C’est l’analyse de 7 essais (Buffey, 2022).'],
  ['ordre', 'Les crudités et les protéines d’abord', 'Tu commences par les légumes et la viande, le poisson ou les œufs. Le riz, les pâtes ou le pain viennent à la fin.', 'Dans un essai sur 15 personnes, le sucre dans le sang après le repas montait 39 % moins. L’effet varie d’une étude à l’autre.'],
  ['dodo', 'Au lit 1 heure plus tôt', 'Téléphone dans une autre pièce, lumière douce.', 'Des personnes qui ont dormi 1 h 12 de plus ont mangé 270 kcal de moins par jour, sans y penser (Tasali, 2022).'],
  ['souffle', '5 minutes de respiration', 'Inspire par le nez, reprends une petite inspiration, puis souffle très lentement par la bouche. Recommence.', 'Chaque jour pendant 1 mois, cela a amélioré l’humeur dans un essai sur 111 personnes (Balban, 2023).'],
  ['pas', '7 000 pas dans la journée', 'Descends un arrêt plus tôt, prends l’escalier, téléphone en marchant.', 'Les personnes qui font 7 000 pas ont 22 % de risque en moins d’avoir des signes de dépression que celles qui en font 2 000 (Lancet Public Health, 2025).'],
  ['eau', 'De l’eau à la place du sucré à boire', 'Une belle carafe avec du citron ou du concombre, à portée de main.', 'Remplacer les boissons sucrées par de l’eau est l’habitude la mieux soutenue par les études sur l’eau et le poids.'],
  ['lumiere', '10 minutes dehors le matin', 'Avec ton café, ou sur le trajet. Même quand il fait gris.', 'La lumière du jour aide le corps à se réveiller. Et ce moment est à toi.'],
  ['frigo', 'Mes crudités prêtes au frigo', 'Une boîte de carottes, concombre et tomates déjà coupés, visible en ouvrant la porte.', 'On mange plus volontiers ce qui est prêt et devant les yeux.'],
  ['cuisine', 'La cuisine ferme après le souper', 'On range, on éteint, une tisane si tu veux.', 'Un vrai repère dans la soirée, et une nuit plus légère.'],
  ['debout', '2 minutes debout chaque heure', 'Un verre d’eau, une photocopie, une fenêtre.', 'Couper les longues heures assises fait baisser le sucre dans le sang après les repas (Buffey, 2022).'],
  ['etire', '5 minutes d’étirements', 'Épaules, nuque, dos, hanches. Sans forcer.', 'Pour finir la journée moins tendue, surtout après le bureau.'],
  ['sansecran', 'Un repas sans écran', 'Assise, le téléphone loin, en prenant le temps.', 'On sent mieux quand on n’a plus faim.'],
  ['moment', '15 minutes rien que pour moi', 'Un soin, un masque, de la couture, de la musique.', 'Prendre soin de soi autrement qu’avec la nourriture, c’est aussi le plan.'],
  ['fiere', 'Une chose dont je suis fière', 'Le soir, une phrase, même toute petite.', 'Pour finir la journée sur ce qui a marché.'],
];
/* Exercices de la séance */
const SEANCE = [['S’asseoir et se relever d’une chaise', '3 fois 10', 'cuisses et fessiers'], ['Pompes contre un mur ou un plan de travail', '3 fois 8', 'poitrine et bras'], ['Tirage avec un élastique', '3 fois 12', 'dos'],
  ['Pont, allongée sur le dos', '3 fois 12', 'fessiers'], ['Marcher avec 1 sac lourd dans chaque main', '3 fois 30 secondes', 'dos, bras et ventre']];

const PHRASES = [
  'Tu n’as pas à être parfaite. Tu as juste à revenir au repas suivant.', 'Une journée compliquée ne défait pas une semaine.', 'Ton corps n’est pas un adversaire. Vous êtes dans la même équipe.',
  'Un petit rituel tenu vaut mieux qu’une grande résolution.', 'Aujourd’hui, on fait simple et on fait bien.', 'La balance donne un chiffre. Ta vie donne le reste.', 'Mange assez, dors assez, marche un peu. Le reste suit.',
  'Ce que tu fais presque chaque jour compte plus que ce que tu fais parfaitement.', 'Tu as le droit d’avoir faim. Tu as aussi un plan pour ça.', 'Une belle assiette, c’est déjà du respect pour soi.', 'La patience est une forme d’élégance.',
  'Tu construis quelque chose qui te ressemble.', 'Chaque repas est une nouvelle page.', 'Tu avances, même les jours où ça ne se voit pas.', 'Garde ce qui te fait du bien, laisse le reste.', 'On ne se compare qu’à soi, et avec douceur.',
  'Le but n’est pas de manger moins de tout. C’est de manger mieux, longtemps.', 'Une envie n’est pas une faute. Elle a sa place dans la semaine.', 'Ce soir, ton lit fait partie du programme.', '10 minutes de marche, et la journée change de couleur.',
  'Tu peux être douce avec toi et sérieuse dans ton projet.', 'Les grandes choses se font en petites portions.', 'Si la semaine a été dure, la suivante t’attend, toute neuve.', 'Prends soin de toi comme d’une amie que tu admires.',
  'Un palier à la fois. Celui d’aujourd’hui suffit.', 'Ce que tu apprends maintenant, tu le garderas.', 'La régularité est plus belle que la vitesse.', 'Remplis l’assiette de couleurs avant de compter quoi que ce soit.',
  'Tu n’as rien à prouver, tu as juste à prendre soin de toi.', 'Le meilleur plan est celui que tu as envie de suivre demain.', 'Respire. Tu fais déjà beaucoup.',
];
const DUR = [
  ['craque', 'J’ai mangé plus que prévu', 'C’est arrivé, c’est passé. Une soirée ne change presque rien sur un mois.|Ne saute pas le repas suivant, c’est ce qui relance la faim. Reprends simplement ton menu.|Si cela t’arrive souvent, ou si tu as l’impression de ne plus pouvoir t’arrêter, parles-en à ton médecin. Cela se soigne bien, et tu n’as pas à porter ça seule.'],
  ['faim', 'J’ai très faim', 'Bois un verre d’eau et mange maintenant : un skyr, un œuf dur, des crudités avec une sauce blanche.|Une vraie faim se respecte. Si elle revient chaque jour, ouvre tes réglages et ajoute 100 kcal, c’est prévu pour.'],
  ['balance', 'La balance ne bouge pas', 'Le poids varie de 1 à 2 kg avec l’eau, le sel et le cycle.|Regarde la tendance sur 4 semaines, pas un matin.|Si rien ne bouge après 4 semaines bien suivies, on ajuste, et c’est une bonne question pour ton médecin.'],
  ['cuisiner', 'Je n’ai pas envie de cuisiner', ''],
  ['moral', 'Je n’ai pas le moral', 'Aujourd’hui, 1 seule chose suffit : une marche de 10 minutes, une douche chaude, un message à quelqu’un que tu aimes.|Le plan sera encore là demain.|Si cela dure plus de 2 semaines, ton médecin est la bonne personne. Et si tu te sens en détresse, appelle le 107, c’est gratuit, jour et nuit.'],
];

/* Journal : [id, nom, kcal pour 100 g, grammes d'une portion courante, le mot de la portion, famille, autres mots pour la recherche].
   Calories : table Ciqual 2020 (Anses) ; andalouse, samouraï, fricadelle, gaufre de Liège, américain, croquettes de fromage, boulettes sauce tomate : étiquettes lues chez Delhaize le 27/12/2026. Les portions sont des estimations. */
const FAMILLES = [['snack', 'Snack'], ['plat', 'Plats'], ['sucre', 'Sucré'], ['sale', 'Apéro'], ['boire', 'À boire'], ['base', 'Tout simple']];
const ENPLUS = [
  ['frites', 'Frites', 285, 200, '1 portion', 'snack', 'friterie patates'], ['burger', 'Burger de fast-food', 268, 200, '1 burger', 'snack', 'hamburger cheeseburger mcdo quick'], ['burgerp', 'Burger au poulet', 249, 180, '1 burger', 'snack', 'mcchicken'], ['pizza', 'Pizza', 233, 350, '1 pizza', 'snack'],
  ['kebab', 'Kebab', 233, 350, '1 kebab', 'snack', 'pita durum dürüm'], ['fricadelle', 'Fricadelle', 211, 70, '1 fricadelle', 'snack', 'friterie'], ['nuggets', 'Nuggets', 239, 120, '6 pièces', 'snack', 'poulet pané'], ['poisson', 'Poisson pané', 193, 150, '1 filet', 'snack', 'fish'],
  ['hotdog', 'Hot-dog', 278, 120, '1 hot-dog', 'snack', 'saucisse'], ['panini', 'Panini jambon mozzarella', 243, 200, '1 panini', 'snack'], ['sandpoul', 'Sandwich au poulet', 247, 220, '1 demi-baguette', 'snack', 'baguette'], ['sandthon', 'Sandwich au thon', 274, 220, '1 demi-baguette', 'snack', 'baguette mayonnaise'],
  ['burrito', 'Burrito', 170, 250, '1 burrito', 'snack', 'mexicain tacos'], ['fajita', 'Fajita', 158, 150, '1 fajita', 'snack', 'mexicain tacos'], ['sushi', 'Sushis', 171, 200, '8 pièces', 'snack', 'maki'], ['nem', 'Nems', 216, 110, '2 nems', 'snack', 'loempia rouleau'],
  ['mayo', 'Mayonnaise', 693, 30, '2 c. à soupe', 'snack', 'sauce'], ['andalouse', 'Sauce andalouse', 566, 30, '2 c. à soupe', 'snack'], ['samourai', 'Sauce samouraï', 670, 30, '2 c. à soupe', 'snack', 'samurai'], ['ketchup', 'Ketchup', 99, 30, '2 c. à soupe', 'snack', 'sauce'],
  ['pates', 'Pâtes nature', 126, 300, '1 grande assiette', 'plat', 'spaghetti'], ['bolo', 'Spaghetti bolognaise', 116, 380, '1 grande assiette', 'plat', 'pates bolo'], ['carbo', 'Pâtes carbonara', 161, 350, '1 assiette', 'plat', 'spaghetti'], ['lasagne', 'Lasagnes', 134, 350, '1 part', 'plat'],
  ['rizcant', 'Riz cantonais', 164, 300, '1 assiette', 'plat', 'chinois wok'], ['couscousr', 'Couscous garni', 132, 400, '1 assiette', 'plat', 'royal'], ['chili', 'Chili con carne', 118, 350, '1 assiette', 'plat'], ['tartiflette', 'Tartiflette', 161, 350, '1 assiette', 'plat'],
  ['raclette', 'Fromage à raclette', 342, 150, '5 à 6 tranches', 'plat'], ['fondue', 'Fondue au fromage', 231, 250, '1 part, sans le pain', 'plat'], ['quiche', 'Quiche', 274, 150, '1 part', 'plat', 'tarte salee lorraine'], ['volauvent', 'Vol-au-vent', 292, 200, '1 vol-au-vent', 'plat', 'vidé'],
  ['boulettes', 'Boulettes sauce tomate', 130, 300, '1 assiette', 'plat', 'boulets'], ['americain', 'Américain préparé', 274, 100, '1 portion', 'plat', 'filet tartare'], ['croquettef', 'Croquettes de fromage', 206, 140, '2 croquettes', 'plat', 'fondu'], ['moussaka', 'Moussaka', 147, 350, '1 part', 'plat', 'grec'],
  ['choco', 'Chocolat', 537, 30, '3 carrés', 'sucre', 'tablette lait'], ['barre', 'Barre chocolatée', 496, 50, '1 barre', 'sucre', 'mars twix bounty snickers'], ['biscuit', 'Biscuits', 470, 50, '4 biscuits', 'sucre', 'cookie'], ['speculoos', 'Spéculoos', 477, 25, '3 biscuits', 'sucre'],
  ['croissant', 'Croissant', 412, 60, '1 croissant', 'sucre', 'viennoiserie'], ['painchoc', 'Pain au chocolat', 423, 70, '1 pièce', 'sucre', 'couque viennoiserie'], ['brioche', 'Brioche, cramique', 356, 50, '1 tranche', 'sucre', 'craquelin'], ['gaufre', 'Gaufre de Liège', 442, 90, '1 gaufre', 'sucre'],
  ['crepe', 'Crêpe au chocolat', 381, 80, '1 crêpe', 'sucre', 'nutella'], ['donut', 'Donut', 404, 60, '1 donut', 'sucre', 'beignet boule de berlin'], ['muffin', 'Muffin', 429, 90, '1 muffin', 'sucre', 'cupcake'], ['brownie', 'Brownie', 458, 60, '1 part', 'sucre'],
  ['gateau', 'Gâteau au chocolat', 436, 80, '1 part', 'sucre', 'cake anniversaire'], ['tarte', 'Tarte aux fruits', 298, 120, '1 part', 'sucre', 'pommes'], ['cheesecake', 'Cheesecake', 330, 110, '1 part', 'sucre'], ['eclair', 'Éclair', 256, 90, '1 éclair', 'sucre', 'patisserie'],
  ['tiramisu', 'Tiramisu', 241, 120, '1 pot', 'sucre'], ['mousse', 'Mousse au chocolat', 303, 80, '1 pot', 'sucre'], ['danette', 'Crème dessert au chocolat', 130, 125, '1 pot', 'sucre', 'danette pudding'], ['rizlait', 'Riz au lait', 126, 150, '1 pot', 'sucre'],
  ['glace', 'Glace', 167, 120, '2 boules', 'sucre', 'creme glacee'], ['cornet', 'Cornet glacé', 287, 75, '1 cornet', 'sucre', 'cone'], ['bonbon', 'Bonbons', 410, 50, '1 poignée', 'sucre', 'haribo'], ['tartiner', 'Pâte à tartiner', 545, 20, '1 c. à soupe', 'sucre', 'nutella choco'],
  ['chips', 'Chips', 545, 40, '1 bol', 'sale'], ['tortilla', 'Chips de maïs', 495, 40, '1 bol', 'sale', 'nachos doritos tortilla'], ['crackers', 'Biscuits salés', 499, 30, '1 poignée', 'sale', 'crackers tuc apero'], ['cacahuete', 'Cacahuètes salées', 620, 30, '1 poignée', 'sale', 'noix'],
  ['cajou', 'Noix de cajou', 618, 30, '1 poignée', 'sale'], ['pistache', 'Pistaches', 600, 30, '1 poignée', 'sale'], ['fromage', 'Fromage', 338, 40, '1 morceau', 'sale', 'gouda cubes camembert'], ['saucisson', 'Saucisson', 418, 30, '5 tranches', 'sale', 'salami charcuterie'],
  ['pate', 'Pâté', 325, 40, '1 tranche', 'sale', 'charcuterie'], ['olives', 'Olives', 160, 40, '10 olives', 'sale'], ['falafel', 'Falafels', 252, 100, '5 pièces', 'sale'],
  ['soda', 'Soda', 45, 330, '1 canette', 'boire', 'coca cola fanta limonade'], ['jus', 'Jus d’orange', 46, 200, '1 verre', 'boire', 'fruits'], ['energie', 'Boisson énergisante', 48, 250, '1 canette', 'boire', 'red bull monster'], ['chocochaud', 'Chocolat chaud', 70, 250, '1 tasse', 'boire', 'cacao cecemel'],
  ['latte', 'Café au lait', 40, 250, '1 grande tasse', 'boire', 'latte cappuccino'], ['sucremorceau', 'Sucre dans le café', 399, 5, '1 morceau', 'boire'], ['vin', 'Vin ou bulles', 82, 125, '1 verre', 'boire', 'champagne cava'], ['biere', 'Bière', 44, 250, '1 verre', 'boire', 'pils jupiler'],
  ['bieref', 'Bière forte', 68, 330, '1 bouteille', 'boire', 'triple trappiste speciale'], ['alcool', 'Alcool fort', 245, 40, '1 dose', 'boire', 'vodka whisky gin rhum'],
  ['pain', 'Pain', 269, 84, '2 tranches', 'base', 'tartine'], ['baguette', 'Baguette', 287, 80, '1 tiers de baguette', 'base', 'pistolet pain blanc'], ['beurre', 'Beurre', 753, 10, '1 noix', 'base'], ['confiture', 'Confiture', 249, 20, '1 c. à soupe', 'base'],
  ['cereales', 'Céréales sucrées', 398, 45, '1 bol', 'base', 'petit dejeuner'], ['rizcuit', 'Riz cuit', 145, 200, '1 assiette', 'base'], ['puree', 'Purée', 92, 250, '1 assiette', 'base', 'stoemp pommes de terre'], ['pdtcuite', 'Pommes de terre cuites', 81, 200, '1 assiette', 'base'],
  ['pouletcuit', 'Poulet rôti', 213, 150, '1 cuisse', 'base'], ['steak', 'Steak haché cuit', 210, 125, '1 steak', 'base', 'hamburger boeuf'], ['saucisse', 'Saucisse', 282, 120, '1 saucisse', 'base', 'boudin chipolata'], ['saumoncuit', 'Saumon cuit', 205, 130, '1 pavé', 'base'],
  ['oeufdur', 'Œuf dur', 134, 55, '1 œuf', 'base'], ['oeufplat', 'Œuf au plat', 204, 55, '1 œuf', 'base'], ['soupe', 'Soupe de légumes', 39, 300, '1 bol', 'base', 'potage'], ['yaourtf', 'Yaourt aux fruits', 97, 125, '1 pot', 'base', 'yogourt sucre'],
  ['bananef', 'Banane', 90, 120, '1 banane', 'base', 'fruit'], ['raisinf', 'Raisin', 73, 120, '1 petite grappe', 'base', 'fruit'], ['dattes', 'Dattes', 283, 30, '3 dattes', 'base', 'fruit'],
];
/* Aliments des recettes qui se pèsent crus : à dire dans la recherche du journal */
const CRUS = 'poulet hpoulet hboeuf dinde porc riz penne spag orzo vermi nouille quinoa couscous boulg corail saumon colin cabillaud crevette pdt patate'.split(' ');
/* Ce qui revient dans le journal et qui a son équivalent dans les menus */
const VERSENVIE = { pizza: 'pizza', burger: 'burger', burgerp: 'burger', frites: 'frites', pates: 'pates', bolo: 'pates', carbo: 'pates', lasagne: 'italien', choco: 'chocolat', barre: 'chocolat', gateau: 'chocolat', brownie: 'chocolat', mousse: 'chocolat', danette: 'chocolat', kebab: 'wrap', burrito: 'mexicain', fajita: 'mexicain', sushi: 'asiat', nem: 'asiat', rizcant: 'asiat', boulettes: 'belge' };
const RAISONS = [['faim', 'Faim', '« J’avais faim » revient souvent. Ajoute 100 kcal dans Mes portions, ou garde une collation avec des protéines sous la main.'], ['envie', 'Envie', 'Souvent, c’est une envie. Écris-la dans Mes envies : elle aura sa place dans la semaine.'], ['fatigue', 'Fatigue', 'Souvent, c’est la fatigue. Garde un repas tout prêt pour ces soirs-là, et le rituel du coucher.'],
  ['stress', 'Stress', 'Souvent, c’est le stress. Essaie les 5 minutes de respiration, puis mange si tu en as toujours envie.'], ['sortie', 'Sortie', 'Souvent, c’est une sortie. Note-la dans le calendrier : les courses et les menus s’organisent autour.'], ['temps', 'Pas le temps', 'Souvent, c’est le temps qui manque. Dans Mes envies, choisis « Très peu » pour cuisiner plus vite.'],
  ['gout', 'Le plat ne me tentait pas', 'Souvent, le plat ne te tentait pas. Change-le à l’avance, 3 autres idées t’attendent sous chaque plat.'], ['stop', 'Je n’arrivais pas à m’arrêter', '']];