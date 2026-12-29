// Partagé par la page d'accueil et la carte
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CAT={broc:['Brocantes et marchés','<path d="M3 3h9l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.5"/>'],expo:['Expos','<path d="M4 4h16v16H4z"/><path d="M4 16l5-5 4 4 3-3 4 4"/>'],concert:['Concerts','<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],scene:['Spectacles et ciné','<path d="M3 7h18v4a2 2 0 000 3v4H3v-4a2 2 0 000-3z"/><path d="M14 7v11"/>'],balade:['Balades et nature','<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>'],atelier:['Ateliers','<path d="M4 20l1-5L16 4l4 4L9 19z"/>'],renc:['Rencontres','<path d="M4 5h16v11H11l-5 4v-4H4z"/>'],sport:['Sport','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/>'],autre:['Fêtes et jeux','<path d="M12 3l2.7 6 6.3.6-4.800 4.300 1.500 6.300L12 17l-5.700 3.200 1.500-6.300L3 9.600 9.300 9z"/>']};
const ico=(c,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${CAT[c][1]}</svg>`;
// Heure de Paris, quel que soit le réglage du téléphone
const paris=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'2-digit',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{j:p.year+p.month+p.day,m:+p.hour*60+ +p.minute}};
const dt=j=>new Date(Date.UTC(2000+ +j.slice(0,2),j.slice(2,4)-1,+j.slice(4))),cle=d=>d.toISOString().slice(2,10).replace(/-/g,''),plus=(j,n)=>cle(new Date(+dt(j)+n*864e5)),dit=(j,o)=>dt(j).toLocaleDateString('fr-FR',{timeZone:'UTC',...o});
const long=j=>dit(j,{weekday:'long',day:'numeric',month:'long'}),mn=s=>+s.slice(0,2)*60+ +s.slice(3),hh=s=>+s.slice(0,2)+' h'+(s.slice(3)==='00'?'':' '+s.slice(3));
// Distances en ligne droite : mètres arrondis à 10, puis kilomètres au-delà de 1 000 m
const dist=m=>m<995?Math.max(10,Math.round(m/10)*10)+' m':(m/1000).toLocaleString('fr-FR',{maximumFractionDigits:1})+' km';
function etat(e,jour){ // ce que propose l'événement le jour choisi : g = 0 en ce moment, 1 à venir
  const t=paris(),auj=jour===t.j,k=Object.keys(e.h).find(k=>e.h[k].includes(jour));
  if(k===undefined)return null;
  if(!k)return auj&&t.m>1080?null:{g:1,o:0,s:'Horaires à vérifier',h:'Horaires à vérifier'};
  const I=k.split(' ').map(z=>{const[a,b]=z.split('-');if(!b)return{a,A:mn(a),B:mn(a),libre:false};let A=mn(a),B=mn(b);if(B<=A)B+=1440;return{a,b,A,B,libre:e.c==='expo'||e.c==='broc'||B-A>=180}}).sort((p,q)=>p.A-q.A),h=I.map(i=>i.b?hh(i.a)+' à '+hh(i.b):'à partir de '+hh(i.a)).join(', ');
  if(!auj)return{g:1,o:I[0].A,s:I[0].libre?h:'À '+hh(I[0].a),h};
  const n=I.find(i=>i.A<=t.m&&t.m<i.B&&i.libre);if(n)return{g:0,o:0,s:'Jusqu\'à '+hh(n.b),h};
  const p=I.find(i=>i.A>t.m);if(!p)return null;const w=p.A-t.m;return{g:1,o:p.A,s:w<=60?`Dans ${w} min, à ${hh(p.a)}`:'À '+hh(p.a),h}}
const prix=e=>['Gratuit','Payant','Gratuit sous condition'][e.p]||'Prix non indiqué';
let KX=73200; // mètres par degré de longitude, à la latitude de la ville
const metres=(e,d)=>Math.hypot((e.y-d.y)*111320,(e.x-d.x)*KX);
const TOUT=1e6; // rayon « Tout Paris »
// Sorties ajoutées par les utilisateurs et relues (base/propositions.sql). Une panne de la base ne bloque jamais la page.
const versSortie=p=>({i:'aj-'+p.id,t:p.titre,l:p.description,c:CAT[p.categorie]?p.categorie:'autre',y:p.lat,x:p.lon,n:p.lieu,a:p.adresse,p:p.prix,d:'',r:-1,k:0,h:{[p.debut?p.debut.slice(0,5)+(p.fin?'-'+p.fin.slice(0,5):''):'']:p.jours.map(j=>j.slice(2).replace(/-/g,''))},u:p.lien});
const lisAjouts=C=>C.ajouts?fetch(C.ajouts.url+'/rest/v1/propositions?select=id,titre,description,categorie,lieu,adresse,lat,lon,jours,debut,fin,prix,lien&ville=eq.'+C.id,{headers:{apikey:C.ajouts.cle},signal:AbortSignal.timeout?.(6000)}).then(r=>r.ok?r.json():[]).then(L=>L.map(versSortie)).catch(()=>[]):Promise.resolve([]);
