/* =====================================================================
   EDIT HERE (dates, times, venues and photos are edited in the admin panel)
   PHOTOS:        placeholder images (Unsplash) shown until photos are uploaded in the admin panel.
                  An empty value shows the D & E monogram instead of a photo.
   MAIN_DEFAULTS: what the site shows until the admin panel saves its own values.
   EVENT_TEXT:    titles and notes of the three celebrations (civil, church, reception), in French and English.
   ===================================================================== */
/* Music played when the seal is broken (the one uploaded in the admin panel wins). */
const MUSIC_FILE = 'assets/audio/perfect-ed-sheeran.m4a';
/* Ou une vidéo YouTube (identifiant après « v= ») : prioritaire sur MUSIC_FILE. Laisser '' pour utiliser le fichier. */
const MUSIC_YOUTUBE = 'cNGjD0VG4R8';
const MUSIC_YOUTUBE_START = 0;   /* seconde de départ dans la vidéo */   /* « Perfect », Ed Sheeran: sound of the official video, from its first note (the snowy opening cut) */
/* Live address of this site: the QR codes use it when the page is opened from a computer (localhost or a file) to print the cards. */
const SITE_URL = 'http://localhost:8000/';
/* true: tout visiteur voit l'invitation et le bouton « Confirmer ma présence ». false: seulement avec un lien personnel ?i=… */
const OPEN_RSVP = true;
/* The couple's photos (assets/img/photos). Each place can be changed in the admin panel.
   The bride and groom portraits keep the D & E monogram until solo portraits are added (couple photos are never cut). */
const PIC = name => `assets/img/photos/${name}.jpg`;
const PHOTOS = {
  hero: PIC('couple-studio-accueil'),   /* the studio embrace on its grey backdrop (the umbrella in the corner retouched away) */
  bride: '', groom: '',
  story: PIC('plage-main-dans-la-main'),   /* beside the Kribi film in « Notre histoire » */
  civil: PIC('plage-noix-de-coco'), religieux: PIC('couple-velours'), reception: PIC('plage-dans-ses-bras'), rsvp: PIC('save-the-date')
};
/* Gallery: the guests' photos first, then these (the couple's photos, except those already on the landing, the programme and the reply window). */
const ALBUM = ['plage-promenade','plage-noix-de-coco','coucher-de-soleil','couple-en-pied','plage-main-dans-la-main','dans-les-vagues','sur-les-rochers'].map(PIC);
const MAIN_DEFAULTS = {
  city:'Yaoundé', deadline:'2026-11-20', showTable:false, photos:{}, music:'', musicStart:0,   /* the default song starts on its first note */
  dress:{ fr:'Bordeaux, champagne & blanc', en:'Burgundy, champagne & white' },
  events:{
    civil:{ date:'2026-12-19', time:'10:00', arrive:'', end:'12:00', map:"Mairie d'Efoulan, Yaoundé",
            venue:{ fr:"Mairie d'Efoulan, Yaoundé", en:"Mairie d'Efoulan, Yaoundé" } },
    religieux:{ date:'2026-12-19', time:'15:00', arrive:'', end:'17:00', map:'Paroisse Saint-Marc, Rond-point Express, Yaoundé',
            venue:{ fr:'Paroisse Saint-Marc, Rond-point Express, Yaoundé', en:'Saint-Marc parish, Rond-point Express, Yaoundé' } },
    reception:{ date:'2026-12-19', time:'19:00', arrive:'', end:'02:00', map:'Afriland Damas, Yaoundé',
            venue:{ fr:'Afriland Damas, Yaoundé', en:'Afriland Damas, Yaoundé' } }
  }
};
const EVENT_TEXT = {
  civil:{ fr:{ short:'Mariage civil', title:'Mariage civil', sub:'À la mairie' },
          en:{ short:'Civil ceremony', title:'Civil ceremony', sub:'At the town hall' } },
  religieux:{ fr:{ short:'Cérémonie religieuse', title:'Cérémonie religieuse', sub:"À l'église" },
              en:{ short:'Church ceremony', title:'Church ceremony', sub:'At the church' } },
  reception:{ fr:{ short:'Réception & soirée', title:'Réception & soirée', sub:'Musique, danse et bonheur',
                   notes:['Une soirée de célébration, de partage, de musique, de danse et surtout de bonheur avec nos familles et nos proches.'] },
              en:{ short:'Reception & party', title:'Reception & party', sub:'Music, dancing and joy',
                   notes:['An evening of celebration, sharing, music, dancing and above all happiness with our families and loved ones.'] } }
};
const DEC_IDS = ['civil','religieux','reception'];

/* ================= Settings from the admin panel (validated, merged over the defaults) ================= */
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v), isTime = v => /^\d{2}:\d{2}$/.test(v);
const isMedia = v => typeof v === 'string' && /^(https:\/\/|data:image\/)/.test(v);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const str = v => typeof v === 'string' && v.trim() ? v.trim() : null;
const copy = o => JSON.parse(JSON.stringify(o));
function cleanText(target, src){ if(isObj(src)) ['fr','en'].forEach(l => { if(str(src[l])) target[l] = str(src[l]); }); }
function cleanMain(r){
  const s = copy(MAIN_DEFAULTS); if(!isObj(r)) return s;
  if(str(r.city)) s.city = str(r.city);
  if(isDate(r.deadline)) s.deadline = r.deadline;
  s.showTable = r.showTable === true;
  cleanText(s.dress, r.dress);
  if(isObj(r.photos)) Object.keys(PHOTOS).forEach(k => { if(isMedia(r.photos[k])) s.photos[k] = r.photos[k]; });
  if(typeof r.music === 'string' && /^(https:\/\/|data:audio\/)/.test(r.music)) s.music = r.music;
  if(typeof r.musicStart === 'number' && r.musicStart >= 0 && r.musicStart < 3600) s.musicStart = r.musicStart;
  if(isObj(r.events)) DEC_IDS.forEach(id => { const e = r.events[id], t = s.events[id]; if(!isObj(e)) return;
    if(isDate(e.date)) t.date = e.date; ['time','end'].forEach(k => { if(isTime(e[k])) t[k] = e[k]; });
    t.arrive = isTime(e.arrive) ? e.arrive : ''; if(str(e.map)) t.map = str(e.map); cleanText(t.venue, e.venue); });
  return s;
}
let SM = cleanMain(null);

/* ================= Personal link: ?i=TOKEN (made in the admin panel) ================= */
const TOKEN = (new URLSearchParams(location.search).get('i') || '').trim();
let INVITE = null, inviteChecked = false;
/* Celebrations shown to this visitor: all of them on the general link, only the invited ones on a personal link. */
const invited = id => !INVITE || !Array.isArray(INVITE.events) || !INVITE.events.length || INVITE.events.includes(id);

let EVENTS = [];
function buildEvents(){
  const tx = (o, l) => o[l] || o.fr;
  const all = DEC_IDS.map(id => { const e = SM.events[id];
    return { id, date:e.date, time:e.time, arrive:e.arrive, end:e.end, map:e.map,
      fr:{ notes:[], ...EVENT_TEXT[id].fr, venue:tx(e.venue,'fr'), dress:tx(SM.dress,'fr') },
      en:{ notes:[], ...EVENT_TEXT[id].en, venue:tx(e.venue,'en'), dress:tx(SM.dress,'en') } }; })
    .sort((a,b) => (a.date + a.time) < (b.date + b.time) ? -1 : 1);
  EVENTS = all.filter(e => invited(e.id));
  if(!EVENTS.length) EVENTS = all;
}
const countdownTo = () => { const d = EVENTS[0]; return new Date(`${d.date}T${d.time}:00+01:00`); };

/* ================= Translations ================= */
const T = {
  fr:{
    'nav.couple':'Les mariés','nav.date':'La date','cp.eyebrow':'Avec joie, nous annonçons','cp.bride':'LA MARIÉE','cp.groom':'LE MARIÉ',
    'cp.daughter':'Fille de','cp.son':'Fils de','cp.bparents':'la famille Mene','cp.gparents':'la famille Deumaga',
    'date.eyebrow':'Réservez la date','cal.all':'{calAll}','cal.hint':'Pour Apple, Google ou Outlook. Chaque célébration a aussi son bouton ci-dessous.',
    'cal.g':'Google Agenda','cal.i':'Apple / Outlook','f.arrive':'ACCUEIL DES INVITÉS','f.start':'DÉBUT','fs.close':'Fermer',
    'nav.invitation':'Invitation','nav.story':'Notre histoire','nav.gifts':'Cadeaux','nav.programme':'Programme','nav.photos':'Photos','nav.guestbook':"Livre d'or",
    'menu.open':'Menu','menu.close':'Fermer','menu.inv':'4 pages','menu.prog':'{datesMenu}','menu.rsvp':'Répondre avant le {decDeadline}',
    'hero.kicker':'Avec leurs familles','hero.dates':'{datesUpper}','hero.place':'{placesUpper}, CAMEROUN',
    'hero.when':'{whenLong} · {places}, Cameroun','hero.tagline':'Un jour, une promesse, une éternité','hero.welcome':'Bienvenue à notre mariage',
    'hero.join':'Joignez-vous à nous pour célébrer notre amour','hero.prog':'Programme de la journée',
    'music.aria':'Musique : lecture ou pause','cd.d':'JOURS','cd.h':'HEURES','cd.m':'MINUTES','cd.s':'SECONDES','cd.done':'Mariés',
    'quote':'Deux cœurs, une histoire, deux familles, <i>une promesse pour la vie.</i>',
    'inv.eyebrow':'Vous êtes invités','inv.title':"L'invitation",'env.label':'Pour notre famille et nos amis',
    'inv.hint':'Brisez le sceau pour ouvrir votre invitation','seal.aria':"Ouvrir l'invitation",
    'op.hint':'Touchez pour ouvrir','op.open':"Ouvrir l'invitation",
    'c1.cap':'LE MARIAGE DE','c1.ribbon':'{datesRibbon}','c1.place':'{places}, Cameroun',
    'c2.cap':'AVEC LEURS FAMILLES','c2.fam':'La famille Mene<span>et</span>la famille Deumaga',
    'c2.req':"ont l'honneur de vous convier<br>au mariage de leurs enfants",'c2.end':'{c2end}',
    'c3.cap':'{monthsUpper}','c3.h':'Les célébrations','c3.table':'VOTRE TABLE AU DÎNER',
    'c4.h':'Merci de répondre','c4.ribbon':'AVANT LE {decDeadlineUpper}','c4.qr':'Code QR pour répondre en ligne',
    'c4.scan':'Scannez pour répondre en ligne.','c4.dress':'Bordeaux, champagne et blanc',
    'v.prev':'Précédent','v.next':'Suivant','v.print':'Imprimer ou PDF','v.reply':'Répondre','v.reseal':"Remettre dans l'enveloppe",
    'story.title':'Notre histoire',
    'story.lead':"Deux cœurs qui se sont trouvés, des éclats de rire et des promenades au bord de l’océan. Pas à pas, nous avons appris à nous connaître, à nous choisir et à rêver d’un même avenir. Bientôt, devant Dieu et les hommes, nous dirons oui pour la vie, entourés de ceux que nous aimons.",
    'story.place':'Kribi, au bord de l’océan',
    'story.close':'Le plus beau chapitre reste à écrire, et nous voulons l’écrire avec vous <i class="heart">♥</i>',
    'prog.eyebrow':'{datesLong}','prog.when':'{whenLong} · {places}','prog.dress':'{dress}','f.map':'Voir la carte','f.mapHide':'Masquer la carte','f.welcome':'Accueil des invités à',
    'f.date':'DATE','f.time':'HEURE','f.place':'LIEU','f.dress':'TENUE','f.dir':'Itinéraire','f.name':'NOM COMPLET',
    'gift.eyebrow':'Votre présence est notre premier cadeau','gift.title':'Liste de mariage',
    'gift.lead':'Avant toute chose, nous souhaitons recevoir de vous :',
    'gift.w1':'Une prière','gift.w1p':'pour notre couple, notre foyer et notre future famille.',
    'gift.w2':'Votre présence','gift.w2p':'à nos côtés, pour partager ces moments uniques avec nous.',
    
    'gift.ideas':'Pour ceux qui souhaitent également nous offrir un cadeau, voici quelques idées :',
    'gift.i1':'Enveloppes ou contribution financière','gift.i2':'Robot ménager','gift.i3':'Articles de décoration','gift.i4':'Éléments décoratifs pour notre intérieur','gift.i5':'Luminaires','gift.i6':'Équipements et accessoires pour la maison','gift.i7':'Tout autre cadeau choisi avec amour, selon vos possibilités',
    'gift.end':'Mais surtout, aucune obligation : votre présence, vos prières et votre amour sont déjà des cadeaux précieux pour nous.',
    'thanks.eyebrow':'Avec gratitude','thanks.title':'Merci',
    'thanks.p1':'À nos parents, nos familles, nos amis et à tous ceux qui nous accompagnent dans cette aventure : merci pour vos prières, votre amour, votre soutien et votre présence.',
    'thanks.p2':'Nous avons hâte de partager avec vous ces moments qui resteront parmi les plus beaux souvenirs de notre vie.','thanks.sign':'Avec amour,',
    'ph.eyebrow':'À travers vos yeux','ph.title':'Vos photos','ph.qr':'Code QR vers cette page',
    'ph.lead':'Chaque invité voit la fête depuis une place différente. Partagez vos photos avec #DELMA2026.',
    'share.h':'Scannez et partagez','share.p':"Visez le code avec l'appareil photo de votre téléphone, puis ajoutez vos photos. Elles apparaissent dans la galerie pour tous.",
    'share.choose':'Choisir des photos','share.upload':'Envoyer',
    'gallery.note':'Quelques-unes de nos photos. Les vôtres s’afficheront ici en premier.',
    'gb.eyebrow':'Quelques mots','gb.lead':'Laissez-nous un souvenir à garder pour toujours.','gb.name':'VOTRE NOM','gb.msg':'VOTRE MESSAGE','gb.submit':"Signer le livre d'or",
    'rsvp.eyebrow':'Confirmation de présence','rsvp.yes':'Avec joie, je serai là','rsvp.no':'Je ne pourrai pas venir',
    'rsvp.closedTitle':'La réponse se fait depuis votre invitation personnelle',
    'rsvp.closedText':'Chaque famille invitée a reçu son propre lien par WhatsApp. Ouvrez-le pour confirmer votre présence : le formulaire vous y attend.',
    'rsvp.closedHelp':'Vous ne l’avez pas reçu ? Rapprochez-vous des mariés ou de leurs familles.',
    'rsvp.lead':'Votre présence compte énormément pour nous. Afin de nous permettre de mieux organiser ces différents moments, merci de confirmer votre présence avant le {decDeadlineFull}.',
    'rsvp.events':'{decWhenUpper}, VOUS SEREZ AU…','ev.civil':'Mariage civil','ev.religieux':'Cérémonie religieuse','ev.reception':'Réception & soirée',
    'rsvp.table':'Votre table : {table}','rsvp.seats':'Votre invitation est valable pour {seats} personne(s).','rsvp.title':'Serez-vous des nôtres ?','rsvp.open':'Confirmer ma présence','rsvp.by':'Merci de répondre avant le {decDeadlineFull}.','rsvp.thanks':'Merci, {n} !','rsvp.yesText':'Votre présence est confirmée pour : {list}. Nous avons hâte de vous voir.','rsvp.noText':'Merci de nous avoir prévenus. Vous nous manquerez, et nous penserons à vous.','rsvp.again':'Modifier ma réponse','rsvp.submit':'Envoyer ma réponse',
    'footer':'{datesUpper}','credit':'Réalisé avec amour par',
    'st.chooseEv':'Choisissez au moins une célébration.','st.rsvpYes':'Merci, {n}. Nous avons hâte de vous voir.','st.rsvpNo':'Merci, {n}. Vous nous manquerez.',
    'st.err':'Non envoyé. Vérifiez votre connexion et réessayez.',
    'st.gbOk':'Signé. Merci pour vos mots.','st.gbEmpty':'Aucun message pour l’instant. Le vôtre peut ouvrir le livre.','st.gbWho':"LE LIVRE D'OR",
    'st.gbLoad':'Les messages n’ont pas pu être chargés. Actualisez la page.',
    'st.sel':'{n} photo(s) sélectionnée(s). Appuyez sur Envoyer.','st.pick':"Choisissez d'abord au moins une photo.",'st.up':'Envoi…',
    'st.upOk':'{n} photo(s) envoyée(s). Merci !','st.upErr':"Échec de l'envoi. Essayez une photo plus petite."
  },
  en:{
    'nav.couple':'The couple','nav.date':'The date','cp.eyebrow':'With joy, we announce','cp.bride':'THE BRIDE','cp.groom':'THE GROOM',
    'cp.daughter':'Daughter of','cp.son':'Son of','cp.bparents':'the Mene family','cp.gparents':'the Deumaga family',
    'date.eyebrow':'Save the date','cal.all':'{calAll}','cal.hint':'For Apple, Google or Outlook. Each celebration also has its own button below.',
    'cal.g':'Google Calendar','cal.i':'Apple / Outlook','f.arrive':'GUESTS WELCOMED','f.start':'STARTS','fs.close':'Close',
    'nav.invitation':'Invitation','nav.story':'Our story','nav.gifts':'Gifts','nav.programme':'Programme','nav.photos':'Photos','nav.guestbook':'Guestbook',
    'menu.open':'Menu','menu.close':'Close','menu.inv':'4 pages','menu.prog':'{datesMenu}','menu.rsvp':'RSVP by {decDeadline}',
    'hero.kicker':'Together with their families','hero.dates':'{datesUpper}','hero.place':'{placesUpper}, CAMEROON',
    'hero.when':'{whenLong} · {places}, Cameroon','hero.tagline':'One day, one promise, forever','hero.welcome':'Welcome to our wedding',
    'hero.join':'Join us to celebrate our love','hero.prog':'The day’s programme',
    'music.aria':'Music: play or pause','cd.d':'DAYS','cd.h':'HOURS','cd.m':'MINUTES','cd.s':'SECONDS','cd.done':'Married',
    'quote':'Two hearts, one story, two families, <i>a promise for life.</i>',
    'inv.eyebrow':'You are invited','inv.title':'The invitation','env.label':'For our family and friends',
    'inv.hint':'Break the seal to open your invitation','seal.aria':'Open the invitation',
    'op.hint':'Tap to open','op.open':'Open the invitation',
    'c1.cap':'THE WEDDING OF','c1.ribbon':'{datesRibbon}','c1.place':'{places}, Cameroon',
    'c2.cap':'TOGETHER WITH THEIR FAMILIES','c2.fam':'The Mene family<span>and</span>the Deumaga family',
    'c2.req':'request the honour of your presence<br>at the marriage of their children','c2.end':'{c2end}',
    'c3.cap':'{monthsUpper}','c3.h':'The celebrations','c3.table':'YOUR TABLE AT DINNER',
    'c4.h':'Kindly reply','c4.ribbon':'BY {decDeadlineUpper}','c4.qr':'QR code to reply online',
    'c4.scan':'Scan to reply online.','c4.dress':'Burgundy, champagne and white',
    'v.prev':'Previous','v.next':'Next','v.print':'Print or save PDF','v.reply':'Reply now','v.reseal':'Put it back in the envelope',
    'story.title':'Our story',
    'story.lead':'Two hearts that found each other, bursts of laughter and walks along the ocean. Step by step, we learned to know each other, to choose each other and to dream of one future. Soon, before God and man, we will say yes for life, surrounded by the people we love.',
    'story.place':'Kribi, by the ocean',
    'story.close':'The most beautiful chapter is still to be written, and we want to write it with you <i class="heart">♥</i>',
    'prog.eyebrow':'{datesLong}','prog.when':'{whenLong} · {places}','prog.dress':'{dress}','f.map':'Show map','f.mapHide':'Hide map','f.welcome':'Guests welcomed at',
    'f.date':'DATE','f.time':'TIME','f.place':'PLACE','f.dress':'DRESS CODE','f.dir':'Get directions','f.name':'FULL NAME',
    'gift.eyebrow':'Your presence is our first gift','gift.title':'Wedding gifts',
    'gift.lead':'Before anything else, what we hope to receive from you:',
    'gift.w1':'A prayer','gift.w1p':'for our marriage, our home and our future family.',
    'gift.w2':'Your presence','gift.w2p':'by our side, to share these unique moments with us.',
    
    'gift.ideas':'For those who would also like to give us a gift, here are a few ideas:',
    'gift.i1':'Envelopes or a financial contribution','gift.i2':'Food processor','gift.i3':'Decorative items','gift.i4':'Decor for our home','gift.i5':'Lighting','gift.i6':'Household equipment and accessories','gift.i7':'Any other gift chosen with love, within your means',
    'gift.end':'Above all, there is no obligation: your presence, your prayers and your love are already precious gifts to us.',
    'thanks.eyebrow':'With gratitude','thanks.title':'Thank you',
    'thanks.p1':'To our parents, our families, our friends and everyone walking with us on this adventure: thank you for your prayers, your love, your support and your presence.',
    'thanks.p2':'We cannot wait to share with you these moments, which will be among the most beautiful memories of our lives.','thanks.sign':'With love,',
    'ph.eyebrow':'Through your eyes','ph.title':'Guest photos','ph.qr':'QR code to this page',
    'ph.lead':'Every guest sees the day from a different seat. Share yours, and tag #DELMA2026.',
    'share.h':'Scan and share','share.p':'Point your phone camera at the code, then add your pictures. They appear in the gallery for everyone.',
    'share.choose':'Choose photos','share.upload':'Upload',
    'gallery.note':'A few of our photos. Yours will appear here first.',
    'gb.eyebrow':'A few words','gb.lead':'Leave us something to keep forever.','gb.name':'YOUR NAME','gb.msg':'YOUR MESSAGE','gb.submit':'Sign the guestbook',
    'rsvp.eyebrow':'Kindly reply','rsvp.yes':'Joyfully, I’ll be there','rsvp.no':'Sadly, I can’t come',
    'rsvp.closedTitle':'Reply from your personal invitation',
    'rsvp.closedText':'Each invited family received its own link on WhatsApp. Open it to confirm your attendance: the form is waiting for you there.',
    'rsvp.closedHelp':'You have not received yours? Please contact the bride and groom or their families.',
    'rsvp.lead':'Your presence means so much to us. To help us organise these moments, please reply by {decDeadlineFull}.',
    'rsvp.events':'{decWhenUpper}, YOU WILL ATTEND…','ev.civil':'Civil ceremony','ev.religieux':'Church ceremony','ev.reception':'Reception &amp; party',
    'rsvp.table':'Your table: {table}','rsvp.seats':'Your invitation is for {seats} person(s).','rsvp.title':'Will you join us?','rsvp.open':'Confirm my attendance','rsvp.by':'Kindly reply by {decDeadlineFull}.','rsvp.thanks':'Thank you, {n}!','rsvp.yesText':'You are confirmed for: {list}. We cannot wait to see you.','rsvp.noText':'Thank you for letting us know. You will be missed, and in our thoughts.','rsvp.again':'Change my answer','rsvp.submit':'Send RSVP',
    'footer':'{datesUpper}','credit':'Made with love by',
    'st.chooseEv':'Choose at least one celebration.','st.rsvpYes':"Thank you, {n}. We can't wait to see you.",'st.rsvpNo':"Thank you, {n}. You'll be missed.",
    'st.err':'Not sent. Check your connection and try again.',
    'st.gbOk':'Signed. Thank you for your words.','st.gbEmpty':'No messages yet. Yours can be the first page of the book.','st.gbWho':'THE GUESTBOOK',
    'st.gbLoad':'Messages could not load. Refresh to try again.',
    'st.sel':'{n} photo(s) selected. Press Upload.','st.pick':'Choose at least one photo first.','st.up':'Uploading…',
    'st.upOk':'{n} photo(s) uploaded. Thank you!','st.upErr':'Upload failed. Try a smaller photo.'
  }
};
let LANG = 'fr';
/* {name} in a text is replaced by V[name] (computed from the settings and the invitation), {n} by the argument. */
let V = {};
const t = (k, n) => (T[LANG][k] ?? k).replace(/\{(\w+)\}/g, (m, v) => v === 'n' ? String(n ?? '') : (v in V ? V[v] : m));
const ev = e => e[LANG];
const tm = s => LANG === 'fr' ? s.replace(':','h') : s;

/* ================= Photos (placeholders until replaced in the admin panel) ================= */
const photoUrl = slot => SM.photos[slot] || PHOTOS[slot];
function setPhoto(el, url){
  el.classList.remove('ph-empty');
  const fallback = () => { el.classList.add('ph-empty'); el.innerHTML = '<span>D &amp; E</span>'; };
  if(!url){ fallback(); return; }
  el.innerHTML = '';
  /* the whole photo is always shown, never cut: a blurred copy of it fills the rest of the frame */
  const img = new Image(); img.alt = ''; img.className = 'ph-main'; if(!el.dataset.eager) img.loading = 'lazy';
  img.onerror = fallback; img.src = url;
  const fill = img.cloneNode(); fill.className = 'ph-fill'; fill.setAttribute('aria-hidden', 'true'); fill.onerror = null;
  el.classList.toggle('cutout', /-detoure[.-]/.test(url));    /* a cut-out (transparent) photo needs no fill and no fading edges */
  el.classList.toggle('cut-at-bottom', /-buste\./.test(url));  /* …except at the bottom when the photo stops at the knees */
  el.append(fill, img);
}
function fillPhotos(root){ (root||document).querySelectorAll('.ph[data-photo]').forEach(el => setPhoto(el, photoUrl(el.dataset.photo))); }

/* ================= Card ornaments ================= */
(function(){
  const G='#dcc293', D='#a98b5e', R='#f6e6d3', C='#2a0b13';   /* champagne, deep champagne, ivory, bordeaux */
  const step = (d,s) => { const L=d,Rt=500-d,Tp=d,B=700-d;
    return `M${L} ${Tp+2*s} H${L+s} V${Tp+s} H${L+2*s} V${Tp} H${Rt-2*s} V${Tp+s} H${Rt-s} V${Tp+2*s} H${Rt} V${B-2*s} H${Rt-s} V${B-s} H${Rt-2*s} V${B} H${L+2*s} V${B-s} H${L+s} V${B-2*s} H${L} Z`; };
  const fan = (x,y,dir) => { let p=''; for(let i=0;i<=8;i++){ const a = Math.PI*(i/8); const dx=Math.cos(a), dy=Math.sin(a)*dir;
      p += `<line x1="${x}" y1="${y}" x2="${(x+dx*26).toFixed(1)}" y2="${(y+dy*26).toFixed(1)}"/>`; }
    return `<rect x="${x-44}" y="${y-8}" width="88" height="16" fill="${C}" stroke="none"/>
      <g stroke="${D}" stroke-width=".8">${p}</g>
      <path d="M${x-26} ${y} A26 26 0 0 ${dir>0?0:1} ${x+26} ${y}" fill="none" stroke="${G}" stroke-width="1"/>
      <path d="M${x-17} ${y} A17 17 0 0 ${dir>0?0:1} ${x+17} ${y}" fill="none" stroke="${G}" stroke-width=".8"/>
      <path d="M${x-44} ${y} H${x-30} M${x+30} ${y} H${x+44}" stroke="${G}" stroke-width="1"/>
      <rect x="${x-5}" y="${y-5}" width="10" height="10" fill="${R}" transform="rotate(45 ${x} ${y})"/>`; };
  const corner = (x,y,sx,sy) => { let p=''; for(let i=0;i<=4;i++){ const a=(Math.PI/2)*(i/4);
      p += `<line x1="0" y1="0" x2="${(Math.cos(a)*30).toFixed(1)}" y2="${(Math.sin(a)*30).toFixed(1)}"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><g stroke="${D}" stroke-width=".7">${p}</g>
      <path d="M30 0 A30 30 0 0 1 0 30" fill="none" stroke="${G}" stroke-width=".9"/><path d="M20 0 A20 20 0 0 1 0 20" fill="none" stroke="${G}" stroke-width=".6"/>
      <rect x="-3.5" y="-3.5" width="7" height="7" fill="${R}" transform="rotate(45)"/></g>`; };
  const side = (x,y) => `<rect x="${x-6}" y="${y-14}" width="12" height="28" fill="${C}"/><rect x="${x-5}" y="${y-5}" width="10" height="10" fill="none" stroke="${G}" transform="rotate(45 ${x} ${y})"/><circle cx="${x}" cy="${y-11}" r="1.4" fill="${G}"/><circle cx="${x}" cy="${y+11}" r="1.4" fill="${G}"/>`;
  const frame = `<svg class="frame" viewBox="0 0 500 700" aria-hidden="true">
    <rect x="12" y="12" width="476" height="676" fill="none" stroke="${D}" stroke-width=".8"/>
    <path d="${step(24,12)}" fill="none" stroke="${G}" stroke-width="1.4"/>
    <path d="${step(33,12)}" fill="none" stroke="${D}" stroke-width=".7"/>
    ${corner(62,62,1,1)}${corner(438,62,-1,1)}${corner(62,638,1,-1)}${corner(438,638,-1,-1)}
    ${fan(250,24,1)}${fan(250,676,-1)}${side(24,350)}${side(476,350)}</svg>`;
  document.querySelectorAll('.card-page').forEach(c => c.insertAdjacentHTML('afterbegin', frame));
  let m = `<circle cx="100" cy="100" r="96" fill="none" stroke="${G}" stroke-width="1"/><circle cx="100" cy="100" r="90" fill="none" stroke="${D}" stroke-width=".6"/>`;
  for(let i=0;i<72;i++){ const a=i*Math.PI*2/72, r1=66, r2 = i%2 ? 80 : 86;
    m += `<line x1="${(100+Math.cos(a)*r1).toFixed(1)}" y1="${(100+Math.sin(a)*r1).toFixed(1)}" x2="${(100+Math.cos(a)*r2).toFixed(1)}" y2="${(100+Math.sin(a)*r2).toFixed(1)}" stroke="${D}" stroke-width=".6"/>`; }
  m += `<circle cx="100" cy="100" r="62" fill="${C}" stroke="${G}" stroke-width="1.2"/><circle cx="100" cy="100" r="56" fill="none" stroke="${D}" stroke-width=".5"/>`;
  [[100,4],[196,100],[100,196],[4,100]].forEach(([x,y]) => m += `<rect x="${x-5}" y="${y-5}" width="10" height="10" fill="${R}" stroke="${C}" stroke-width="2" transform="rotate(45 ${x} ${y})"/>`);
  document.querySelectorAll('#medal-svg,.medal-svg').forEach(el => el.innerHTML = m);
})();

/* ================= Dynamic content per language ================= */
const MONTHS = {fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],
                en:['January','February','March','April','May','June','July','August','September','October','November','December']};
const WEEKDAYS = {fr:['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],
                  en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
const dayOf = date => +date.slice(8, 10);
const monthOf = date => +date.slice(5, 7) - 1;
const yearOf = date => +date.slice(0, 4);
const weekday = date => WEEKDAYS[LANG][new Date(date + 'T12:00:00Z').getUTCDay()];
const longDate = date => `${weekday(date)} ${dayOf(date)} ${MONTHS[LANG][monthOf(date)]} ${yearOf(date)}`;
function dmL(date, lang){ return `${dayOf(date)} ${MONTHS[lang][monthOf(date)]}`; }
const dm = date => dmL(date, LANG);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Dates grouped by month, e.g. 19 and 20 December: [{ y:2026, m:11, days:[19,20] }] */
function groups(dates){
  const out = [];
  [...new Set(dates)].sort().forEach(d => { const y = yearOf(d), m = monthOf(d), g = out[out.length - 1];
    if(g && g.y === y && g.m === m) g.days.push(dayOf(d)); else out.push({ y, m, days:[dayOf(d)] }); });
  return out;
}
const joinWords = (list, and) => list.length > 1 ? list.slice(0, -1).join(', ') + and + list[list.length - 1] : String(list[0]);
const mon3 = m => { const n = MONTHS[LANG][m]; return n.length > 4 ? n.slice(0, 3) + '.' : n; };
/* "19 & 20 décembre" (display) or, with and = ' et ', "19 et 20 décembre" (sentences) */
const datesText = (dates, sep, and, short) => groups(dates).map(g => `${joinWords(g.days, and)} ${short ? mon3(g.m) : MONTHS[LANG][g.m]}`).join(sep);
/* Words of the texts that depend on the dates, the place and what this guest is invited to. */
function computeVars(){
  const dates = [...new Set(EVENTS.map(e => e.date))].sort(), first = dates[0], last = dates[dates.length - 1];
  const fr = LANG === 'fr', and = fr ? ' et ' : ' and ', city = esc(SM.city);
  const upFull = d => `${dm(d)} ${yearOf(d)}`.toUpperCase();
  const when = dates.length > 1 ? (fr ? 'les ' : 'on ') + datesText(dates, and, and) : (fr ? 'le ' : 'on ') + dm(first);
  const display = dates.length > 1 ? `${datesText(dates, ' · ', ' & ')} ${yearOf(last)}` : `${dm(first)} ${yearOf(first)}`;
  V = {
    datesUpper: display.toUpperCase(), datesRibbon: display.toUpperCase(),
    datesLong: dates.length > 1 ? datesText(dates, ' · ', ' & ') : longDate(first),
    datesMenu: datesText(dates, ' · ', ' & ', true),
    places: city, placesUpper: city.toUpperCase(),
    monthsUpper: groups(dates).map(g => MONTHS[LANG][g.m]).join(' & ').concat(' ', yearOf(last)).toUpperCase(),
    c2end: fr ? `à ${city}, ${when}` : `in ${city}, ${when}`,
    decDeadline: dm(SM.deadline), decDeadlineFull: `${dm(SM.deadline)} ${yearOf(SM.deadline)}`, decDeadlineUpper: upFull(SM.deadline),
    decWhenUpper: when.toUpperCase(),
    whenLong: groups(dates).length === 1 ? dates.map((d, i) => `${i && fr ? weekday(d).toLowerCase() : weekday(d)} ${dayOf(d)}`).join(' & ') + ` ${MONTHS[LANG][monthOf(first)]} ${yearOf(first)}` : dates.map(longDate).join(' & '),
    dress: esc(SM.dress[LANG] || SM.dress.fr),
    calAll: fr ? (EVENTS.length > 1 ? `Ajouter les ${EVENTS.length} célébrations` : 'Ajouter au calendrier') : (EVENTS.length > 1 ? `Add all ${EVENTS.length} celebrations` : 'Add to calendar'),
    table: INVITE && INVITE.table ? esc(INVITE.table) : '', seats: INVITE ? String(INVITE.seats) : ''
  };
}
function byDate(){ const d = {}; EVENTS.forEach(e => (d[e.date] = d[e.date] || []).push(e)); return d; }
function renderDays(){
  const d = byDate(), dates = Object.keys(d).sort(), first = dates[0], last = dates[dates.length-1];
  document.getElementById('ics-all').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(EVENTS));
  /* invitation page 3 */
  document.getElementById('p-days').innerHTML = dates.map(k => `
    <div class="drow"><div><div class="badge"><span class="foil">${dayOf(k)}</span></div><span class="wd">${MONTHS[LANG][monthOf(k)].toUpperCase()}</span></div>
    <div>${d[k].map(e => `<div class="ldr"><span class="e">${ev(e).short}</span><span class="dots"></span><span class="t">${tm(e.time)}</span></div>`).join('')}</div></div>`).join('');
}
/* ---- calendar files (Cameroon = UTC+1) ---- */
function utc(date, time, nextDay){
  const dt = new Date(`${date}T${time}:00+01:00`);
  if(nextDay) dt.setUTCDate(dt.getUTCDate()+1);
  return dt.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
}
const span = e => [utc(e.date, e.time), utc(e.date, e.end, e.end < e.time)];
const calTitle = e => `${ev(e).title} · Delice & Emma`;
function gcal(e){ const [a,b] = span(e);
  return 'https://www.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(calTitle(e)) + `&dates=${a}/${b}`
    + '&details=' + encodeURIComponent(ev(e).sub + ' · ' + ev(e).dress) + '&location=' + encodeURIComponent(ev(e).venue); }
function ics(list){
  const x = s => String(s).replace(/([,;\\])/g,'\\$1');
  const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Delice & Emma//Wedding//' + LANG.toUpperCase(),'CALSCALE:GREGORIAN',
    ...list.flatMap(e => { const [a,b] = span(e); return ['BEGIN:VEVENT',`UID:${e.id}-2026@delma-2026`,`DTSTAMP:${stamp}`,`DTSTART:${a}`,`DTEND:${b}`,
      `SUMMARY:${x(calTitle(e))}`,`LOCATION:${x(ev(e).venue)}`,`DESCRIPTION:${x(ev(e).sub + ' · ' + ev(e).dress)}`,'END:VEVENT']; }),
    'END:VCALENDAR'].join('\r\n');
}
const PIN = '<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
/* One column per day, one card per celebration; the map loads only when asked. */
function renderProgramme(){
  const days = byDate(), tl = document.getElementById('timeline');
  tl.innerHTML = Object.keys(days).sort().map(d => `
    <div class="tl-day">
      <div class="tl-date"><span class="tl-n foil">${dayOf(d)}</span><span class="tl-w">${weekday(d)}</span><span class="tl-m">${MONTHS[LANG][monthOf(d)]} ${yearOf(d)}</span></div>
      <div class="tl-events">${days[d].map(e => { const x = ev(e), q = encodeURIComponent(e.map); return `
        <article class="ev-card" id="ev-${e.id}">
          <div class="ph" data-photo="${e.id}"></div>
          <div class="ev-body">
            <p class="ev-time">${tm(e.time)}${e.arrive ? `<small>${t('f.welcome')} ${tm(e.arrive)}</small>` : ''}</p>
            <p class="sub">${x.sub}</p><h3>${x.title}</h3>
            <p class="ev-venue">${PIN}<span>${esc(x.venue)}</span></p>
            ${x.notes.length ? `<ul class="notes">${x.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
            <div class="ev-actions">
              <a class="btn small" href="https://maps.google.com/?q=${q}" target="_blank" rel="noopener">${t('f.dir')}</a>
              <a class="btn small line" href="${gcal(e)}" target="_blank" rel="noopener">+ ${t('cal.g')}</a>
              <a class="btn small line" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics([e]))}" download="${e.id}-delma-2026.ics">+ ${t('cal.i')}</a>
              <button class="btn small line" type="button" data-map="${q}" data-title="${esc(x.title)}" aria-expanded="false">${t('f.map')}</button>
            </div>
            <div class="ev-map" hidden></div>
          </div>
        </article>`; }).join('')}</div>
    </div>`).join('');
  fillPhotos(tl);
}
document.getElementById('timeline').addEventListener('click', e => {
  const b = e.target.closest('[data-map]'); if(!b) return;
  const box = b.closest('.ev-body').querySelector('.ev-map'), open = box.hidden;
  if(open && !box.firstChild){ const f = document.createElement('iframe'); f.title = b.dataset.title; f.loading = 'lazy';
    f.src = `https://maps.google.com/maps?q=${b.dataset.map}&z=15&output=embed`; box.appendChild(f); }
  box.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = t(open ? 'f.mapHide' : 'f.map');
});
function tick(){
  const el = document.getElementById('countdown'), diff = countdownTo() - new Date();
  if(diff <= 0){ el.innerHTML = `<div><b>${t('cd.done')}</b></div>`; return; }
  const d = Math.floor(diff/864e5), h = Math.floor(diff/36e5)%24, m = Math.floor(diff/6e4)%60, sec = Math.floor(diff/1e3)%60, two = n => String(n).padStart(2,'0');
  el.innerHTML = `<div><b>${d}</b><span>${t('cd.d')}</span></div><div><b>${two(h)}</b><span>${t('cd.h')}</span></div><div><b>${two(m)}</b><span><i class="cd-long">${t('cd.m')}</i><i class="cd-short">MIN</i></span></div><div><b>${two(sec)}</b><span><i class="cd-long">${t('cd.s')}</i><i class="cd-short">SEC</i></span></div>`;
}
function applyLang(lang){
  LANG = lang; document.documentElement.lang = lang;
  buildEvents(); computeVars();
  document.querySelectorAll('[data-i18n]').forEach(el => el.innerHTML = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  document.querySelectorAll('.lang-btn').forEach(b => { b.textContent = lang==='fr' ? 'EN' : 'FR'; b.setAttribute('aria-label', lang==='fr' ? 'Switch to English' : 'Passer en français'); });
  document.title = `DELMA 2026 · Delice & Emma · ${V.datesLong.replace(/&amp;/g, '&').replace(/\s*\d{4}$/, '')}`;
  renderDays(); renderProgramme(); tick(); fillPhotos(); loadGuestbook(); applyInvite();
  if(typeof fitCards === 'function') requestAnimationFrame(fitCards);
  document.querySelectorAll('.status').forEach(s => { s.textContent=''; s.className='status'; });
}
document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => applyLang(LANG==='fr' ? 'en' : 'fr')));
setInterval(tick, 1000);

/* ================= Music: starts when the seal is broken, from the moment chosen in the admin panel,
   loops back to that moment, and fades out when the invitation is put back in the envelope ================= */
const mbtn = document.getElementById('music'), audioEl = document.getElementById('audio');
let fade = null;
const musicStart = () => MUSIC_YOUTUBE ? MUSIC_YOUTUBE_START : (SM.musicStart || 0);

/* Two sources behind one small interface: the <audio> file, or a YouTube player (IFrame API). */
const fileSrc = {
  get paused(){ return audioEl.paused; },
  getVol(){ return audioEl.volume; }, setVol(v){ audioEl.volume = v; },
  start(){ const src = SM.music || MUSIC_FILE; if(!src) return Promise.reject();
    if(audioEl.dataset.src !== src){ audioEl.src = src; audioEl.dataset.src = src; }
    audioEl.currentTime = musicStart();
    audioEl.addEventListener('loadedmetadata', () => { if(Math.abs(audioEl.currentTime - musicStart()) > 1) audioEl.currentTime = musicStart(); }, { once:true });
    return audioEl.play(); },
  play(){ return audioEl.play(); }, pause(){ audioEl.pause(); }
};
audioEl.addEventListener('ended', () => { audioEl.currentTime = musicStart(); audioEl.play().catch(() => {}); });

let yt = null, ytReady = false, ytVol = 0, ytPlaying = false, ytPending = false, ytFailed = false;
if(MUSIC_YOUTUBE){
  if(location.protocol === 'file:') console.warn('Musique YouTube : ouvrez le site via http://localhost:8000 (YouTube refuse de jouer depuis un fichier ouvert directement).');
  const box = document.createElement('div'); box.id = 'yt-music';
  /* kept inside the window, tiny and transparent: browsers may pause a player placed far off-screen */
  box.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1;overflow:hidden;';
  document.body.appendChild(box);
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player('yt-music', { width:200, height:200, videoId: MUSIC_YOUTUBE,
      playerVars:{ start: MUSIC_YOUTUBE_START, autoplay:0, controls:0, disablekb:1, playsinline:1, rel:0, origin: location.origin },
      events:{
        onReady: () => { ytReady = true; const f = yt.getIframe(); f.setAttribute('allow', 'autoplay; encrypted-media');
          if(ytPending){ ytPending = false; playMusic(); } },
        onStateChange: e => { ytPlaying = e.data === YT.PlayerState.PLAYING || e.data === YT.PlayerState.BUFFERING;
          if(e.data === YT.PlayerState.PLAYING){ mbtn.classList.add('on'); mbtn.classList.remove('paused'); }
          if(e.data === YT.PlayerState.ENDED){ yt.seekTo(MUSIC_YOUTUBE_START, true); yt.playVideo(); } },
        onError: e => { ytFailed = true; ytPlaying = false;
          console.warn('Musique YouTube : erreur ' + e.data + (e.data === 101 || e.data === 150 || e.data === 153 ? ' (vidéo non intégrable sur un autre site, ou site ouvert sans http://)' : '') + '. Repli sur MUSIC_FILE.');
          if(mbtn.classList.contains('on')) playMusic(); }
      } });
  };
  const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api';
  tag.onerror = () => { ytFailed = true; console.warn('Musique YouTube : impossible de charger le lecteur (connexion ou bloqueur de pub ?).'); };
  document.head.appendChild(tag);
}
const ytSrc = {
  get paused(){ return !ytPlaying; },
  getVol(){ return ytVol; }, setVol(v){ ytVol = v; if(ytReady) yt.setVolume(Math.round(v * 100)); },
  start(){ if(!ytReady){ ytPending = true; return Promise.reject(); }
    yt.unMute(); yt.setVolume(0); yt.seekTo(MUSIC_YOUTUBE_START, true); yt.playVideo(); ytPlaying = true; return Promise.resolve(); },
  play(){ if(ytReady){ yt.playVideo(); ytPlaying = true; } }, pause(){ if(ytReady){ yt.pauseVideo(); ytPlaying = false; } }
};
const music = () => MUSIC_YOUTUBE && !ytFailed ? ytSrc : fileSrc;
const audio = { get paused(){ return music().paused; } };   /* used by the seal and the doors below */

function fadeTo(target, then){
  const m = music(); clearInterval(fade); let v = m.getVol();
  fade = setInterval(() => { v = target > v ? Math.min(target, v + .05) : Math.max(target, v - .08); m.setVol(v);
    if(v === target){ clearInterval(fade); if(then) then(); } }, target > v ? 150 : 60);
}
function playMusic(){
  const m = music(); m.setVol(0);
  Promise.resolve().then(() => m.start()).then(() => { mbtn.classList.add('on'); mbtn.classList.remove('paused'); fadeTo(.7); }).catch(() => {});
}
function stopMusic(){
  mbtn.classList.remove('on'); mbtn.classList.add('paused');
  if(music().paused) return;
  fadeTo(0, () => music().pause());
}
mbtn.onclick = () => { const m = music();
  if(m.paused){ if(!mbtn.classList.contains('on')) return playMusic(); m.play(); mbtn.classList.remove('paused'); }
  else { m.pause(); mbtn.classList.add('paused'); } };

/* ================= Invitation: envelope + viewer ================= */
const stage = document.getElementById('inv-stage'), viewer = document.getElementById('viewer'), track = document.getElementById('track');
const cards = [...track.children], vdots = document.getElementById('v-dots');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('seal').addEventListener('click', () => {
  if(stage.dataset.state !== 'closed') return;
  if(audio.paused) playMusic();   /* already playing when the doors were opened */
  stage.dataset.state = 'opening';
  setTimeout(() => { stage.dataset.state = 'open'; document.getElementById('invcouple').classList.add('open'); viewer.hidden = false; sizeCards(); track.scrollLeft = 0; buildDots(); }, reduce ? 0 : 1800);
});
document.getElementById('reseal').addEventListener('click', () => { stopMusic(); viewer.hidden = true; stage.dataset.state = 'closed'; document.getElementById('invcouple').classList.remove('open'); document.getElementById('invitation').scrollIntoView({behavior: reduce?'auto':'smooth'}); });
/* ================= Opening (personal link): the doors open on the couple, and the music starts ================= */
const opening = document.getElementById('opening'), root = document.documentElement;
function openDoors(){
  if(opening.classList.contains('is-open')) return;
  opening.classList.add('is-open'); root.classList.add('op-reveal');
  playMusic();   /* the tap lets the browser play sound */
  setTimeout(() => { root.classList.remove('opening-on'); opening.hidden = true; }, reduce ? 700 : 3200);
  setTimeout(() => root.classList.remove('op-reveal'), reduce ? 700 : 4800);
}
if(root.classList.contains('opening-on')){
  if('scrollRestoration' in history) history.scrollRestoration = 'manual';   /* the doors always open on the top of the page */
  scrollTo(0, 0);
  opening.addEventListener('click', openDoors);
  document.getElementById('op-open').focus({ preventScroll:true });
} else opening.hidden = true;
const stepW = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
const perView = () => Math.max(1, Math.round(track.clientWidth / stepW()));
const idx = () => Math.round(track.scrollLeft / stepW());
function buildDots(){
  vdots.innerHTML = ''; const pv = perView(), n = Math.ceil(cards.length / pv);
  for(let i=0;i<n;i++){ const b = document.createElement('button'); b.type='button'; b.setAttribute('aria-label', String(i*pv+1));
    b.onclick = () => track.scrollTo({left: i*pv*stepW()}); vdots.appendChild(b); }
  syncDots();
}
function syncDots(){
  const pv = perView(), i = idx();
  [...vdots.children].forEach((b,k) => b.classList.toggle('on', k === Math.round(i/pv)));
  document.getElementById('v-prev').disabled = i <= 0;
  document.getElementById('v-next').disabled = i >= cards.length - pv;
}
document.getElementById('v-prev').onclick = () => track.scrollBy({left: -stepW()*perView()});
document.getElementById('v-next').onclick = () => track.scrollBy({left: stepW()*perView()});
track.addEventListener('scroll', () => requestAnimationFrame(syncDots), {passive:true});
addEventListener('resize', () => { if(!viewer.hidden){ sizeCards(); buildDots(); } });
track.tabIndex = 0;
track.addEventListener('keydown', e => { if(e.key==='ArrowRight') track.scrollBy({left:stepW()}); if(e.key==='ArrowLeft') track.scrollBy({left:-stepW()}); });
addEventListener('beforeprint', () => { viewer.hidden = false; fitCards(); });
addEventListener('afterprint', () => { if(stage.dataset.state !== 'open') viewer.hidden = true; });

/* ================= QR codes ================= */
const base = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? location.href.split('#')[0] : SITE_URL + location.search;
if(typeof QRCode !== 'undefined'){
  new QRCode(document.getElementById('qrcode'), { text: base+'#photos', width:240, height:240, colorDark:'#2e1118', colorLight:'#ffffff' });
  new QRCode(document.getElementById('qr-invite'), { text: base+'#rsvp', width:240, height:240, colorDark:'#2a0b13', colorLight:'#f4e5c6' });
}

/* ================= Storage helpers ================= */
/* One send at a time: a second tap while a reply, wish or photo is being saved is ignored (no duplicates). */
const oneAtATime = handler => async function(e){
  const el = e.currentTarget; if(e.type === 'submit') e.preventDefault();
  if(el.dataset.busy) return; el.dataset.busy = '1';
  const btns = el.tagName === 'FORM' ? [...el.querySelectorAll('button[type=submit], button:not([type])')] : [el];
  btns.forEach(b => b.disabled = true);
  try{ await handler.call(this, e); } finally { delete el.dataset.busy; btns.forEach(b => b.disabled = false); }
};
const fmt = ts => new Date(ts).toLocaleDateString(LANG==='fr' ? 'fr-FR' : 'en-GB', {day:'numeric',month:'long',year:'numeric'});
const newKey = p => p + Date.now() + '-' + Math.random().toString(36).slice(2,7);
function setStatus(id, text, cls){ const s = document.getElementById(id); s.textContent = text; s.className = 'status ' + (cls||''); }
async function loadAll(prefix){
  const listing = await window.storage.list(prefix, true);
  const keys = (listing && listing.keys) || [];
  const res = await Promise.all(keys.map(k => window.storage.get(k, true).catch(() => null)));
  return res.filter(Boolean);
}
/* Rows are written by guests: never trust them to be valid JSON or a real image. */
const parseRow = v => { try{ return JSON.parse(v); }catch(_){ return null; } };
const isImage = v => typeof v === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v);
async function saveKey(key, value){ const r = await window.storage.set(key, value, true); if(!r) throw new Error('save failed'); }
const save = (prefix, value) => saveKey(newKey(prefix), value);
function resize(file, max){
  return new Promise((res, rej) => {
    const img = new Image(), fr = new FileReader();
    fr.onload = e => img.src = e.target.result; fr.onerror = rej;
    img.onload = () => { let w = img.width, h = img.height; const s = Math.min(1, max/Math.max(w,h)); w*=s; h*=s;
      const c = document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(img,0,0,w,h); res(c.toDataURL('image/jpeg',.78)); };
    img.onerror = rej; fr.readAsDataURL(file);
  });
}

/* ================= RSVP: name, yes or no, which celebrations; then a thank-you ================= */
const rsvpBox = document.getElementById('rsvp');
function openRsvp(){
  if(rsvpBox.open) return;
  setMenu(false); applyInvite();
  rsvpBox.showModal(); document.body.classList.add('locked');
  const n = document.getElementById('rsvp-name'); if(!n.value && !document.getElementById('rsvp-ask').hidden) n.focus();
}
rsvpBox.addEventListener('close', () => { document.body.classList.remove('locked'); if(location.hash === '#rsvp') history.replaceState(null, '', location.pathname + location.search); });
document.getElementById('rsvp-close').onclick = () => rsvpBox.close();
rsvpBox.addEventListener('click', e => { if(e.target === rsvpBox) rsvpBox.close(); });
document.addEventListener('click', e => { const a = e.target.closest('a[href="#rsvp"]'); if(!a) return; e.preventDefault(); openRsvp(); });
addEventListener('hashchange', () => { if(location.hash === '#rsvp') openRsvp(); });
document.querySelectorAll('input[name=attending]').forEach(r => r.addEventListener('change', () => {
  document.getElementById('rsvp-events-field').hidden = EVENTS.length < 2 || document.querySelector('input[name=attending]:checked').value === 'no';
}));
document.getElementById('rsvp-form').addEventListener('submit', oneAtATime(async e => {
  e.preventDefault();
  const name = document.getElementById('rsvp-name').value.trim(); if(!name) return;
  const attending = document.querySelector('input[name=attending]:checked').value;
  const events = attending !== 'yes' ? [] : EVENTS.length < 2 ? EVENTS.map(x => x.id) : [...document.querySelectorAll('input[name=rsvp-ev]:checked')].map(i => i.value);
  /* number of people: the places of a personal invitation, otherwise one */
  const data = { name, attending, events, guests: String(INVITE ? INVITE.seats : 1), token: INVITE ? TOKEN : null, lang: LANG, ts: Date.now() };
  if(attending === 'yes' && !events.length){ setStatus('rsvp-status', t('st.chooseEv'), 'err'); return; }
  try{
    await save('rsvp:', JSON.stringify(data));
    const list = EVENTS.filter(x => events.includes(x.id)).map(x => `${ev(x).short} (${dayOf(x.date)} ${mon3(monthOf(x.date))})`);
    document.getElementById('rsvp-done-title').textContent = t('rsvp.thanks', name);
    document.getElementById('rsvp-done-text').textContent = attending === 'yes' ? t('rsvp.yesText').replace('{list}', joinWords(list, LANG === 'fr' ? ' et ' : ' and ')) : t('rsvp.noText');
    document.getElementById('rsvp-ask').hidden = true; document.getElementById('rsvp-done').hidden = false;
    setStatus('rsvp-status', '');
  }catch(_){ setStatus('rsvp-status', t('st.err'), 'err'); }
}));
document.getElementById('rsvp-again').addEventListener('click', () => {
  document.getElementById('rsvp-done').hidden = true; document.getElementById('rsvp-ask').hidden = false; document.getElementById('rsvp-name').focus();
});

/* ================= Guestbook: the messages pass one at a time, each signed with the guest's name ================= */
/* Demo mode only (no database): three sample messages, stored like real ones so they can be deleted from the admin panel. */
const GB_SAMPLES = [
  { name:'Tante Marie', msg:'Que Dieu bénisse votre union et fasse de votre foyer un lieu de paix, de joie et d’amour. Nous sommes si fiers de vous !' },
  { name:'Famille Nana', msg:'Delice et Emma, merci de nous associer à ce grand jour. Tous nos vœux de bonheur pour cette belle aventure à deux.' },
  { name:'John Smith', msg:'Congratulations to you both! Wishing you a lifetime of love, laughter and adventure together.' }
];
async function seedSamples(){
  if(window.storageMode !== 'demo') return false;
  try{ if(localStorage.getItem('delma-gb-samples')) return false; localStorage.setItem('delma-gb-samples', '1'); }catch(_){ return false; }
  const now = Date.now();
  for(const [i, m] of GB_SAMPLES.entries()) await save('gb:', JSON.stringify({ ...m, ts: now - (i + 1) * 36e5 * 7 }));
  return true;
}
let gbI = 0, gbTimer = null;
const gbSlides = () => [...document.querySelectorAll('#gb-stage .gb-slide')];
/* The current message drifts out to the left while the next one glides in from the right. */
function gbShow(i){
  const slides = gbSlides(); if(!slides.length) return;
  const prev = slides.find(x => x.classList.contains('on'));
  gbI = (i + slides.length) % slides.length;
  const next = slides[gbI];
  if(prev && prev !== next){ prev.classList.remove('on'); prev.classList.add('out'); setTimeout(() => prev.classList.remove('out'), 1600); }
  next.classList.remove('out'); next.classList.add('on');
  slides.forEach(x => x.setAttribute('aria-hidden', String(x !== next)));
}
/* The messages keep passing on their own, one every 6 seconds (paused only while the tab is in the background). */
function gbAuto(){
  clearInterval(gbTimer);
  if(gbSlides().length < 2) return;
  gbTimer = setInterval(() => { if(!document.hidden) gbShow(gbI + 1); }, 6000);
}
async function loadGuestbook(){
  const stage = document.getElementById('gb-stage');
  let entries = [];
  try{
    entries = (await loadAll('gb:')).map(r => parseRow(r.value)).filter(n => n && n.msg).sort((a,b) => b.ts - a.ts);
    if(!entries.length && await seedSamples()) return loadGuestbook();
  }catch(_){ stage.innerHTML = `<figure class="gb-slide on"><blockquote>${t('st.gbLoad')}</blockquote></figure>`; return; }
  stage.innerHTML = (entries.length ? entries : [{ msg:t('st.gbEmpty'), name:t('st.gbWho'), empty:true }]).map((n, k) => `
    <figure class="gb-slide" aria-roledescription="message" aria-label="${k + 1} / ${entries.length || 1}">
      <blockquote>${n.empty ? n.msg : esc(n.msg)}</blockquote>
      <figcaption><span class="sig">${n.empty ? n.name : esc(n.name)}</span>${n.ts ? `<small>${fmt(n.ts)}</small>` : ''}</figcaption>
    </figure>`).join('');
  gbShow(Math.min(gbI, Math.max(0, entries.length - 1))); gbAuto();
}
document.getElementById('gb-form').addEventListener('submit', oneAtATime(async e => {
  e.preventDefault();
  const name = document.getElementById('gb-name').value.trim(), msg = document.getElementById('gb-msg').value.trim();
  if(!name || !msg) return;
  try{ await save('gb:', JSON.stringify({name,msg,ts:Date.now()})); setStatus('gb-status', t('st.gbOk'), 'ok'); e.target.reset(); gbI = 0; await loadGuestbook(); }
  catch(_){ setStatus('gb-status', t('st.err'), 'err'); }
}));

/* ================= Guest photos ================= */
async function loadGallery(){
  const g = document.getElementById('gallery'), note = document.getElementById('gallery-note');
  let items = [];
  try{ items = (await loadAll('photo:')).filter(i => isImage(i.value)).sort((a,b) => a.key < b.key ? 1 : -1); }catch(_){}
  /* the guests' photos first, then the couple's: every photo whole */
  note.hidden = items.length > 0;
  g.innerHTML = items.map(i => `<img src="${i.value}" alt="" loading="lazy">`).join('') + ALBUM.map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join('');
}
document.getElementById('photo-input').addEventListener('change', e => { const n = e.target.files.length; setStatus('photo-status', n ? t('st.sel', n) : ''); });
document.getElementById('photo-btn').addEventListener('click', oneAtATime(async () => {
  const input = document.getElementById('photo-input'), files = [...(input.files||[])];
  if(!files.length){ setStatus('photo-status', t('st.pick'), 'err'); return; }
  setStatus('photo-status', t('st.up'));
  let ok = 0;
  for(const f of files){ try{ await save('photo:', await resize(f,1400)); ok++; }catch(_){} }
  if(ok){ setStatus('photo-status', t('st.upOk', ok), 'ok'); input.value=''; loadGallery(); }
  else setStatus('photo-status', t('st.upErr'), 'err');
}));
/* ================= Full-screen photo viewer ================= */
const fs = document.getElementById('fs'); let fsList = [], fsI = 0, fsLast = null;
function fsShow(i){
  fsI = (i + fsList.length) % fsList.length;
  document.getElementById('fs-img').src = fsList[fsI];
  document.getElementById('fs-count').textContent = `${fsI+1} / ${fsList.length}`;
  [...document.getElementById('fs-thumbs').children].forEach((b,k) => { b.classList.toggle('on', k===fsI); if(k===fsI) b.scrollIntoView({block:'nearest',inline:'center'}); });
}
function fsOpen(list, i){
  if(!list.length) return; fsList = list; fsLast = document.activeElement;
  document.getElementById('fs-thumbs').innerHTML = list.map((src,k) => `<button type="button" aria-label="${k+1}"><img src="${src}" alt=""></button>`).join('');
  [...document.getElementById('fs-thumbs').children].forEach((b,k) => b.onclick = () => fsShow(k));
  fs.classList.add('open'); fs.setAttribute('aria-hidden','false'); document.body.classList.add('locked'); fsShow(i);
  document.getElementById('fs-close').focus();
}
function fsClose(){ fs.classList.remove('open'); fs.setAttribute('aria-hidden','true'); document.body.classList.remove('locked'); if(fsLast) fsLast.focus(); }
document.getElementById('fs-close').onclick = fsClose;
document.getElementById('fs-prev').onclick = () => fsShow(fsI-1);
document.getElementById('fs-next').onclick = () => fsShow(fsI+1);
fs.addEventListener('click', e => { if(e.target === fs || e.target.classList.contains('fs-stage')) fsClose(); });
let fsX = null;
fs.addEventListener('touchstart', e => fsX = e.touches[0].clientX, {passive:true});
fs.addEventListener('touchend', e => { if(fsX===null) return; const dx = e.changedTouches[0].clientX - fsX; if(Math.abs(dx) > 40) fsShow(fsI + (dx<0?1:-1)); fsX = null; });
document.addEventListener('keydown', e => { if(!fs.classList.contains('open')) return;
  if(e.key==='ArrowRight') fsShow(fsI+1); if(e.key==='ArrowLeft') fsShow(fsI-1); if(e.key==='Escape') fsClose(); });
document.getElementById('gallery').addEventListener('click', e => {
  const items = [...document.getElementById('gallery').children], hit = e.target.closest('#gallery > *');
  if(!hit || !hit.querySelector && hit.tagName!=='IMG') return;
  const list = items.map(el => el.tagName==='IMG' ? el.src : (el.querySelector('img')||{}).src).filter(Boolean);
  const src = hit.tagName==='IMG' ? hit.src : (hit.querySelector('img')||{}).src;
  if(src) fsOpen(list, list.indexOf(src));
});
/* Only the gallery photos open full screen; the portraits and other photos of the page do not. */

/* ================= Navigation ================= */
const nav = document.getElementById('nav');
const setNavH = () => document.documentElement.style.setProperty('--navH', nav.offsetHeight + 'px');   /* the landing page starts under the menu */
setNavH(); addEventListener('resize', setNavH);
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > innerHeight*0.75), {passive:true});
const menu = document.getElementById('menu'), menuOpen = document.getElementById('menu-open');
function setMenu(open){ menu.classList.toggle('open',open); menu.setAttribute('aria-hidden',!open); menuOpen.setAttribute('aria-expanded',open); document.body.classList.toggle('locked',open); }
menuOpen.onclick = () => setMenu(true);
document.getElementById('menu-close').onclick = () => setMenu(false);
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if(e.key==='Escape') setMenu(false); });
/* The films of « Notre histoire » play muted while they are on screen (the music keeps playing; still images if motion is reduced). */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const filmOn = v => { if(!v.src) v.src = v.dataset.src; return v.play().catch(() => {}); };
(function films(){
  const vids = [...document.querySelectorAll('.film video')];
  if(!vids.length || reduceMotion || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
    if(e.isIntersecting) filmOn(v); else v.pause(); }), { rootMargin:'200px 0px' });
  vids.forEach(v => io.observe(v));
})();
const spy = new IntersectionObserver(entries => entries.forEach(en => { if(en.isIntersecting)
  document.querySelectorAll('[data-sec]').forEach(a => a.classList.toggle('active', a.dataset.sec === en.target.id)); }), { rootMargin:'-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach(s => spy.observe(s));

/* ================= Personal invitation: name, celebrations, places, table ================= */
function applyInvite(){
  const ids = EVENTS.map(e => e.id);
  document.querySelectorAll('input[name=rsvp-ev]').forEach(cb => { const on = ids.includes(cb.value); cb.closest('label').hidden = !on; if(!on) cb.checked = false;
    const e = EVENTS.find(x => x.id === cb.value); if(e) cb.nextElementSibling.textContent = `${ev(e).short} · ${dayOf(e.date)} ${mon3(monthOf(e.date))}`; });
  document.getElementById('rsvp-events-field').hidden = EVENTS.length < 2 || document.querySelector('input[name=attending]:checked').value === 'no';
  /* the doors are addressed to the guest once the invitation is known (the general words if the link is not valid) */
  if(inviteChecked) document.getElementById('op-to').textContent = INVITE ? (LANG === 'fr' ? 'Pour ' : 'For ') + INVITE.name : t('env.label');
  if(!INVITE) return;
  document.querySelectorAll('.env-label').forEach(el => el.textContent = (LANG === 'fr' ? 'Pour ' : 'For ') + INVITE.name);
  const name = document.getElementById('rsvp-name'); if(!name.value) name.value = INVITE.name;
  const seats = document.getElementById('rsvp-seats'); seats.hidden = false; seats.innerHTML = t('rsvp.seats');
  const table = document.getElementById('rsvp-table'); table.hidden = !INVITE.table; table.innerHTML = INVITE.table ? t('rsvp.table') : '';
  /* the reception table on page 3 of the invitation (shown when the table option is on in the admin panel) */
  const onCard = !!(INVITE.table && EVENTS.some(e => e.id === 'reception'));
  document.getElementById('p-table').hidden = !onCard; document.getElementById('p-table-name').textContent = onCard ? INVITE.table : '';
  if(typeof fitCards === 'function') requestAnimationFrame(fitCards);
}

/* ================= Start ================= */
applyLang('fr');
document.body.classList.toggle('invited', OPEN_RSVP);   /* tout de suite, sans attendre le chargement des réglages */
loadGallery();
(async () => {
  const [main, inv] = await Promise.all([window.siteData.getSettings('mariage'), TOKEN ? window.siteData.getInvite(TOKEN, 'dec') : null]);
  SM = cleanMain(main);
  if(inv && inv.name) INVITE = inv;
  inviteChecked = true;
  /* only registered guests reply: the form and the RSVP buttons appear with a personal invitation */
  document.body.classList.toggle('invited', !!INVITE || OPEN_RSVP);
  applyLang(INVITE && INVITE.lang === 'en' ? 'en' : LANG);
  if(location.hash === '#rsvp') openRsvp();
})();

/* ================= Keep every card page inside its frame ================= */
function fitCards(){
  document.querySelectorAll('.card-page .cp').forEach(cp => {
    let inner = cp.querySelector(':scope > .fit');
    if(!inner){ inner = document.createElement('div'); inner.className = 'fit'; while(cp.firstChild) inner.appendChild(cp.firstChild); cp.appendChild(inner); }
    inner.style.transform = 'none';
    const H = cp.clientHeight, W = cp.clientWidth; if(!H || !W) return;
    const s = Math.min(1, H / inner.offsetHeight, W / inner.scrollWidth);
    if(s < 1) inner.style.transform = `scale(${(s * 0.97).toFixed(3)})`;
  });
}
addEventListener('resize', () => requestAnimationFrame(fitCards));
addEventListener('beforeprint', fitCards);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitCards);

const CARD_CONTROLS = '.viewer-ctrl';
/* ================= Opened invitation: pages sized to the screen =================
   As many whole pages side by side as fit at a readable width, never taller than the
   space under the menu, and the strip sized to exactly those pages: no page is cut off. */
function sizeCards(){
  const tr = document.getElementById('track'), vw = document.getElementById('viewer');
  if(vw.hidden) return;
  const READ = 320, FLOOR = 228, MAX = 620, gap = innerWidth <= 760 ? 14 : 28;
  tr.style.width = '';
  const cs = getComputedStyle(tr), padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const avail = vw.clientWidth - padX;
  const below = [...vw.querySelectorAll(CARD_CONTROLS)].reduce((h, el) => h + el.offsetHeight, 0);
  const navH = document.getElementById('nav').getBoundingClientRect().height;
  const byH = Math.max(FLOOR, (innerHeight - navH - below - padY - 16) / 1.4);
  const widthFor = n => Math.min(MAX, byH, avail, (avail - gap * (n - 1)) / n);
  let n = tr.children.length; while(n > 1 && widthFor(n) < READ) n--;
  const w = Math.floor(widthFor(n)), total = n * w + (n - 1) * gap + padX;
  [tr, vw].forEach(el => el.style.setProperty('--cardW', w + 'px'));
  Object.assign(tr.style, { gridAutoColumns: w + 'px', gap: gap + 'px', width: total + 'px', maxWidth: '100%', marginLeft: 'auto', marginRight: 'auto', justifyContent: 'start' });
  vw.querySelectorAll(CARD_CONTROLS).forEach(el => Object.assign(el.style, { maxWidth: total + 'px', marginLeft: 'auto', marginRight: 'auto' }));
  requestAnimationFrame(fitCards);
}
