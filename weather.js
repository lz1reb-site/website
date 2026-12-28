/* Weather card for the hero: location from the visitor's IP, forecast from Open-Meteo, animated scene. */
(function(){
"use strict";
var L={
en:{g:["Grey line · live", "Day", "Night", "Grey line", "Sun"],ttl:"Weather at your QTH",c:["Clear","Partly cloudy","Overcast","Fog","Drizzle","Rain","Snow","Showers","Thunderstorm"],fl:"Feels like",wd:"Wind",hu:"Humidity",sr:"Sunrise",ss:"Sunset",ip:"Approximate location by IP",gl:"Grey line: good DX window",un:"Tap the temperature for °C/°F",demo:"Demo · tap the scene"},
bg:{g:["Сива линия · на живо", "Ден", "Нощ", "Сива линия", "Слънце"],ttl:"Времето при теб (QTH)",c:["Ясно","Частично облачно","Облачно","Мъгла","Ръмеж","Дъжд","Сняг","Превалявания","Гръмотевична буря"],fl:"Усеща се като",wd:"Вятър",hu:"Влажност",sr:"Изгрев",ss:"Залез",ip:"Приблизително място по IP",gl:"Сива линия: добър прозорец за DX",un:"Натисни температурата за °C/°F",demo:"Демо · натисни сцената"},
ru:{g:["Серая линия · онлайн", "День", "Ночь", "Серая линия", "Солнце"],ttl:"Погода на вашем QTH",c:["Ясно","Переменная облачность","Пасмурно","Туман","Морось","Дождь","Снег","Ливни","Гроза"],fl:"Ощущается как",wd:"Ветер",hu:"Влажность",sr:"Восход",ss:"Закат",ip:"Примерное место по IP",gl:"Серая линия: хорошее окно для DX",un:"Нажмите на температуру: °C/°F",demo:"Демо · нажмите на сцену"},
pl:{g:["Szara linia · na żywo", "Dzień", "Noc", "Szara linia", "Słońce"],ttl:"Pogoda w Twoim QTH",c:["Bezchmurnie","Częściowe zachmurzenie","Pochmurno","Mgła","Mżawka","Deszcz","Śnieg","Przelotne opady","Burza"],fl:"Odczuwalna",wd:"Wiatr",hu:"Wilgotność",sr:"Wschód",ss:"Zachód",ip:"Przybliżona lokalizacja wg IP",gl:"Szara linia: dobre okno na DX",un:"Dotknij temperatury: °C/°F",demo:"Demo · dotknij sceny"},
de:{g:["Graue Linie · live", "Tag", "Nacht", "Graue Linie", "Sonne"],ttl:"Wetter an deinem QTH",c:["Klar","Teils bewölkt","Bedeckt","Nebel","Nieselregen","Regen","Schnee","Schauer","Gewitter"],fl:"Gefühlt",wd:"Wind",hu:"Luftfeuchte",sr:"Sonnenaufgang",ss:"Sonnenuntergang",ip:"Ungefährer Standort per IP",gl:"Graue Linie: gutes DX-Fenster",un:"Temperatur antippen: °C/°F",demo:"Demo · Szene antippen"},
fr:{g:["Ligne grise · en direct", "Jour", "Nuit", "Ligne grise", "Soleil"],ttl:"Météo à votre QTH",c:["Dégagé","Partiellement nuageux","Couvert","Brouillard","Bruine","Pluie","Neige","Averses","Orage"],fl:"Ressenti",wd:"Vent",hu:"Humidité",sr:"Lever du soleil",ss:"Coucher du soleil",ip:"Position approximative par IP",gl:"Ligne grise : bonne fenêtre DX",un:"Touchez la température : °C/°F",demo:"Démo · touchez la scène"},
pt:{g:["Linha cinzenta · ao vivo", "Dia", "Noite", "Linha cinzenta", "Sol"],ttl:"Tempo no seu QTH",c:["Céu limpo","Parcialmente nublado","Encoberto","Nevoeiro","Garoa","Chuva","Neve","Aguaceiros","Trovoada"],fl:"Sensação",wd:"Vento",hu:"Humidade",sr:"Nascer do sol",ss:"Pôr do sol",ip:"Localização aproximada por IP",gl:"Linha cinzenta: boa janela para DX",un:"Toque na temperatura: °C/°F",demo:"Demo · toque na cena"},
es:{g:["Línea gris · en vivo", "Día", "Noche", "Línea gris", "Sol"],ttl:"El tiempo en tu QTH",c:["Despejado","Parcialmente nublado","Nublado","Niebla","Llovizna","Lluvia","Nieve","Chubascos","Tormenta"],fl:"Sensación",wd:"Viento",hu:"Humedad",sr:"Amanecer",ss:"Atardecer",ip:"Ubicación aproximada por IP",gl:"Línea gris: buena ventana para DX",un:"Toca la temperatura: °C/°F",demo:"Demo · toca la escena"},
it:{g:["Linea grigia · dal vivo", "Giorno", "Notte", "Linea grigia", "Sole"],ttl:"Meteo al tuo QTH",c:["Sereno","Parzialmente nuvoloso","Coperto","Nebbia","Pioggerella","Pioggia","Neve","Rovesci","Temporale"],fl:"Percepita",wd:"Vento",hu:"Umidità",sr:"Alba",ss:"Tramonto",ip:"Posizione approssimativa via IP",gl:"Linea grigia: buona finestra DX",un:"Tocca la temperatura: °C/°F",demo:"Demo · tocca la scena"},
el:{g:["Γκρίζα γραμμή · ζωντανά", "Ημέρα", "Νύχτα", "Γκρίζα γραμμή", "Ήλιος"],ttl:"Ο καιρός στο QTH σου",c:["Αίθριος","Λίγα σύννεφα","Συννεφιά","Ομίχλη","Ψιχάλες","Βροχή","Χιόνι","Βροχοπτώσεις","Καταιγίδα"],fl:"Αίσθηση",wd:"Άνεμος",hu:"Υγρασία",sr:"Ανατολή",ss:"Δύση",ip:"Κατά προσέγγιση θέση από IP",gl:"Γκρίζα γραμμή: καλό παράθυρο DX",un:"Πάτα τη θερμοκρασία: °C/°F",demo:"Demo · πάτα τη σκηνή"},
tr:{g:["Gri hat · canlı", "Gündüz", "Gece", "Gri hat", "Güneş"],ttl:"QTH'ndaki hava",c:["Açık","Parçalı bulutlu","Kapalı","Sis","Çise","Yağmur","Kar","Sağanak","Gök gürültülü fırtına"],fl:"Hissedilen",wd:"Rüzgâr",hu:"Nem",sr:"Gün doğumu",ss:"Gün batımı",ip:"IP'ye göre yaklaşık konum",gl:"Gri hat: iyi DX penceresi",un:"Sıcaklığa dokun: °C/°F",demo:"Demo · sahneye dokun"},
ro:{g:["Linia gri · în direct", "Zi", "Noapte", "Linia gri", "Soare"],ttl:"Vremea la QTH-ul tău",c:["Senin","Parțial noros","Noros","Ceață","Burniță","Ploaie","Zăpadă","Averse","Furtună"],fl:"Se simte ca",wd:"Vânt",hu:"Umiditate",sr:"Răsărit",ss:"Apus",ip:"Locație aproximativă după IP",gl:"Linie gri: fereastră bună pentru DX",un:"Atinge temperatura: °C/°F",demo:"Demo · atinge scena"}};
/* scene types: 0 clear, 1 partly, 2 overcast, 3 fog, 4 drizzle, 5 rain, 6 snow, 7 showers, 8 storm */
function kind(code){
  if(code<=1)return 0;if(code===2)return 1;if(code===3)return 2;if(code===45||code===48)return 3;
  if(code>=51&&code<=57)return 4;if(code>=61&&code<=67)return 5;if(code>=71&&code<=77)return 6;
  if(code>=80&&code<=82)return 7;if(code===85||code===86)return 6;if(code>=95)return 8;return 2}
var SKY={ /* top, bottom, [day,night] */
  0:[["#2f8cf0","#9fd4ff"],["#050918","#1a2a58"]],1:[["#4a90d9","#b4d6f2"],["#0a0f22","#26335c"]],
  2:[["#6f7d90","#b8c2cf"],["#12162a","#2c3550"]],3:[["#8f9ba7","#d0d6dc"],["#1b2130","#454e5e"]],
  4:[["#5b6c82","#9eaabb"],["#10162a","#2a3550"]],5:[["#445571","#8190a6"],["#0c1224","#222c46"]],
  6:[["#8196ad","#dbe6f0"],["#1a2640","#4a5d7c"]],7:[["#4a5a74","#8696ab"],["#0c1224","#222c46"]],
  8:[["#262b44","#555c78"],["#080a18","#1c2038"]]};
var IMP={US:1,BS:1,BZ:1,KY:1,LR:1,PW:1,FM:1,MH:1};
var DEMO=[
  {city:"London, GB",la:51.5,lg:-0.12,code:1,day:1,t:14,f:12,h:72,w:19,wd:240,cc:"GB",hi:[15,14,13,16,12],lo:[8,7,6,9,5],fc:[1,2,61,0,3],rise:6,set:18},
  {city:"Sofia, BG",la:42.7,lg:23.3,code:95,day:1,t:24,f:25,h:68,w:34,wd:200,cc:"BG",hi:[24,22,20,23,25],lo:[16,15,13,14,16],fc:[95,80,3,1,0],rise:5.5,set:20},
  {city:"Oslo, NO",la:59.9,lg:10.75,code:73,day:1,t:-4,f:-9,h:88,w:14,wd:320,cc:"NO",hi:[-2,-3,0,-1,1],lo:[-8,-9,-6,-5,-4],fc:[73,71,3,2,71],rise:9,set:15},
  {city:"Singapore, SG",la:1.35,lg:103.8,code:82,day:1,t:29,f:35,h:84,w:11,wd:90,cc:"SG",hi:[31,30,31,32,30],lo:[25,25,26,26,25],fc:[82,80,63,2,95],rise:7,set:19},
  {city:"Reykjavik, IS",la:64.1,lg:-21.9,code:0,day:0,t:1,f:-4,h:79,w:26,wd:10,cc:"IS",hi:[3,2,4,1,2],lo:[-2,-3,-1,-4,-3],fc:[0,1,3,71,2],rise:11,set:15.5},
  {city:"Beijing, CN",la:39.9,lg:116.4,code:45,day:1,t:7,f:5,h:93,w:5,wd:150,cc:"CN",hi:[9,10,8,11,12],lo:[2,3,1,4,5],fc:[45,3,2,0,0],rise:7,set:17},
  {city:"Madrid, ES",la:40.4,lg:-3.7,code:2,gl:1,day:1,t:19,f:18,h:41,w:12,wd:280,cc:"ES",hi:[20,21,19,22,23],lo:[9,10,8,11,12],fc:[2,1,0,0,2],rise:7.5,set:18.5}];
var root,cv,cx,raf=0,W=0,H=0,P=[],st=null,data=null,imp=false,demoI=0,vis=true,RM=false,CLOUDS=[];
function $(s,r){return(r||document).querySelector(s)}
function lang(){var l=document.documentElement.lang||"en";return L[l]?l:"en"}
function loc(){var l=lang();return(window.LOCALES&&window.LOCALES[l])||l}
function tr(k){return L[lang()][k]||L.en[k]}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function tmo(url,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||6000);
  return fetch(url,{signal:c.signal,cache:"no-store"}).then(function(r){clearTimeout(t);if(!r.ok)throw 0;return r.json()},function(e){clearTimeout(t);throw e})}
/* ---------- data ---------- */
function geo(){
  var c=lsGet("lz-geo");if(c&&Date.now()-c.t<6*36e5&&c.g)return Promise.resolve(c.g);
  function save(g){lsSet("lz-geo",{t:Date.now(),g:g});return g}
  return tmo("https://ipwho.is/").then(function(j){
    if(!j||j.success===false||j.latitude==null)throw 0;
    return save({lat:+j.latitude,lon:+j.longitude,city:j.city||"",cc:j.country_code||""})
  }).catch(function(){
    return tmo("https://get.geojs.io/v1/ip/geo.json").then(function(j){
      if(!j||j.latitude==null)throw 0;
      return save({lat:+j.latitude,lon:+j.longitude,city:j.city||"",cc:j.country_code||""})})})}
function forecast(g){
  var la=Math.round(g.lat*100)/100,lo=Math.round(g.lon*100)/100,key="lz-wx2:"+la+","+lo,c=lsGet(key);
  if(c&&Date.now()-c.t<20*6e4)return Promise.resolve(c.d);
  var u="https://api.open-meteo.com/v1/forecast?latitude="+la+"&longitude="+lo+
   "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,cloud_cover,is_day"+
   "&hourly=temperature_2m,precipitation_probability,weather_code,visibility"+
   "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto&forecast_days=7&wind_speed_unit=kmh";
  return tmo(u).then(function(j){
    var c=j.current,d=j.daily;if(!c||!d)throw 0;
    var o={city:g.city,lat:g.lat,lon:g.lon,cc:g.cc,tz:j.timezone,off:j.utc_offset_seconds||0,code:c.weather_code,day:c.is_day,t:c.temperature_2m,f:c.apparent_temperature,
      h:c.relative_humidity_2m,w:c.wind_speed_10m,wd:c.wind_direction_10m,gu:c.wind_gusts_10m,p:c.surface_pressure,cl:c.cloud_cover,hi:d.temperature_2m_max,lo:d.temperature_2m_min,fc:d.weather_code,
      uv:d.uv_index_max,pop:d.precipitation_probability_max,days:d.time,rise:d.sunrise[0],set:d.sunset[0],hours:[],vis:null};
    var hh=j.hourly,nowL=Date.now()+o.off*1000,i0=0;
    if(hh&&hh.time){for(var q=0;q<hh.time.length;q++){if(parseL(hh.time[q])<=nowL)i0=q;else break}
      for(var z=i0;z<Math.min(hh.time.length,i0+25);z++)o.hours.push({t:hh.time[z],c:hh.temperature_2m[z],p:hh.precipitation_probability[z],k:hh.weather_code[z]});
      o.vis=hh.visibility?hh.visibility[i0]:null}
    lsSet(key,{t:Date.now(),d:o});return o})}
function demoHours(s,day){var a=[],n=new Date().getUTCHours();for(var k=0;k<25;k++){var hr=(n+k)%24,t=s.t+Math.sin((hr-9)/24*6.28)*3.5;a.push({t:day+"T"+("0"+hr).slice(-2)+":00",c:t,p:Math.max(0,Math.round(s.code>=51?60+Math.sin(k)*30:10+Math.cos(k/3)*8)),k:s.code})}return a}
function demoData(i){
  var s=DEMO[i%DEMO.length],n=new Date(),day=n.toISOString().slice(0,10),days=[];
  for(var k=0;k<5;k++)days.push(new Date(n.getTime()+k*864e5).toISOString().slice(0,10));
  function hm(h){var H0=Math.floor(h),M=Math.round((h-H0)*60);return day+"T"+("0"+H0).slice(-2)+":"+("0"+M).slice(-2)}
  var off=0,nowH=s.gl?s.set-.3:s.day?(s.rise+s.set)/2+1.5:(s.set+2.5);
  return{city:s.city,lat:s.la,lon:s.lg,cc:s.cc,tz:"UTC",off:0,fake:nowH,code:s.code,day:s.day,t:s.t,f:s.f,h:s.h,w:s.w,wd:s.wd,hi:s.hi,lo:s.lo,fc:s.fc,days:days,rise:hm(s.rise),set:hm(s.set),demo:1,gu:s.w*1.6,p:1004+((s.t*7)%25),cl:s.code>=2?80:20,uv:[5,4,2,6,3,5,4],pop:[10,40,70,5,30,20,60],vis:s.code===45?800:24000,hours:demoHours(s,day)}}
/* ---------- time helpers ---------- */
function localMs(d){return d.fake!=null?Date.parse(new Date().toISOString().slice(0,10)+"T00:00:00Z")+d.fake*36e5:Date.now()+d.off*1000}
function parseL(s){return Date.parse(s+(s.length<=16?":00":"")+"Z")}
function fmtT(ms,d){try{return new Intl.DateTimeFormat(loc(),{hour:"2-digit",minute:"2-digit",timeZone:"UTC"}).format(new Date(ms))}catch(e){return new Date(ms).toISOString().slice(11,16)}}
function dayName(s){try{return new Intl.DateTimeFormat(loc(),{weekday:"short",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"))}catch(e){return s.slice(5)}}
function temp(c){return Math.round(imp?c*9/5+32:c)}
function spd(k){return imp?Math.round(k*.621371)+" mph":Math.round(k)+" km/h"}
/* ---------- icons ---------- */
function icon(k,day,s){
  var sun='<circle cx="16" cy="16" r="6" fill="#ffc83d"/><g stroke="#ffc83d" stroke-width="2" stroke-linecap="round"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M25.2 6.8l-2.8 2.8M9.6 22.4l-2.8 2.8"/></g>';
  var moon='<path d="M23 20.5A9 9 0 0 1 11.5 9a9 9 0 1 0 11.5 11.5z" fill="#dfe6ff"/>';
  var cl='<path d="M9 24a5.5 5.5 0 0 1-.6-11A7.5 7.5 0 0 1 22.700 11.600 5 5 0 0 1 23 24z" fill="#f2f5fa"/>';
  var cld='<path d="M9 24a5.5 5.5 0 0 1-.6-11A7.5 7.5 0 0 1 22.700 11.600 5 5 0 0 1 23 24z" fill="#9aa6b6"/>';
  var body;
  if(k===0)body=day?sun:moon;
  else if(k===1)body=(day?'<g transform="translate(-4 -5) scale(.8)">'+sun+'</g>':'<g transform="translate(-4 -5) scale(.8)">'+moon+'</g>')+'<g transform="translate(3 4) scale(.85)">'+cl+'</g>';
  else if(k===2)body='<g transform="translate(0 -2)">'+cl+'</g>';
  else if(k===3)body='<g stroke="#cfd6de" stroke-width="2.4" stroke-linecap="round"><path d="M5 11h22M8 16h19M5 21h22M10 26h14"/></g>';
  else if(k===8)body='<g transform="translate(0 -4)">'+cld+'</g><path d="M17 17l-5 7h4l-2 6 7-9h-4l2-4z" fill="#ffd23d"/>';
  else{var dr=k===6?'<g fill="#fff"><circle cx="11" cy="26" r="1.6"/><circle cx="17" cy="29" r="1.6"/><circle cx="23" cy="26" r="1.6"/></g>':
    '<g stroke="#5db7ff" stroke-width="2.2" stroke-linecap="round"><path d="M11 25l-1.500 4M17 25l-1.500 4M23 25l-1.500 4"/></g>';
    body='<g transform="translate(0 -5)">'+(k===4||k===5||k===7?cld:cl)+'</g>'+dr}
  return'<svg viewBox="0 0 32 32" width="'+s+'" height="'+s+'" aria-hidden="true">'+body+'</svg>'}

function dayNowOf(d){if(d.demo)return d.day;var n=localMs(d);return(n>=parseL(d.rise)&&n<parseL(d.set))?1:0}
function chipRender(){
  var el=document.getElementById("wxchip");if(!el||!data)return;var k=kind(data.code),dn=dayNowOf(data),c=SKY[k][dn?0:1];
  el.style.background="linear-gradient(160deg,"+c[0]+","+c[1]+")";
  var v=document.getElementById("wxcv");v.textContent=temp(data.t)+"°";
  var nm=(data.city?data.city+" · ":"")+tr("c")[k]+" · "+temp(data.t)+"°"+(imp?"F":"C");el.title=nm;el.setAttribute("aria-label",tr("ttl")+": "+nm);el.hidden=false}
function publish(){window.WXDATA=data;chipRender();try{document.dispatchEvent(new CustomEvent("wx:data",{detail:data}))}catch(e){}}
/* ---------- render ---------- */
function render(){
  if(!data)return;if(!root){chipRender();return}var d=data,k=kind(d.code),now=localMs(d),
    rise=parseL(d.rise),set=parseL(d.set),dayNow=d.demo?d.day:d.day;
  if(!d.demo){dayNow=(now>=rise&&now<set)?1:0}
  var prog=Math.max(0,Math.min(1,(now-rise)/(set-rise)));
  var gl=Math.min(Math.abs(now-rise),Math.abs(now-set))<45*6e4;
  var wdr=Math.round(d.wd||0),city=d.city?esc(d.city)+(d.cc&&d.city.indexOf(", ")<0?", "+esc(d.cc):""):esc(d.cc||"");
  var days="";for(var i=0;i<5;i++){var dn=d.days&&d.days[i];if(!dn)continue;
    days+='<li><span>'+(i===0?esc(dayName(dn)):esc(dayName(dn)))+'</span>'+icon(kind(d.fc[i]),1,22)+'<b>'+temp(d.hi[i])+'°</b><i>'+temp(d.lo[i])+'°</i></li>'}
  var ax=16+prog*168,ay=64-Math.sin(prog*Math.PI)*50;
  root.innerHTML='<canvas class="wxc" aria-hidden="true"></canvas><div class="wxs"><div class="wxh mono"><span>'+esc(tr("ttl"))+'</span><time>'+fmtT(now)+'</time></div>'+
   '<div class="wxm"><button type="button" class="wxt" title="'+esc(tr("un"))+'" aria-label="'+esc(tr("un"))+'">'+temp(d.t)+'<sup>°'+(imp?"F":"C")+'</sup></button>'+
   icon(k,dayNow,52).replace("<svg",'<svg class="wxbig"')+
   '<div class="wxtx2"><div class="wxcity">'+city+'</div><div class="wxcond">'+esc(tr("c")[k])+'</div>'+
   '<dl class="wxd"><div><dt>'+esc(tr("fl"))+'</dt><dd>'+temp(d.f)+'°</dd></div><div><dt>'+esc(tr("wd"))+'</dt><dd><svg class="wxar" viewBox="0 0 12 12" width="10" height="10" style="transform:rotate('+(wdr+180)+'deg)" aria-hidden="true"><path d="M6 1l3.500 9L6 8 2.500 10z" fill="currentColor"/></svg> '+spd(d.w)+'</dd></div><div><dt>'+esc(tr("hu"))+'</dt><dd>'+Math.round(d.h)+'%</dd></div></dl></div></div>'+
   '<div class="wxb"><div class="wxa"><svg class="wxarc" viewBox="0 0 200 76" aria-hidden="true"><path d="M16 64A84 50 0 0 1 184 64" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.500" stroke-dasharray="3 4"/><line x1="4" y1="64" x2="196" y2="64" stroke="rgba(255,255,255,.3)"/>'+
   (now>=rise&&now<set?'<circle cx="'+ax.toFixed(1)+'" cy="'+ay.toFixed(1)+'" r="9" fill="#ffc83d" opacity=".25"/><circle cx="'+ax.toFixed(1)+'" cy="'+ay.toFixed(1)+'" r="5" fill="#ffc83d"/>':'<circle cx="'+(now<rise?16:184)+'" cy="64" r="4" fill="#dfe6ff"/>')+
   '<text x="16" y="75" class="wxtx" text-anchor="start">↑ '+fmtT(rise)+'</text><text x="184" y="75" class="wxtx" text-anchor="end">↓ '+fmtT(set)+'</text></svg>'+
   (gl?'<div class="wxgl mono">◐ '+esc(tr("gl"))+'</div>':'')+'</div>'+
   '<ul class="wxf">'+days+'</ul></div><div class="wxn mono">'+(d.demo?esc(tr("demo")):'⌖ '+esc(tr("ip")))+'</div></div>';
  root.hidden=false;cv=$(".wxc",root);cx=cv.getContext("2d");size();setup(k,dayNow);
  $(".wxt",root).onclick=function(e){e.stopPropagation();imp=!imp;lsSet("lz-wxu",imp?1:0);render();publish()};
  start()}
function size(){var r=root.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);W=Math.max(1,r.width);H=Math.max(1,r.height);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
/* ---------- scene ---------- */
function setup(k,day){
  st={k:k,day:day,t:0,flash:0,nextFlash:2+Math.random()*4};P=[];CLOUDS=[];var i;
  var cc=k===0?0:k===1?4:k===3?3:6;if(k===4||k===5||k===7||k===8)cc=8;
  for(i=0;i<cc;i++)CLOUDS.push({x:Math.random()*W,y:18+Math.random()*H*.42,r:34+Math.random()*46,v:.1+Math.random()*.22,a:k===1?.5:.62});
  if(k===4||k===5||k===7||k===8){var n=k===4?40:k===8?120:90;for(i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,v:(k===4?5:11)+Math.random()*6,l:k===4?7:12+Math.random()*8})}
  if(k===6)for(i=0;i<70;i++)P.push({x:Math.random()*W,y:Math.random()*H,v:.5+Math.random()*1.200,r:1+Math.random()*2.200,p:Math.random()*6})
  if(!day&&(k===0||k===1||k===2||k===3))for(i=0;i<46;i++)P.push({x:Math.random()*W,y:Math.random()*H*.6,r:.5+Math.random()*1.300,p:Math.random()*6,s:1,star:1})}
function frame(ts){
  raf=0;if(!st||!vis)return;var k=st.k,day=st.day,c=cx,i,p,col=SKY[k][day?0:1];st.t+=.016;
  var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  var t=st.t;
  /* sun / moon */
  if(k<=1){var sx=W*.82,sy=H*.2;
    if(day){var gr=c.createRadialGradient(sx,sy,2,sx,sy,70);gr.addColorStop(0,"rgba(255,226,140,.95)");gr.addColorStop(.25,"rgba(255,206,90,.45)");gr.addColorStop(1,"rgba(255,206,90,0)");c.fillStyle=gr;c.fillRect(sx-80,sy-80,160,160);
      c.save();c.translate(sx,sy);c.rotate(t*.15);c.strokeStyle="rgba(255,236,170,.35)";c.lineWidth=2;for(i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(24,0);c.lineTo(i%2?36:46,0);c.stroke()}c.restore();
      c.fillStyle="#ffe08a";c.beginPath();c.arc(sx,sy,17,0,7);c.fill()}
    else{c.fillStyle="#eef2ff";c.beginPath();c.arc(sx,sy,15,0,7);c.fill();c.fillStyle=col[1];c.beginPath();c.arc(sx+7,sy-4,13,0,7);c.fill();
      var mg=c.createRadialGradient(sx,sy,10,sx,sy,60);mg.addColorStop(0,"rgba(190,205,255,.25)");mg.addColorStop(1,"rgba(190,205,255,0)");c.fillStyle=mg;c.fillRect(sx-70,sy-70,140,140)}}
  /* stars */
  for(i=0;i<P.length;i++){p=P[i];if(p.star){c.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.200+p.p));c.fillStyle="#fff";c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}}c.globalAlpha=1;
  /* clouds */
  var dark=k>=4?(k===8?.55:.3):0,cl=day?[255,255,255]:[150,160,190];
  for(i=0;i<CLOUDS.length;i++){var cd=CLOUDS[i];cd.x+=cd.v;if(cd.x-cd.r*2>W)cd.x=-cd.r*2;
    var sh=Math.round(cl[0]*(1-dark)),sg=Math.round(cl[1]*(1-dark)),sb=Math.round(cl[2]*(1-dark)+8*dark);
    for(var j=0;j<3;j++){var rx=cd.x+(j-1)*cd.r*.7,ry=cd.y+(j===1?-cd.r*.18:0),rr=cd.r*(j===1?1:.78);
      var rg=c.createRadialGradient(rx,ry,0,rx,ry,rr);rg.addColorStop(0,"rgba("+sh+","+sg+","+sb+","+cd.a+")");rg.addColorStop(1,"rgba("+sh+","+sg+","+sb+",0)");c.fillStyle=rg;c.fillRect(rx-rr,ry-rr,rr*2,rr*2)}}
  /* fog */
  if(k===3){for(i=0;i<4;i++){var fy=H*(.25+i*.18),fx=(t*14*(i%2?1:-1)+i*90)%W;var fg=c.createLinearGradient(0,fy-22,0,fy+22);fg.addColorStop(0,"rgba(220,226,232,0)");fg.addColorStop(.5,"rgba(220,226,232,.42)");fg.addColorStop(1,"rgba(220,226,232,0)");c.fillStyle=fg;c.fillRect(fx-W,fy-22,W*2,44);c.fillRect(fx,fy-22,W*2,44)}}
  /* rain */
  if(k===4||k===5||k===7||k===8){c.strokeStyle="rgba(190,220,255,.6)";c.lineWidth=1.100;c.beginPath();
    for(i=0;i<P.length;i++){p=P[i];c.moveTo(p.x,p.y);c.lineTo(p.x-p.l*.18,p.y+p.l);p.y+=p.v;p.x-=p.v*.18;if(p.y>H){p.y=-12;p.x=Math.random()*W+20}}c.stroke()}
  /* snow */
  if(k===6){c.fillStyle="rgba(255,255,255,.9)";for(i=0;i<P.length;i++){p=P[i];c.beginPath();c.arc(p.x+Math.sin(t+p.p)*8,p.y,p.r,0,7);c.fill();p.y+=p.v;if(p.y>H+4){p.y=-4;p.x=Math.random()*W}}}
  /* lightning */
  if(k===8){st.nextFlash-=.016;if(st.nextFlash<=0){st.flash=1;st.nextFlash=2.500+Math.random()*5}
    if(st.flash>0){c.fillStyle="rgba(235,240,255,"+(st.flash*.55)+")";c.fillRect(0,0,W,H);
      if(st.flash>.7){var bx=W*(.2+Math.random()*.4)|0;c.strokeStyle="rgba(255,250,200,"+st.flash+")";c.lineWidth=2.200;c.beginPath();var by=20;c.moveTo(bx,by);for(i=0;i<6;i++){bx+=(Math.random()-.5)*26;by+=H*.12;c.lineTo(bx,by)}c.stroke()}
      st.flash-=.045}}
  /* legibility veil */
  var vg=c.createLinearGradient(0,0,0,H);vg.addColorStop(0,"rgba(0,0,0,.18)");vg.addColorStop(.5,"rgba(0,0,0,.30)");vg.addColorStop(1,"rgba(0,0,0,.52)");c.fillStyle=vg;c.fillRect(0,0,W,H);
  if(!RM)raf=requestAnimationFrame(frame)}
function start(){if(raf)cancelAnimationFrame(raf);raf=0;if(RM){var v=vis;vis=true;frame();vis=v}else if(vis)raf=requestAnimationFrame(frame)}

/* ---------- grey-line world map card ---------- */
var gx,gcv,gc,gW=0,gH=0,pin=null,gvis=true,gt=0,propv=null,LAT0=78,LAT1=-58,gcache=null;
var RAD=Math.PI/180;
function sunPos(ms){var d=ms/864e5-10957.5,g=(357.529+.98560028*d)*RAD,q=280.459+.98564736*d,Ls=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD,e=(23.439-4e-7*d)*RAD;
  var ra=Math.atan2(Math.cos(e)*Math.sin(Ls),Math.cos(Ls)),dec=Math.asin(Math.sin(e)*Math.sin(Ls)),gm=(280.46061837+360.98564736629*d)%360,lon=ra/RAD-gm;lon=((lon+540)%360)-180;return{dec:dec,lon:lon*RAD}}
function sunAlt(lat,lon,sp){return Math.asin(Math.sin(lat*RAD)*Math.sin(sp.dec)+Math.cos(lat*RAD)*Math.cos(sp.dec)*Math.cos(lon*RAD-sp.lon))/RAD}
function glRender(){
  var n=new Date(),sp=sunPos(n.getTime()),hh=("0"+n.getUTCHours()).slice(-2)+":"+("0"+n.getUTCMinutes()).slice(-2)+":"+("0"+n.getUTCSeconds()).slice(-2);
  var st="",chips="";
  if(pin){var a=sunAlt(pin.lat,pin.lon,sp),k=a>6?1:a<-6?2:3,nm=L[lang()].g[k];st='<span class="glst k'+k+'"><i></i>'+esc(nm)+' · '+esc(L[lang()].g[4])+' '+(a>=0?"+":"−")+Math.abs(a).toFixed(0)+'°</span>'}
  if(propv)chips='<span class="glp"><b>SFI</b> '+propv.sfi+'</span><span class="glp"><b>SSN</b> '+propv.ssn+'</span>';
  gx.innerHTML='<div class="gls"><div class="wxh mono"><span>'+esc(L[lang()].g[0])+'</span><time id="glt">'+hh+' UTC</time></div><canvas class="glc" aria-hidden="true"></canvas><div class="glf">'+st+'<span class="glsp"></span>'+chips+'</div></div>';
  gcv=gx.querySelector(".glc");gc=gcv.getContext("2d");gx.hidden=false;glSize();glDraw()}
function glSize(){var r=gcv.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);gW=Math.max(1,r.width);gH=Math.max(1,r.height);gcv.width=Math.round(gW*dpr);gcv.height=Math.round(gH*dpr);gc.setTransform(dpr,0,0,dpr,0,0);gcache=null;var span=gH/gW*360,mid=14;LAT0=Math.min(88,mid+span/2);LAT1=LAT0-span;if(LAT1<-88){LAT1=-88;LAT0=LAT1+span}}
function px(lon){return(lon+180)/360*gW}function py(lat){return(LAT0-lat)/(LAT0-LAT1)*gH}
function glDraw(){
  if(!gc)return;var ms=Date.now(),sp=sunPos(ms),c=gc,i,j;
  var bg=c.createLinearGradient(0,0,0,gH);bg.addColorStop(0,"#10203f");bg.addColorStop(1,"#0a1428");c.fillStyle=bg;c.fillRect(0,0,gW,gH);
  /* graticule */
  c.strokeStyle="rgba(255,255,255,.07)";c.lineWidth=1;c.beginPath();for(i=-150;i<=150;i+=30){c.moveTo(px(i),0);c.lineTo(px(i),gH)}for(i=60;i>=-30;i-=30){c.moveTo(0,py(i));c.lineTo(gW,py(i))}c.stroke();
  /* land */
  var L0=window.LAND||[];c.beginPath();
  for(i=0;i<L0.length;i++){var pl=L0[i];for(j=0;j<pl.length;j+=2){var x=px(pl[j]),y=py(pl[j+1]);if(j===0||Math.abs(pl[j]-pl[j-2])>180)c.moveTo(x,y);else c.lineTo(x,y)}}
  c.fillStyle="rgba(39,225,193,.30)";c.fill();c.strokeStyle="rgba(39,225,193,.75)";c.lineWidth=.8;c.stroke();
  /* night + grey line */
  var cw=3,cols=Math.ceil(gW/cw),rows=Math.ceil(gH/cw),im=c.createImageData(cols,rows),dt=im.data;
  for(j=0;j<rows;j++){var lat=LAT0-(j+.5)/rows*(LAT0-LAT1);for(i=0;i<cols;i++){var lon=(i+.5)/cols*360-180,a=sunAlt(lat,lon,sp),o=(j*cols+i)*4,al=0,r=6,g=10,b=28;
    if(a<-6){al=Math.min(.62,.30+(-6-a)/30)}else if(a<2){var u=(2-a)/8;al=.32*u;r=255;g=176;b=32;
      if(a<-.5){/* twilight band glows amber */}}else al=0;
    if(a<-6){r=5;g=8;b=22}
    dt[o]=r;dt[o+1]=g;dt[o+2]=b;dt[o+3]=Math.round(al*255)}}
  var tmp=gcache||(gcache=document.createElement("canvas"));tmp.width=cols;tmp.height=rows;tmp.getContext("2d").putImageData(im,0,0);
  c.imageSmoothingEnabled=true;c.drawImage(tmp,0,0,gW,gH);
  /* sun */
  var sx=px(sp.lon/RAD),sy=py(sp.dec/RAD),sg=c.createRadialGradient(sx,sy,1,sx,sy,22);sg.addColorStop(0,"rgba(255,225,130,.95)");sg.addColorStop(1,"rgba(255,200,60,0)");c.fillStyle=sg;c.fillRect(sx-24,sy-24,48,48);c.fillStyle="#ffe08a";c.beginPath();c.arc(sx,sy,4.5,0,7);c.fill();
  /* visitor pin */
  if(pin){var x2=px(pin.lon),y2=py(pin.lat),ph=RM?.35:(ms/1200)%1;c.strokeStyle="rgba(255,176,32,"+(1-ph)+")";c.lineWidth=2;c.beginPath();c.arc(x2,y2,5+ph*17,0,7);c.stroke();
    c.fillStyle="#ffb020";c.beginPath();c.arc(x2,y2,5,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1.4;c.stroke();
    c.font='600 9px "JetBrains Mono",ui-monospace,monospace';c.textAlign=x2>gW-50?"right":"left";c.fillStyle="#fff";c.shadowColor="rgba(0,0,0,.8)";c.shadowBlur=4;c.fillText("QTH",x2+(x2>gW-50?-9:9),y2-7);c.shadowBlur=0}
  var t=gx.querySelector("#glt");if(t){var n=new Date();t.textContent=("0"+n.getUTCHours()).slice(-2)+":"+("0"+n.getUTCMinutes()).slice(-2)+":"+("0"+n.getUTCSeconds()).slice(-2)+" UTC"}}
function glTick(){if(!gx||gx.hidden||!gvis||document.hidden)return;glDraw();
  if(pin&&(++gt%20===0))glRender()}
function setPin(g){if(g&&isFinite(g.lat)&&isFinite(g.lon)){pin={lat:g.lat,lon:g.lon};if(gx&&!gx.hidden)glRender()}}
function initGL(){gx=document.getElementById("gl");if(!gx)return;
  var np=window.NEWS_DATA&&window.NEWS_DATA.prop;if(np&&np.sfi)propv=np;
  else fetch("news.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){if(j&&j.prop&&j.prop.sfi){propv=j.prop;if(!gx.hidden)glRender()}}).catch(function(){});
  glRender();setInterval(glTick,1000);
  if("IntersectionObserver" in window)new IntersectionObserver(function(e){gvis=e[0].isIntersecting;if(gvis)glDraw()}).observe(gx);
  addEventListener("resize",function(){clearTimeout(initGL.t);initGL.t=setTimeout(function(){if(gcv){glSize();glDraw()}},200)})}
/* ---------- boot ---------- */
function load(){
  imp=lsGet("lz-wxu")===1;
  if(window.WX_DEMO){data=demoData(0);imp=false;setPin({lat:data.lat,lon:data.lon});render();publish();if(root)root.onclick=function(e){if(e.target.closest(".wxt"))return;demoI=(demoI+1)%DEMO.length;data=demoData(demoI);setPin({lat:data.lat,lon:data.lon});render();publish()};return}
  geo().then(function(g){
    setPin(g);if(lsGet("lz-wxu")===null)imp=!!IMP[g.cc];
    return forecast(g)}).then(function(d){data=d;render();publish();
      setInterval(function(){if(document.hidden)return;var g=lsGet("lz-geo");if(g&&g.g)forecast(g.g).then(function(d2){data=d2;render();publish()}).catch(function(){})},21*6e4)}).catch(function(){})}
window.WXC={L:L,lang:lang,loc:loc,tr:tr,kind:kind,icon:icon,SKY:SKY,temp:temp,spd:spd,fmtT:fmtT,dayName:dayName,localMs:localMs,parseL:parseL,esc:esc,isImp:function(){return imp},setImp:function(v){imp=v},sunPos:sunPos,sunAlt:sunAlt};
window.initWeather=function(reg){
  root=document.getElementById("wx");if(!root&&!document.getElementById("wxchip"))return;
  RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  reg(function(){if(data)render();if(gx&&!gx.hidden)glRender()});initGL();if(!root){load();return}
  document.addEventListener("visibilitychange",function(){vis=!document.hidden;if(vis&&!raf&&st)start()});
  if("IntersectionObserver" in window)new IntersectionObserver(function(e){var v=e[0].isIntersecting&&!document.hidden;vis=v;if(v&&!raf&&st)start()}).observe(root);
  var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(data&&cv){size();setup(st.k,st.day)}},200)});
  load()};
})();
