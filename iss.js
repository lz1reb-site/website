/* ISS live tracker: orthographic globe, live position (wheretheiss.at) + local orbit model for the track */
(function(){
var RAD=Math.PI/180,INC=51.64*RAD,PER=92.9*60,N=2*Math.PI/PER,OM=7.2921159e-5;
var API="https://api.wheretheiss.at/v1/satellites/25544";
var P={
en:{ti:"International Space Station",sub:"Live position and orbit",lat:"Latitude",lon:"Longitude",alt:"Altitude",vel:"Speed",vis:"Lighting",v_daylight:"In sunlight",v_eclipsed:"In Earth's shadow",v_visible:"Visible from the ground",over:"Flying over",land:"Land",sea:"Water",dist:"Distance from you",abv:"Above your horizon",blw:"Below your horizon",per:"Orbit period",perv:"92.9 min",orb:"Orbits per day",follow:"Follow ISS",hint:"Drag the globe to turn it",tp:"Last 45 min",tf:"Next 90 min",me:"You",live:"LIVE",off:"Cannot load live data. Retrying…",upd:"Updated",inc:"Orbit inclination"},
bg:{ti:"Международна космическа станция",sub:"Позиция и орбита на живо",lat:"Ширина",lon:"Дължина",alt:"Височина",vel:"Скорост",vis:"Осветеност",v_daylight:"На слънце",v_eclipsed:"В сянката на Земята",v_visible:"Видима от земята",over:"Прелита над",land:"Суша",sea:"Вода",dist:"Разстояние до теб",abv:"Над твоя хоризонт",blw:"Под твоя хоризонт",per:"Период на орбитата",perv:"92,9 мин",orb:"Орбити на денонощие",follow:"Следвай МКС",hint:"Завърти глобуса с влачене",tp:"Последните 45 мин",tf:"Следващите 90 мин",me:"Ти",live:"НА ЖИВО",off:"Няма връзка с данните. Опитвам пак…",upd:"Обновено",inc:"Наклон на орбитата"},
ru:{ti:"Международная космическая станция",sub:"Положение и орбита в реальном времени",lat:"Широта",lon:"Долгота",alt:"Высота",vel:"Скорость",vis:"Освещённость",v_daylight:"На солнце",v_eclipsed:"В тени Земли",v_visible:"Видна с земли",over:"Пролетает над",land:"Суша",sea:"Вода",dist:"Расстояние до вас",abv:"Над вашим горизонтом",blw:"Под вашим горизонтом",per:"Период обращения",perv:"92,9 мин",orb:"Витков в сутки",follow:"Следовать за МКС",hint:"Вращайте глобус перетаскиванием",tp:"Последние 45 мин",tf:"Следующие 90 мин",me:"Вы",live:"LIVE",off:"Нет связи с данными. Повторяю…",upd:"Обновлено",inc:"Наклонение орбиты"},
pl:{ti:"Międzynarodowa Stacja Kosmiczna",sub:"Pozycja i orbita na żywo",lat:"Szerokość",lon:"Długość",alt:"Wysokość",vel:"Prędkość",vis:"Oświetlenie",v_daylight:"W świetle słońca",v_eclipsed:"W cieniu Ziemi",v_visible:"Widoczna z ziemi",over:"Przelatuje nad",land:"Ląd",sea:"Woda",dist:"Odległość od ciebie",abv:"Nad twoim horyzontem",blw:"Pod twoim horyzontem",per:"Okres orbity",perv:"92,9 min",orb:"Okrążeń na dobę",follow:"Śledź ISS",hint:"Przeciągnij, aby obrócić globus",tp:"Ostatnie 45 min",tf:"Następne 90 min",me:"Ty",live:"LIVE",off:"Brak danych na żywo. Ponawiam…",upd:"Zaktualizowano",inc:"Nachylenie orbity"},
de:{ti:"Internationale Raumstation",sub:"Live-Position und Umlaufbahn",lat:"Breite",lon:"Länge",alt:"Höhe",vel:"Geschwindigkeit",vis:"Beleuchtung",v_daylight:"Im Sonnenlicht",v_eclipsed:"Im Erdschatten",v_visible:"Vom Boden aus sichtbar",over:"Fliegt über",land:"Land",sea:"Wasser",dist:"Entfernung zu dir",abv:"Über deinem Horizont",blw:"Unter deinem Horizont",per:"Umlaufzeit",perv:"92,9 Min.",orb:"Umläufe pro Tag",follow:"ISS folgen",hint:"Globus mit der Maus drehen",tp:"Letzte 45 Min.",tf:"Nächste 90 Min.",me:"Du",live:"LIVE",off:"Live-Daten nicht erreichbar. Neuer Versuch…",upd:"Aktualisiert",inc:"Bahnneigung"},
fr:{ti:"Station spatiale internationale",sub:"Position et orbite en direct",lat:"Latitude",lon:"Longitude",alt:"Altitude",vel:"Vitesse",vis:"Éclairage",v_daylight:"En plein soleil",v_eclipsed:"Dans l'ombre de la Terre",v_visible:"Visible depuis le sol",over:"Survole",land:"Terre",sea:"Eau",dist:"Distance jusqu'à vous",abv:"Au-dessus de votre horizon",blw:"Sous votre horizon",per:"Période orbitale",perv:"92,9 min",orb:"Orbites par jour",follow:"Suivre l'ISS",hint:"Faites glisser pour tourner le globe",tp:"45 dernières min",tf:"90 prochaines min",me:"Vous",live:"LIVE",off:"Données en direct indisponibles. Nouvel essai…",upd:"Mis à jour",inc:"Inclinaison de l'orbite"},
pt:{ti:"Estação Espacial Internacional",sub:"Posição e órbita ao vivo",lat:"Latitude",lon:"Longitude",alt:"Altitude",vel:"Velocidade",vis:"Iluminação",v_daylight:"Ao sol",v_eclipsed:"Na sombra da Terra",v_visible:"Visível do solo",over:"Sobrevoando",land:"Terra",sea:"Água",dist:"Distância até você",abv:"Acima do seu horizonte",blw:"Abaixo do seu horizonte",per:"Período orbital",perv:"92,9 min",orb:"Órbitas por dia",follow:"Seguir a ISS",hint:"Arraste para girar o globo",tp:"Últimos 45 min",tf:"Próximos 90 min",me:"Você",live:"LIVE",off:"Sem dados ao vivo. Tentando de novo…",upd:"Atualizado",inc:"Inclinação da órbita"},
es:{ti:"Estación Espacial Internacional",sub:"Posición y órbita en vivo",lat:"Latitud",lon:"Longitud",alt:"Altitud",vel:"Velocidad",vis:"Iluminación",v_daylight:"A la luz del sol",v_eclipsed:"En la sombra de la Tierra",v_visible:"Visible desde el suelo",over:"Sobrevolando",land:"Tierra",sea:"Agua",dist:"Distancia hasta ti",abv:"Sobre tu horizonte",blw:"Bajo tu horizonte",per:"Periodo orbital",perv:"92,9 min",orb:"Órbitas por día",follow:"Seguir la ISS",hint:"Arrastra para girar el globo",tp:"Últimos 45 min",tf:"Próximos 90 min",me:"Tú",live:"LIVE",off:"Sin datos en vivo. Reintentando…",upd:"Actualizado",inc:"Inclinación de la órbita"},
it:{ti:"Stazione Spaziale Internazionale",sub:"Posizione e orbita in diretta",lat:"Latitudine",lon:"Longitudine",alt:"Altitudine",vel:"Velocità",vis:"Illuminazione",v_daylight:"Alla luce del sole",v_eclipsed:"Nell'ombra della Terra",v_visible:"Visibile da terra",over:"Sorvola",land:"Terraferma",sea:"Acqua",dist:"Distanza da te",abv:"Sopra il tuo orizzonte",blw:"Sotto il tuo orizzonte",per:"Periodo orbitale",perv:"92,9 min",orb:"Orbite al giorno",follow:"Segui la ISS",hint:"Trascina per ruotare il globo",tp:"Ultimi 45 min",tf:"Prossimi 90 min",me:"Tu",live:"LIVE",off:"Dati in diretta non disponibili. Riprovo…",upd:"Aggiornato",inc:"Inclinazione orbitale"},
el:{ti:"Διεθνής Διαστημικός Σταθμός",sub:"Ζωντανή θέση και τροχιά",lat:"Γεωγραφικό πλάτος",lon:"Γεωγραφικό μήκος",alt:"Ύψος",vel:"Ταχύτητα",vis:"Φωτισμός",v_daylight:"Στο φως του ήλιου",v_eclipsed:"Στη σκιά της Γης",v_visible:"Ορατός από το έδαφος",over:"Πετάει πάνω από",land:"Ξηρά",sea:"Νερό",dist:"Απόσταση από εσάς",abv:"Πάνω από τον ορίζοντά σας",blw:"Κάτω από τον ορίζοντά σας",per:"Περίοδος τροχιάς",perv:"92,9 λεπτά",orb:"Τροχιές ανά ημέρα",follow:"Ακολούθηση ISS",hint:"Σύρετε για να γυρίσετε τη Γη",tp:"Τελευταία 45 λεπτά",tf:"Επόμενα 90 λεπτά",me:"Εσείς",live:"LIVE",off:"Δεν φορτώνουν τα δεδομένα. Νέα προσπάθεια…",upd:"Ενημερώθηκε",inc:"Κλίση τροχιάς"},
tr:{ti:"Uluslararası Uzay İstasyonu",sub:"Canlı konum ve yörünge",lat:"Enlem",lon:"Boylam",alt:"Yükseklik",vel:"Hız",vis:"Aydınlanma",v_daylight:"Güneş ışığında",v_eclipsed:"Dünya'nın gölgesinde",v_visible:"Yerden görülebilir",over:"Üzerinden geçiyor",land:"Kara",sea:"Su",dist:"Size uzaklık",abv:"Ufkunuzun üzerinde",blw:"Ufkunuzun altında",per:"Yörünge periyodu",perv:"92,9 dk",orb:"Günlük tur sayısı",follow:"ISS'yi takip et",hint:"Küreyi döndürmek için sürükleyin",tp:"Son 45 dk",tf:"Sonraki 90 dk",me:"Siz",live:"CANLI",off:"Canlı veri alınamıyor. Yeniden deneniyor…",upd:"Güncellendi",inc:"Yörünge eğimi"},
ro:{ti:"Stația Spațială Internațională",sub:"Poziție și orbită în direct",lat:"Latitudine",lon:"Longitudine",alt:"Altitudine",vel:"Viteză",vis:"Iluminare",v_daylight:"În lumina soarelui",v_eclipsed:"În umbra Pământului",v_visible:"Vizibilă de la sol",over:"Zboară deasupra",land:"Uscat",sea:"Apă",dist:"Distanța față de tine",abv:"Deasupra orizontului tău",blw:"Sub orizontul tău",per:"Perioada orbitei",perv:"92,9 min",orb:"Orbite pe zi",follow:"Urmărește ISS",hint:"Trage pentru a roti globul",tp:"Ultimele 45 min",tf:"Următoarele 90 min",me:"Tu",live:"LIVE",off:"Date live indisponibile. Reîncerc…",upd:"Actualizat",inc:"Înclinarea orbitei"}};
var ME=null,SKEW=0;function nowMs(){return Date.now()+SKEW}
function loadGeo(){var c=lsGet("lz-geo");if(c&&c.g&&Date.now()-c.t<6*36e5){ME=c.g;return}
  if(window.ISS_DEMO){ME={lat:42.7,lon:23.3};return}
  function save(g){ME=g;try{localStorage.setItem("lz-geo",JSON.stringify({t:Date.now(),g:g}))}catch(e){}stats()}
  if(c&&c.g)ME=c.g;
  fetch("https://ipwho.is/").then(function(r){return r.json()}).then(function(j){if(!j||j.success===false||j.latitude==null)throw 0;save({lat:+j.latitude,lon:+j.longitude,city:j.city||"",cc:j.country_code||""})}).catch(function(){
    fetch("https://get.geojs.io/v1/ip/geo.json").then(function(r){return r.json()}).then(function(j){if(!j||j.latitude==null)throw 0;save({lat:+j.latitude,lon:+j.longitude,city:j.city||"",cc:j.country_code||""})}).catch(function(){})})}
function lang(){var l=document.documentElement.lang||"en";return P[l]?l:"en"}
function t(k){var l=lang();return(P[l]&&P[l][k])||P.en[k]}
function $(i){return document.getElementById(i)}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function mod(a,b){return((a%b)+b)%b}
function wrap(d){return mod(d+180,360)-180}

/* ----- orbit model anchored to a live fix ----- */
var A=null; /* {t0 (s), lat, lon (rad), u0, om0, alt, vel, vis, fp} */
function anchor(t0,la,lo,la2,lo2,extra){
  var s=Math.sin(la)/Math.sin(INC);s=Math.max(-1,Math.min(1,s));var u=Math.asin(s);
  if(la2<la)u=Math.PI-u; /* descending */
  var a=Math.atan2(Math.cos(INC)*Math.sin(u),Math.cos(u));
  A={t0:t0,u0:u,om0:lo-a,alt:extra.alt,vel:extra.vel,vis:extra.vis,fp:extra.fp}}
function at(t){ /* t in seconds -> {lat,lon} degrees */
  var u=A.u0+N*(t-A.t0),lat=Math.asin(Math.sin(INC)*Math.sin(u)),
  lon=A.om0+Math.atan2(Math.cos(INC)*Math.sin(u),Math.cos(u))-OM*(t-A.t0);
  return{lat:lat/RAD,lon:wrap(lon/RAD)}}

/* ----- sun ----- */
function sun(ms){var d=ms/864e5-10957.5,L=280.46+.9856474*d,g=(357.528+.9856003*d)*RAD,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD,e=(23.439-4e-7*d)*RAD,
  dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),gm=(280.46061837+360.98564736629*d)*RAD;
  return{dec:dec,lon:wrap((ra-gm)/RAD)*RAD}}

/* ----- land mask (equirectangular, 720x360) ----- */
var MW=1440,MH=720,mask=null;
function buildMask(){var c=document.createElement("canvas");c.width=MW;c.height=MH;var x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,MW,MH);x.fillStyle="#fff";
  (window.LAND||[]).forEach(function(p){x.beginPath();for(var i=0;i<p.length;i+=2){var px=(p[i]+180)/360*MW,py=(90-p[i+1])/180*MH;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.fill()});
  var d=x.getImageData(0,0,MW,MH).data;mask=new Uint8Array(MW*MH);for(var i=0;i<mask.length;i++)mask[i]=d[i*4]>127?1:0}
function isLand(la,lo){if(!mask)return 0;var x=Math.floor((lo+180)/360*MW)%MW,y=Math.min(MH-1,Math.max(0,Math.floor((90-la)/180*MH)));return mask[y*MW+(x<0?x+MW:x)]}
function landF(la,lo){ /* bilinear 0..1 */
  if(!mask)return 0;var fx=(lo+180)/360*MW-.5,fy=(90-la)/180*MH-.5,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0;
  function g(x,y){x=mod(x,MW);y=y<0?0:y>=MH?MH-1:y;return mask[y*MW+x]}
  return(g(x0,y0)*(1-tx)+g(x0+1,y0)*tx)*(1-ty)+(g(x0,y0+1)*(1-tx)+g(x0+1,y0+1)*tx)*ty}

/* ----- globe ----- */
var cv,cx,SZ=0,off,offx,img,view={lat:20*RAD,lon:0},follow=true,dirty=true,stars=[];
function size(){var w=cv.parentNode.clientWidth,dpr=Math.min(window.devicePixelRatio||1,2);SZ=Math.max(240,Math.min(w,620));cv.style.width=SZ+"px";cv.style.height=SZ+"px";
  cv.width=Math.round(SZ*dpr);cv.height=Math.round(SZ*dpr);cv.dpr=dpr;
  var q=Math.min(Math.round(SZ*dpr),620);off=document.createElement("canvas");off.width=off.height=q;offx=off.getContext("2d");img=offx.createImageData(q,q);dirty=true}
function proj(la,lo){ /* radians -> {x,y (-1..1, y up),z} */
  var dl=lo-view.lon,cp=Math.cos(la);var z=Math.sin(view.lat)*Math.sin(la)+Math.cos(view.lat)*cp*Math.cos(dl);
  return{x:cp*Math.sin(dl),y:Math.cos(view.lat)*Math.sin(la)-Math.sin(view.lat)*cp*Math.cos(dl),z:z}}
function paintSphere(sp){
  var q=off.width,d=img.data,R=q/2,sl=Math.sin(view.lat),cl=Math.cos(view.lat),sd=Math.sin(sp.dec),cd=Math.cos(sp.dec);
  for(var py=0;py<q;py++){var y=-(py+.5-R)/R;
    for(var px=0;px<q;px++){var x=(px+.5-R)/R,r2=x*x+y*y,o=(py*q+px)*4;
      if(r2>=1){d[o+3]=0;continue}
      var z=Math.sqrt(1-r2),la=Math.asin(y*cl+z*sl),lo=view.lon+Math.atan2(x,z*cl-y*sl);
      var lit=Math.sin(la)*sd+Math.cos(la)*cd*Math.cos(lo-sp.lon);
      var k=lit>0.08?1:lit<-0.12?0:(lit+0.12)/0.2;k=k*k*(3-2*k);
      var ld=landF(la/RAD,wrap(lo/RAD)),R0,G0,B0,ice=Math.abs(la)>1.22?1:0;
      var Lr=70+90*k,Lg=90+95*k,Lb=60+40*k;if(ice){Lr=200;Lg=215;Lb=225}
      var Or=10+25*k,Og=28+85*k,Ob=55+120*k;
      R0=Or+(Lr-Or)*ld;G0=Og+(Lg-Og)*ld;B0=Ob+(Lb-Ob)*ld
      var nd=1-k;R0=R0*(1-.55*nd)+4*nd;G0=G0*(1-.55*nd)+6*nd;B0=B0*(1-.45*nd)+16*nd;
      var rim=Math.pow(1-z,3)*70*(.35+.65*k);d[o]=Math.min(255,R0+rim*.5);d[o+1]=Math.min(255,G0+rim*.8);d[o+2]=Math.min(255,B0+rim);d[o+3]=255}}
  offx.putImageData(img,0,0)}
function trackPath(ctx,t0,t1,step,R,cxm,cym){
  var open=false,n=0;ctx.beginPath();
  for(var t=t0;t<=t1;t+=step){var p=at(t),q=proj(p.lat*RAD,p.lon*RAD);
    if(q.z<=0){open=false;continue}
    var X=cxm+q.x*R,Y=cym-q.y*R;if(!open){ctx.moveTo(X,Y);open=true}else ctx.lineTo(X,Y);n++}
  ctx.stroke()}
function draw(){
  if(!cv)return;var c=cx,S=cv.width,dpr=cv.dpr,R=S/2*.86,m=S/2,now=nowMs();
  c.clearRect(0,0,S,S);
  /* atmosphere glow */
  var g=c.createRadialGradient(m,m,R*.98,m,m,R*1.16);g.addColorStop(0,"rgba(90,170,255,.55)");g.addColorStop(1,"rgba(90,170,255,0)");c.fillStyle=g;c.beginPath();c.arc(m,m,R*1.16,0,7);c.fill();
  if(!draw.pv||Math.abs(draw.pv[0]-view.lat)>.002||Math.abs(draw.pv[1]-view.lon)>.002||now-draw.pt>20000||draw.pz!==off){paintSphere(sun(now));draw.pv=[view.lat,view.lon];draw.pt=now;draw.pz=off}c.drawImage(off,m-R,m-R,2*R,2*R);
  /* graticule */
  c.save();c.beginPath();c.arc(m,m,R,0,7);c.clip();c.lineWidth=1*dpr;c.strokeStyle="rgba(255,255,255,.10)";
  for(var lo=-180;lo<180;lo+=30){c.beginPath();var o=false;for(var la=-90;la<=90;la+=3){var q=proj(la*RAD,lo*RAD);if(q.z<=0){o=false;continue}var X=m+q.x*R,Y=m-q.y*R;o?c.lineTo(X,Y):c.moveTo(X,Y);o=true}c.stroke()}
  for(var la2=-60;la2<=60;la2+=30){c.beginPath();var o2=false;for(var lo2=-180;lo2<=180;lo2+=3){var q2=proj(la2*RAD,lo2*RAD);if(q2.z<=0){o2=false;continue}var X2=m+q2.x*R,Y2=m-q2.y*R;o2?c.lineTo(X2,Y2):c.moveTo(X2,Y2);o2=true}c.stroke()}
  if(A){var ts=now/1000;
    c.lineCap="round";c.lineJoin="round";
    c.setLineDash([2*dpr,6*dpr]);c.lineWidth=2.2*dpr;c.strokeStyle="rgba(255,190,90,.75)";trackPath(c,ts-2700,ts,30,R,m,m);
    c.setLineDash([]);c.lineWidth=2.6*dpr;c.strokeStyle="#ffb020";trackPath(c,ts,ts+5400,30,R,m,m);
    /* footprint */
    var p=at(ts),fp=(A.fp||4500)/2/6371,qf=[];c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=1.2*dpr;c.setLineDash([4*dpr,4*dpr]);c.beginPath();var op=false;
    for(var b=0;b<=360;b+=6){var br=b*RAD,la3=Math.asin(Math.sin(p.lat*RAD)*Math.cos(fp)+Math.cos(p.lat*RAD)*Math.sin(fp)*Math.cos(br)),lo3=p.lon*RAD+Math.atan2(Math.sin(br)*Math.sin(fp)*Math.cos(p.lat*RAD),Math.cos(fp)-Math.sin(p.lat*RAD)*Math.sin(la3)),q3=proj(la3,lo3);
      if(q3.z<=0){op=false;continue}var X3=m+q3.x*R,Y3=m-q3.y*R;op?c.lineTo(X3,Y3):c.moveTo(X3,Y3);op=true}
    c.stroke();c.setLineDash([]);
    /* user */
    var me=ME;
    if(me){var qm=proj(me.lat*RAD,me.lon*RAD);if(qm.z>0){var mx=m+qm.x*R,my=m-qm.y*R;c.fillStyle="#00d1b2";c.beginPath();c.arc(mx,my,6*dpr,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=2.5*dpr;c.stroke();c.strokeStyle="rgba(0,209,178,.6)";c.lineWidth=2*dpr;c.beginPath();c.arc(mx,my,11*dpr,0,7);c.stroke();c.font="700 "+13*dpr+"px 'JetBrains Mono',monospace";c.lineWidth=3.5*dpr;c.strokeStyle="rgba(0,0,0,.75)";c.textAlign="center";c.strokeText(t("me"),mx,my+26*dpr);c.fillStyle="#fff";c.fillText(t("me"),mx,my+26*dpr);c.textAlign="start"}}
    /* station */
    var qs=proj(p.lat*RAD,p.lon*RAD);
    if(qs.z>0){var sx=m+qs.x*R,sy=m-qs.y*R,ph=(now%2000)/2000;
      c.strokeStyle="rgba(255,176,32,"+(1-ph)*.8+")";c.lineWidth=2*dpr;c.beginPath();c.arc(sx,sy,(8+ph*26)*dpr,0,7);c.stroke();
      c.fillStyle="#fff";c.strokeStyle="#ffb020";c.lineWidth=3*dpr;c.beginPath();c.arc(sx,sy,7*dpr,0,7);c.fill();c.stroke();
      c.font="700 "+13*dpr+"px 'JetBrains Mono',monospace";c.fillStyle="#fff";c.fillText("ISS",sx+14*dpr,sy-10*dpr)}}
  c.restore();dirty=false}
function loop(){
  if(A&&follow){var p=at(nowMs()/1000),tl=p.lat*RAD*.6,tn=p.lon*RAD;view.lat+=(tl-view.lat)*.06;var dl=wrap((tn-view.lon)/RAD)*RAD;view.lon+=dl*.06;dirty=true}
  draw();
  requestAnimationFrame(loop)}

/* ----- data ----- */
var last=0,failed=0;
function fetchFix(){
  if(window.ISS_DEMO){if(!A)anchor(Math.floor(Date.now()/1000),28*RAD,24*RAD,28.2*RAD,24.2*RAD,{alt:421,vel:27580,vis:"daylight",fp:4560});last=Date.now();stats();return}
  var t1=Date.now();
  fetch(API+"?units=kilometers",{cache:"no-store"}).then(function(r){return r.json()}).then(function(a){
    if(!a||a.latitude==null||!a.timestamp)throw 0;
    var lat=Date.now()-t1;SKEW=a.timestamp*1000+lat/2-Date.now();
    return fetch(API+"/positions?timestamps="+(a.timestamp+20)+"&units=kilometers",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
      if(!j||!j[0])throw 0;var b=j[0];
      anchor(a.timestamp,a.latitude*RAD,a.longitude*RAD,b.latitude*RAD,b.longitude*RAD,{alt:a.altitude,vel:a.velocity,vis:a.visibility,fp:a.footprint});
      failed=0;last=Date.now();$("off").hidden=true;stats()})}).catch(function(){failed++;if(!A)$("off").hidden=false})}
function fmtC(v,pos,neg){return Math.abs(v).toFixed(2)+"° "+(v>=0?pos:neg)}
function nf(v){return Math.round(v).toLocaleString(lang())}
function dist(a,b,c,d){a*=RAD;b*=RAD;c*=RAD;d*=RAD;var x=Math.sin((c-a)/2)**2+Math.cos(a)*Math.cos(c)*Math.sin((d-b)/2)**2;return 2*6371*Math.asin(Math.sqrt(x))}
function stats(){
  if(!A){return}
  var p=at(nowMs()/1000),h="",tiles=[];
  var vis=A.vis||"daylight",me=ME;
  tiles.push([t("lat"),fmtC(p.lat,"N","S")],[t("lon"),fmtC(p.lon,"E","W")],[t("alt"),nf(A.alt||420)+" km"],[t("vel"),nf(A.vel||27600)+" km/h"],[t("vis"),t("v_"+vis)||vis],[t("over"),isLand(p.lat,p.lon)?t("land"):t("sea")]);
  if(me){var dk=dist(p.lat,p.lon,me.lat,me.lon),hz=Math.acos(6371/(6371+(A.alt||420)))*6371;tiles.push([t("dist"),nf(dk)+" km",dk<hz?t("abv"):t("blw"),dk<hz])}
  tiles.push([t("per"),t("perv")],[t("orb"),"15.5"]);
  tiles.forEach(function(x){h+='<div class="st'+(x[3]?' hot':'')+'"><span class="k mono">'+x[0]+'</span><b>'+x[1]+'</b>'+(x[2]?'<em>'+x[2]+'</em>':'')+'</div>'});
  $("sg").innerHTML=h}
function labels(){
  document.title=t("ti")+" – LZ1REB";$("ttl").textContent=t("ti");$("sub").textContent=t("sub");
  $("lg1").textContent=t("tp");$("lg2").textContent=t("tf");$("lg3").textContent=t("me");$("hint").textContent=t("hint");$("fol").textContent=t("follow");$("live").textContent=t("live");$("off").textContent=t("off");stats()}
window.__issLang=labels;
window.initISS=function(){
  cv=$("gl");cx=cv.getContext("2d");buildMask();size();window.addEventListener("resize",size);
  var drag=null;
  cv.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY};follow=false;$("fol").classList.remove("on");cv.setPointerCapture(e.pointerId)});
  cv.addEventListener("pointermove",function(e){if(!drag)return;var k=Math.PI/(SZ*.43*2.4);view.lon-=(e.clientX-drag.x)*k;view.lat=Math.max(-1.4,Math.min(1.4,view.lat+(e.clientY-drag.y)*k));drag={x:e.clientX,y:e.clientY};dirty=true});
  cv.addEventListener("pointerup",function(){drag=null});cv.addEventListener("pointercancel",function(){drag=null});
  $("fol").onclick=function(){follow=true;$("fol").classList.add("on")};$("fol").classList.add("on");
  loadGeo();labels();fetchFix();setInterval(function(){if(!document.hidden)fetchFix()},30000);setInterval(function(){if(A)stats()},1000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-last>30000)fetchFix()});
  if(window.ISS_DEMO)$("demo").hidden=false;
  requestAnimationFrame(loop)};
})();
