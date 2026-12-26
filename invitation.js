const c = window.invitation;
const get = selector => document.querySelector(selector);
function ajouter(parent, tag, texte = "") {
  const element = document.createElement(tag);
  element.textContent = texte;
  parent.append(element);
  return element;
}
for (const el of document.querySelectorAll("[data-t]")) el.textContent = c[el.dataset.t];
const prenom = c.prenom1;
document.title = c.titre + " — " + prenom;
for (const el of document.querySelectorAll(".couple")) el.textContent = prenom;

const video = get("video");
const intro = get("#intro");
const motion = get("#motion");
let reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
const page = get("main");
const mainAnimee = get(".lx-tap");
let transition = false;
let secours;
history.scrollRestoration = "manual";

function afficherCarte() {
  if (transition) return;
  transition = true;
  clearTimeout(secours);
  video.pause();
  page.hidden = false;
  window.scrollTo({top:0,behavior:"instant"});
  intro.inert = true;
  actualiserDefilement();
  intro.classList.add("fondu");
  setTimeout(() => intro.hidden = true, reduit ? 420 : 610);
  setTimeout(() => get("header").classList.add("ouvert"),1000);
}
function mouvement() {
  document.documentElement.classList.toggle("reduit", reduit);
  mainAnimee.dataset.still = String(reduit);
  if (motion) {
    motion.textContent = reduit ? c.reduit : c.mouvement;
    motion.setAttribute("aria-pressed",String(reduit));
  }
  if (reduit && intro.classList.contains("playing")) afficherCarte();
  if (!page.hidden) actualiserDefilement();
}
mouvement();
if (motion) motion.onclick = () => {
  reduit = !reduit;
  mouvement();
};
function montrerAnimation() {
  if (!transition) intro.classList.add("video-prete");
  video.removeEventListener("timeupdate", verifierLecture);
}
function verifierLecture() {
  if (video.currentTime > 0 && video.readyState >= 2) montrerAnimation();
}
video.onended = afficherCarte;
get("#passer").onclick = afficherCarte;
get("#ouvrir").onclick = () => {
  if (transition || intro.classList.contains("playing")) return;
  intro.classList.add("playing");
  musique.play().catch(() => {});
  if (reduit) return afficherCarte();
  get("#passer").hidden = false;
  secours = setTimeout(afficherCarte,14000);
  if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return afficherCarte();
  video.onerror = afficherCarte;
  video.lastElementChild.addEventListener("error", afficherCarte, {once:true});
  // Garder l'enveloppe fermée même si le lecteur retire son poster au clic.
  // timeupdate couvre aussi les lecteurs sans callback de rendu vidéo.
  video.requestVideoFrameCallback?.(montrerAnimation);
  video.addEventListener("timeupdate", verifierLecture);
  video.play().catch(afficherCarte);
};

const debut = new Date(c.date);
// Affichage arabe : année ثم الشهر ثم اليوم (de droite à gauche)
const date = c.date.slice(0,10).split("-").join(" . ");
for (const el of document.querySelectorAll(".date")) {
  el.dir = "ltr";
  el.textContent = date;
}
const heure = Number(c.date.slice(11,13));
const minutes = c.date.slice(14,16);
get("#heure").textContent = (heure % 12 || 12) + (minutes === "00" ? "" : ":" + minutes) + (heure >= 12 ? " مساءً" : " صباحًا");
const adresse = c.lieu + " — " + c.ville;
get("#adresse").textContent = adresse;
get("#plan").href = c.carte || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(adresse);
const chiffres = c.unites.map(unite => {
  const caseTemps = ajouter(get("#compteur"),"span");
  const chiffre = ajouter(caseTemps,"strong");
  caseTemps.append(unite);
  return chiffre;
});
const cadran = chiffres[0].parentElement;
const graduations = Array.from({length:12}, (_, index) =>
  `<path d="M87 2v5" transform="rotate(${index*30} 87 87)"/>`
).join("");
cadran.insertAdjacentHTML("afterbegin", `
  <svg viewBox="0 0 174 174" aria-hidden="true" fill="none">
    <g stroke="#ba964e" stroke-width=".7" opacity=".55">${graduations}</g>
    <circle cx="87" cy="87" r="80" stroke="#bda36a55"/>
    <circle cx="87" cy="87" r="74" stroke="#bda36a44"/>
    <circle class="arc" cx="87" cy="87" r="74" stroke="#a5822f" stroke-width="1.5"
            pathLength="100" transform="rotate(-90 87 87)"/>
    <circle class="aiguille" cx="87" cy="13" r="3.6" fill="#a5822f"/>
  </svg>`);
function actualiser() {
  const secondes = Math.max(0,Math.floor((debut - Date.now()) / 1000));
  const fraction = secondes % 60 / 60;
  cadran.style.setProperty("--progression",fraction * 100);
  cadran.style.setProperty("--angle",fraction * 360 + "deg");
  const temps = [Math.floor(secondes/86400), Math.floor(secondes/3600)%24, Math.floor(secondes/60)%60, secondes%60];
  temps.forEach((valeur,index) => {
    const nombre = String(valeur).padStart(index ? 2 : 1,"0");
    const element = chiffres[index];
    if (element.textContent === nombre) return;
    element.textContent = nombre;
    if (!reduit && index) element.animate([{opacity:0,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:320});
  });
}
actualiser();
setInterval(actualiser,1000);
const programme = get("#horaires");
const horloge = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24"><path d="M12 20.6a8.6 8.6 0 1 0 0-17.2 8.6 8.6 0 0 0 0 17.2z M12 7.6V12l3.2 2 M9 4.4c-1.6-.6-3-.3-4.2 1 1.6.7 3 .4 4.2-1z"/></svg>';
const repere = ajouter(programme,"span");
repere.className = "repere";
repere.innerHTML = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M12 3.2c2.9 2.6 4.3 5 4.3 7.3A4.3 4.3 0 0 1 12 14.8a4.3 4.3 0 0 1-4.3-4.3c0-2.3 1.4-4.7 4.3-7.3z M12 14.8v6 M8.6 17.6c-1.9-.8-3.3-.4-4.3 1.2 1.9.9 3.3.5 4.3-1.2z M15.4 17.6c1.9-.8 3.3-.4 4.3 1.2-1.9.9-3.3.5-4.3-1.2z"/></svg>';
programme.hidden = !c.horaires.length;
for (const [temps,titre] of c.horaires) {
  const ligne = ajouter(programme,"p");
  ligne.insertAdjacentHTML("afterbegin",horloge);
  ajouter(ligne,"strong",temps);
  ajouter(ligne,"span",titre);
}
for (const note of c.consignes) ajouter(get("#notes"),"p",note);
const dialog = get("dialog");
const galerie = get("#photos");
const barre = get(".lx-gal-box-bar");
const suite = get(".lx-gal-more");
const total = c.photos.length;
let positionPhoto = 0;
let debutGeste = null;
// Galerie désactivée pour cette version : elle reste masquée même si des photos sont configurées.
get("#galerie").hidden = true;
barre.hidden = total < 2;

function afficherPhoto(index) {
  positionPhoto = (index + total) % total;
  const image = get("dialog img").cloneNode(false);
  image.src = c.photos[positionPhoto];
  image.alt = c.galerie + " " + (positionPhoto + 1);
  get("dialog img").replaceWith(image);
  get(".lx-gal-box-bar span").textContent = (positionPhoto + 1) + " / " + total;
}
function afficherMiniatures(limite) {
  const nombre = Math.min(limite,total);
  for (let index = galerie.children.length; index < nombre; index++) {
    const bouton = ajouter(galerie,"button");
    bouton.className = "lx-gal-btn";
    bouton.setAttribute("aria-label","تكبير الصورة " + (index+1));
    const image = ajouter(bouton,"img");
    image.loading = "lazy";
    image.decoding = "async";
    image.src = c.photos[index];
    image.alt = "";
    bouton.onclick = () => {
      afficherPhoto(index);
      dialog.showModal();
    };
  }
  galerie.firstElementChild?.classList.toggle("lx-gal-cell--lead",nombre > 1 && nombre % 2 === 1);
  suite.hidden = nombre === total;
  suite.textContent = "+ " + (total-nombre) + " صور أخرى";
}
afficherMiniatures(6);
suite.onclick = () => afficherMiniatures(total);
get(".lx-gal-box-close").onclick = () => dialog.close();
barre.firstElementChild.onclick = () => afficherPhoto(positionPhoto-1);
barre.lastElementChild.onclick = () => afficherPhoto(positionPhoto+1);
dialog.onkeydown = event => {
  if (event.key === "ArrowRight") afficherPhoto(positionPhoto-1);
  if (event.key === "ArrowLeft") afficherPhoto(positionPhoto+1);
};
dialog.onclick = event => {
  if (event.target === dialog && debutGeste !== "glisse") dialog.close();
};
dialog.onpointerdown = event => debutGeste = event.clientX;
dialog.onpointerup = event => {
  if (typeof debutGeste !== "number") return;
  const distance = event.clientX - debutGeste;
  debutGeste = null;
  if (total > 1 && Math.abs(distance) > 44) {
    debutGeste = "glisse";
    afficherPhoto(positionPhoto + (distance > 0 ? 1 : -1));
  }
};
function utc(d) {
  return d.toISOString().slice(0,19).replace(/[-:]/g,"") + "Z";
}
const start = utc(debut);
const end = utc(new Date(+debut + 10800000));
get("#google").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
  action:"TEMPLATE",text:document.title,dates:start+"/"+end,location:adresse
});
const agenda = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Wedding//AR","BEGIN:VEVENT",
  "UID:"+start+"@invitation.local","DTSTAMP:"+utc(new Date()),"DTSTART:"+start,"DTEND:"+end,
  "SUMMARY:"+document.title,"LOCATION:"+adresse,"END:VEVENT","END:VCALENDAR",""].join("\r\n");
get("#iphone").href = URL.createObjectURL(new Blob([agenda],{type:"text/calendar"}));
const apparitionSceaux = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio < .6) continue;
    const sceau = entry.target;
    apparitionSceaux.unobserve(sceau);
    if (reduit) continue;
    sceau.querySelector("path").animate(
      [{strokeDasharray:"1",strokeDashoffset:"1"},{strokeDasharray:"1",strokeDashoffset:"0"}],
      {duration:1250,easing:"cubic-bezier(.45,.05,.25,1)"}
    );
    sceau.animate([
      {filter:"drop-shadow(0 0 0 transparent)"},
      {filter:"drop-shadow(0 0 7px #c9a24bbf)",offset:.55},
      {filter:"drop-shadow(0 0 0 transparent)"}
    ],{duration:1900,delay:350,easing:"ease-out"});
  }
},{threshold:.6});
document.querySelectorAll(".sceau-rsvp").forEach(sceau => apparitionSceaux.observe(sceau));

const rsvp = get("#rsvp");
if (c.lienRSVP) {
  rsvp.href = c.lienRSVP;
  get("#demo").hidden = true;
} else {
  rsvp.href = "#demo";
  rsvp.onclick = event => {
    event.preventDefault();
    get("#demo").hidden = false;
  };
}
const nom = get("input");
const mot = get("textarea");
nom.placeholder = c.nom;
mot.placeholder = c.mot;
for (const phrase of c.suggestions) {
  const bouton = ajouter(get("#suggestions"),"button",phrase);
  bouton.type = "button";
  bouton.onclick = () => mot.value = phrase;
}
function publier(auteur,texte) {
  const ligne = ajouter(get("#livre"),"p");
  ajouter(ligne,"strong",auteur);
  ajouter(ligne,"i",auteur.trim()[0] || "✦");
  ligne.append(texte);
  get("#livre").prepend(ligne);
}
for (const paire of [...c.exemples].reverse()) publier(...paire);
get("form").onsubmit = event => {
  event.preventDefault();
  get("#notice").hidden = false;
  publier(nom.value,mot.value);
  event.target.reset();
};
const boutonFleurs = get("#fleurs");
let dernierBouquet = -Infinity;
if (boutonFleurs) boutonFleurs.onclick = () => {
  const maintenant = performance.now();
  if (maintenant - dernierBouquet < 900) return;
  dernierBouquet = maintenant;
  if (reduit) {
    boutonFleurs.querySelector("span").textContent = "❀ " + c.merci;
    return;
  }

  const aire = ajouter(document.body,"div");
  aire.className = "petales";
  aire.setAttribute("aria-hidden","true");
  const bouton = boutonFleurs.getBoundingClientRect();
  const couleurs = ["#efd79c","#c9a24b","#fff2d8","#e8b5aa","#f2d4c8"];

  // Une gerbe au niveau du bouton, puis des pétales qui tombent dans la fenêtre.
  for (let i=0;i<110;i++) {
    const pluie = i>=40;
    const petale = ajouter(aire,"span");
    const fleur = Math.random() < (pluie ? .85 : .7);
    const taille = 4 + Math.random()*(fleur ? 9 : 3);
    const x = pluie ? Math.random()*innerWidth : bouton.left+bouton.width/2;
    const y = pluie ? -18 : bouton.top+bouton.height/2;
    petale.style.left = x+"px";
    petale.style.top = y+"px";
    petale.style.width = taille+"px";
    petale.style.height = taille*(fleur ? 1.45 : 1)+"px";
    petale.style.borderRadius = fleur ? "85% 20% 75% 30%" : "20%";
    petale.style.background = couleurs[Math.floor(Math.random()*couleurs.length)];

    const derive = (Math.random()-.5)*(pluie ? 210 : 500);
    const envol = pluie ? 260 : -45-Math.random()*190;
    petale.animate([
      {transform:"translate(0,0) rotate(0deg)",opacity:1},
      {transform:`translate(${derive*.55}px,${envol}px) rotate(120deg)`,opacity:1,offset:.36},
      {transform:`translate(${derive}px,${innerHeight-y+35}px) rotate(${150+Math.random()*560}deg)`,opacity:0}
    ],{delay:Math.random()*(pluie ? 1300 : 140),duration:1700+Math.random()*1500,easing:"ease-out",fill:"both"});
  }
  setTimeout(()=>aire.remove(),4600);
};

const musique = new Audio(c.musique);
musique.loop = true;
const audio = get("#audio");
audio.setAttribute("aria-label", c.son);
audio.onclick = () => {
  if (musique.paused) musique.play().catch(() => audio.setAttribute("aria-pressed","false"));
  else musique.pause();
};
musique.onplaying = () => audio.setAttribute("aria-pressed","true");
musique.onpause = () => audio.setAttribute("aria-pressed","false");
get("#mini-plan").href = get("#plan").href;
get("#mini-plan").setAttribute("aria-label",c.plan);
get(".final .hashtag").textContent = "#" + prenom;
const jourLocal = new Date(c.date.slice(0,10)+"T12:00:00");
get("#jour").textContent = jourLocal.toLocaleDateString("ar-EG",{weekday:"long"});
get("#numero").textContent = jourLocal.getDate();
get("#mois").textContent = jourLocal.toLocaleDateString("ar-EG-u-nu-latn",{month:"long",year:"numeric"});
get("#instant").textContent = get("#heure").textContent;
const masque = get("#gratter");
masque.setAttribute("aria-label", c.reveler);
const medaille = get(".lx-date-spin");
function dentelle(rayon, decalage) {
  const segment = 2 * rayon * Math.sin(Math.PI / 16) * .62;
  const points = Array.from({length:17}, (_,index) => {
    const angle = (index + decalage)*Math.PI/8 - Math.PI/2;
    return [80 + rayon*Math.cos(angle),80 + rayon*Math.sin(angle)].join(" ");
  });
  return "M" + points.join(` A${segment} ${segment} 0 0 1 `) + "Z";
}
medaille.innerHTML = `<path class="lx-date-lace" d="${dentelle(63,.5)}"/><path d="${dentelle(57,0)}"/>`;
for (let i=0; i<16; i++) {
  medaille.insertAdjacentHTML("beforeend",`<circle cx="80" cy="${i%2 ? 8.5 : 5}" r="${i%2 ? 1.1 : 1.8}" transform="rotate(${i*22.5} 80 80)" style="animation-delay:${i*.22}s"/>`);
}

const toile = get("#gratter canvas");
const dessin = toile.getContext("2d",{willReadFrequently:true});
const carteDate = get(".lx-date");
let dernierPoint;
let dernierCalcul = 0;
let doigt = null;
function dorer() {
  const largeur = masque.clientWidth;
  const hauteur = masque.clientHeight;
  if (!largeur || masque.classList.contains("ouvert")) return;
  masque.style.setProperty("--luxe-swipe-w", Math.max(60,largeur*.72-34)+"px");
  const ancien = document.createElement("canvas");
  ancien.width = toile.width;
  ancien.height = toile.height;
  if (masque.classList.contains("entame")) ancien.getContext("2d").drawImage(toile,0,0);
  toile.width = largeur*2;
  toile.height = hauteur*2;
  dessin.scale(2,2);
  const or = dessin.createLinearGradient(0,0,largeur,hauteur);
  or.addColorStop(0,"#987639");
  or.addColorStop(.26,"#eddbae");
  or.addColorStop(.5,"#cba24c");
  or.addColorStop(.74,"#eddbae");
  or.addColorStop(1,"#987639");
  dessin.fillStyle = or;
  dessin.fillRect(0,0,largeur,hauteur);
  const lueur = dessin.createRadialGradient(largeur*.5,hauteur*.42,0,largeur*.5,hauteur*.42,Math.max(largeur,hauteur)*.7);
  lueur.addColorStop(0,"#ffffff38");
  lueur.addColorStop(1,"#ffffff00");
  dessin.fillStyle = lueur;
  dessin.fillRect(0,0,largeur,hauteur);
  for (let i=0;i<largeur*hauteur/22;i++) {
    dessin.fillStyle = Math.random()<.5 ? "#ffffff19" : "#0000000f";
    dessin.fillRect(Math.random()*largeur,Math.random()*hauteur,1,1);
  }
  dessin.lineWidth = .7;
  for (let y=0;y<=hauteur+5;y+=26) {
    for (let x=y%52 ? 13 : 0;x<largeur+5;x+=26) {
      dessin.save();
      dessin.translate(x,y);
      dessin.rotate(Math.PI/4);
      dessin.strokeStyle = "#fff2c750";
      dessin.strokeRect(-3.5,-3.5,7,7);
      dessin.strokeStyle = "#89632722";
      dessin.strokeRect(-2.4,-3.5,7,7);
      dessin.restore();
    }
  }
  dessin.lineWidth = 1;
  dessin.strokeStyle = "#fae8b5cc";
  dessin.strokeRect(9.5,9.5,largeur-19,hauteur-19);
  dessin.strokeStyle = "#8f6b3060";
  dessin.strokeRect(13.5,13.5,largeur-27,hauteur-27);
  for (let i=0;i<4;i++) {
    dessin.save();
    dessin.translate(i===1 || i===2 ? largeur-9.5 : 9.5,i>=2 ? hauteur-9.5 : 9.5);
    dessin.rotate(i*Math.PI/2);
    dessin.strokeStyle="#ffedbfcc";
    dessin.beginPath();
    dessin.arc(0,0,11,0,Math.PI/2);
    dessin.stroke();
    dessin.fillStyle="#fff0d0";
    dessin.fillRect(4,4,2,2);
    dessin.restore();
  }
  if (masque.classList.contains("entame")) {
    dessin.globalCompositeOperation="destination-in";
    dessin.drawImage(ancien,0,0,largeur,hauteur);
  }
  dessin.globalCompositeOperation="destination-out";
  dessin.strokeStyle = "#000";
  dessin.lineCap="round";
  dessin.lineWidth=46;

}
const tailleCarte = new ResizeObserver(dorer);
tailleCarte.observe(masque);
function reveler() {
  if (masque.disabled) return;
  tailleCarte.disconnect();
  masque.disabled=true;
  masque.classList.add("ouvert");
  carteDate.removeAttribute("aria-hidden");
  carteDate.setAttribute("tabindex","-1");
  carteDate.focus({preventScroll:true});
  setTimeout(()=>masque.hidden=true,800);
  if (reduit) return;
  carteDate.animate([{transform:"scale(.985)"},{transform:"scale(1.012)",filter:"drop-shadow(0 0 18px #d0a54999)",offset:.45},{transform:"scale(1)"}],{duration:1700,easing:"cubic-bezier(.22,.8,.3,1)"});
  for (let i=0;i<56;i++) {
    const point = ajouter(get("#secret"),"span");
    point.style.cssText="position:absolute;top:50%;left:50%;width:5px;height:5px;border-radius:50%;background:#dbb85e;pointer-events:none";
    const x = (Math.random()-.5)*carteDate.clientWidth;
    const y = (Math.random()-.6)*320;
    point.animate([{opacity:1},{transform:`translate(${x}px,${y}px)`,opacity:0}],{duration:750+Math.random()*600,easing:"ease-out"}).onfinish=()=>point.remove();
  }
}
function verifierGrattage(seuil) {
  const pixels = dessin.getImageData(0,0,toile.width,toile.height).data;
  let effaces=0;
  let total=0;
  for (let y=0;y<toile.height;y+=12) {
    for (let x=0;x<toile.width;x+=12) {
      total++;
      if (pixels[(y*toile.width+x)*4+3]<40) effaces++;
    }
  }
  if (effaces/total>=seuil) reveler();
}
function gratter(event) {
  if (event.pointerId!==doigt || masque.disabled) return;
  const zone=toile.getBoundingClientRect();
  const x=(event.clientX-zone.left)*toile.width/(2*zone.width);
  const y=(event.clientY-zone.top)*toile.height/(2*zone.height);
  dessin.beginPath();
  dessin.moveTo(dernierPoint?.x ?? x,dernierPoint?.y ?? y);
  dessin.lineTo(x,y);
  dessin.stroke();
  dernierPoint={x,y};
  if (event.timeStamp-dernierCalcul>80) {
    dernierCalcul=event.timeStamp;
    verifierGrattage(.46);
  }
}
masque.onpointerdown = event => {
  if (doigt!==null || event.button!==0) return;
  doigt=event.pointerId;
  masque.setPointerCapture(doigt);
  masque.classList.add("entame");
  dernierPoint=null;
  gratter(event);
};
masque.onpointermove=gratter;
masque.onpointerup = masque.onlostpointercapture = event => {
  if (doigt!==event.pointerId) return;
  doigt=null;
  if (!masque.disabled) verifierGrattage(.30);
};
masque.onclick = event => {
  if (event.detail===0) reveler();
};

const lignes = [...document.querySelectorAll("#horaires p")];
const sections = [...document.querySelectorAll("section")];
const fond = get(".fond");
const borner = valeur => Math.max(0,Math.min(1,valeur));
function actualiserDefilement() {
  if (page.hidden) return;
  const hauteur = innerHeight;
  get("header").classList.toggle("defile",scrollY > 36);
  if (lignes.length) {
    const cible = hauteur * .46;
    let active = 0;
    let distance = Infinity;
    lignes.forEach((ligne,index) => {
      const rect = ligne.getBoundingClientRect();
      const ecart = Math.abs(rect.top + rect.height / 2 - cible);
      if (!reduit && ecart < distance) {
        distance = ecart;
        active = index;
      }
    });
    lignes.forEach((ligne,index) => ligne.classList.toggle("actif",index === active));
    const etape = lignes[active];
    repere.style.transform = "translateY(" + (etape.offsetTop + etape.offsetHeight / 2) + "px)";
    const progression = reduit ? 1 : active / Math.max(1,lignes.length - 1);
    programme.style.setProperty("--avancement",progression * 100 + "%");
  }
  fond.style.setProperty("--decalage", (reduit ? 0 : -scrollY*.08)+"px");
  for (const section of sections) {
    const haut = section.offsetTop - scrollY;
    const bas = haut + section.offsetHeight;
    if (bas < -hauteur*.2 || haut > hauteur*1.2) continue;
    const entree = reduit ? 1 : borner((hauteur-haut)/(hauteur*.46));
    const sortie = reduit ? 1 : borner((bas-hauteur*.02)/(hauteur*.42));
    const progression = entree*entree*(3-2*entree);
    const arrivee = .92 * (1 - progression);
    const depart = .92 * (1 - sortie);
    if (section.classList.contains("conseils")) {
      const angle = arrivee * 3.2 - depart * 1.4;
      section.style.transform = `translate3d(${arrivee*22}px,${arrivee*30-depart*14}px,0) rotate(${angle}deg)`;
    } else {
      section.style.transform = `translateY(${arrivee*32-depart*14}px)`;
    }
    section.style.opacity = Math.min(1,.25+progression*1.1)*(.35+sortie*.65);
  }
}
let frame;
function defiler() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(actualiserDefilement);
}
addEventListener("scroll",defiler,{passive:true});
addEventListener("resize",defiler);
document.fonts.ready.then(defiler);
for (let i=0;i<16;i++) {
  const point = ajouter(get("#poussiere"),"span");
  point.style.left = Math.random()*100+"%";
  point.style.top = Math.random()*100+"%";
  point.style.animationDelay = -Math.random()*8+"s";
}

// Accès direct à une section depuis un lien partagé.
if (["#lieu","#galerie","#touches","#calendrier","#presence","#cloture"].includes(location.hash)) {
  intro.hidden = true;
  page.hidden = false;
  document.fonts.ready.then(() => {
    get(location.hash).scrollIntoView({block:["#lieu","#presence","#cloture"].includes(location.hash) ? "center" : "start",behavior:"instant"});
    actualiserDefilement();
  });
}
