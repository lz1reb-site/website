/* Detail panels for weather.html: tiles, 24-hour curve, 7-day forecast. Uses window.WXC from weather.js. */
(function(){
"use strict";
var P={
en:{back:"← LZ1REB",ti:"Weather & radio conditions",h24:"Next 24 hours",d7:"7-day forecast",pr:"Pressure",uv:"UV index",vi:"Visibility",rc:"Rain chance",cl:"Cloud cover",gu:"Gusts",src:"Forecast: Open-Meteo · location by IP (approximate)",sub:"Your QTH"},
bg:{back:"← LZ1REB",ti:"Време и радио условия",h24:"Следващите 24 часа",d7:"Прогноза за 7 дни",pr:"Налягане",uv:"UV индекс",vi:"Видимост",rc:"Вероятност за дъжд",cl:"Облачност",gu:"Пориви",src:"Прогноза: Open-Meteo · място по IP (приблизително)",sub:"Твоят QTH"},
ru:{back:"← LZ1REB",ti:"Погода и радиоусловия",h24:"Ближайшие 24 часа",d7:"Прогноз на 7 дней",pr:"Давление",uv:"УФ-индекс",vi:"Видимость",rc:"Вероятность дождя",cl:"Облачность",gu:"Порывы",src:"Прогноз: Open-Meteo · место по IP (примерно)",sub:"Ваш QTH"},
pl:{back:"← LZ1REB",ti:"Pogoda i warunki radiowe",h24:"Najbliższe 24 godziny",d7:"Prognoza na 7 dni",pr:"Ciśnienie",uv:"Indeks UV",vi:"Widzialność",rc:"Szansa na deszcz",cl:"Zachmurzenie",gu:"Porywy",src:"Prognoza: Open-Meteo · lokalizacja wg IP (przybliżona)",sub:"Twoje QTH"},
de:{back:"← LZ1REB",ti:"Wetter und Funkbedingungen",h24:"Nächste 24 Stunden",d7:"7-Tage-Vorhersage",pr:"Luftdruck",uv:"UV-Index",vi:"Sichtweite",rc:"Regenwahrscheinlichkeit",cl:"Bewölkung",gu:"Böen",src:"Vorhersage: Open-Meteo · Standort per IP (ungefähr)",sub:"Dein QTH"},
fr:{back:"← LZ1REB",ti:"Météo et conditions radio",h24:"24 prochaines heures",d7:"Prévisions sur 7 jours",pr:"Pression",uv:"Indice UV",vi:"Visibilité",rc:"Risque de pluie",cl:"Couverture nuageuse",gu:"Rafales",src:"Prévisions : Open-Meteo · position par IP (approximative)",sub:"Votre QTH"},
pt:{back:"← LZ1REB",ti:"Tempo e condições de rádio",h24:"Próximas 24 horas",d7:"Previsão para 7 dias",pr:"Pressão",uv:"Índice UV",vi:"Visibilidade",rc:"Chance de chuva",cl:"Nebulosidade",gu:"Rajadas",src:"Previsão: Open-Meteo · localização por IP (aproximada)",sub:"O seu QTH"},
es:{back:"← LZ1REB",ti:"El tiempo y condiciones de radio",h24:"Próximas 24 horas",d7:"Pronóstico a 7 días",pr:"Presión",uv:"Índice UV",vi:"Visibilidad",rc:"Prob. de lluvia",cl:"Nubosidad",gu:"Ráfagas",src:"Pronóstico: Open-Meteo · ubicación por IP (aproximada)",sub:"Tu QTH"},
it:{back:"← LZ1REB",ti:"Meteo e condizioni radio",h24:"Prossime 24 ore",d7:"Previsioni a 7 giorni",pr:"Pressione",uv:"Indice UV",vi:"Visibilità",rc:"Probabilità di pioggia",cl:"Nuvolosità",gu:"Raffiche",src:"Previsioni: Open-Meteo · posizione via IP (approssimativa)",sub:"Il tuo QTH"},
el:{back:"← LZ1REB",ti:"Καιρός και συνθήκες ραδιοεπικοινωνίας",h24:"Επόμενες 24 ώρες",d7:"Πρόγνωση 7 ημερών",pr:"Πίεση",uv:"Δείκτης UV",vi:"Ορατότητα",rc:"Πιθανότητα βροχής",cl:"Νέφωση",gu:"Ριπές",src:"Πρόγνωση: Open-Meteo · θέση από IP (κατά προσέγγιση)",sub:"Το QTH σου"},
tr:{back:"← LZ1REB",ti:"Hava durumu ve radyo koşulları",h24:"Önümüzdeki 24 saat",d7:"7 günlük tahmin",pr:"Basınç",uv:"UV indeksi",vi:"Görüş mesafesi",rc:"Yağmur ihtimali",cl:"Bulutluluk",gu:"Hamleler",src:"Tahmin: Open-Meteo · IP'ye göre yaklaşık konum",sub:"Senin QTH'n"},
ro:{back:"← LZ1REB",ti:"Vreme și condiții radio",h24:"Următoarele 24 de ore",d7:"Prognoză pe 7 zile",pr:"Presiune",uv:"Indice UV",vi:"Vizibilitate",rc:"Șansă de ploaie",cl:"Acoperire noroasă",gu:"Rafale",src:"Prognoză: Open-Meteo · locație după IP (aproximativă)",sub:"QTH-ul tău"}};
var X=window.WXC,D=null;
function t(k){var l=X.lang();return(P[l]&&P[l][k])||P.en[k]}
function $(i){return document.getElementById(i)}
function uvWord(v){return v<3?0:v<6?1:v<8?2:v<11?3:4}
function chart(d){
  var H=d.hours||[];if(H.length<3)return"";var W=640,Ht=130,pl=8,pr=8,top=22,bot=34,n=H.length,i;
  var tv=H.map(function(h){return X.isImp()?h.c*9/5+32:h.c}),mn=Math.min.apply(null,tv),mx=Math.max.apply(null,tv);if(mx-mn<4){mx+=2;mn-=2}
  function x(k){return pl+(W-pl-pr)*k/(n-1)}function y(v){return top+(Ht-top-bot)*(1-(v-mn)/(mx-mn))}
  var pts=tv.map(function(v,k){return x(k).toFixed(1)+","+y(v).toFixed(1)}),area="M"+pts.join("L")+"L"+x(n-1).toFixed(1)+","+(Ht-bot)+"L"+x(0).toFixed(1)+","+(Ht-bot)+"Z";
  var s='<svg viewBox="0 0 '+W+' '+(Ht+22)+'" role="img" aria-label="'+X.esc(t("h24"))+'"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb020" stop-opacity=".35"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></linearGradient></defs>';
  s+='<path d="'+area+'" fill="url(#hg)"/><polyline points="'+pts.join(" ")+'" fill="none" stroke="#ff9a1f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
  for(i=0;i<n;i++){var hr=H[i].t.slice(11,13),pop=H[i].p||0;
    if(i%3===0){s+='<circle cx="'+x(i).toFixed(1)+'" cy="'+y(tv[i]).toFixed(1)+'" r="3.4" fill="#fff" stroke="#ff9a1f" stroke-width="2"/><text class="tv" x="'+x(i).toFixed(1)+'" y="'+(y(tv[i])-9).toFixed(1)+'" text-anchor="'+(i===0?"start":i>n-3?"end":"middle")+'">'+Math.round(tv[i])+'°</text>';
      s+='<text x="'+x(i).toFixed(1)+'" y="'+(Ht+2)+'" text-anchor="'+(i===0?"start":i>n-3?"end":"middle")+'">'+hr+':00</text>'}
    if(pop>0){var bh=Math.max(2,pop/100*20);s+='<rect x="'+(x(i)-3.5).toFixed(1)+'" y="'+(Ht+22-bh).toFixed(1)+'" width="7" height="'+bh.toFixed(1)+'" rx="2" fill="#4aa3ff" opacity="'+(.35+pop/160).toFixed(2)+'"><title>'+pop+'%</title></rect>'}}
  return s+'</svg>'}
function render(d){
  if(!d)return;D=d;var imp=X.isImp(),now=X.localMs(d);
  document.title=t("ti")+" – LZ1REB";$("ttl").textContent=t("ti");
  $("back").textContent=t("back");
  var city=d.city?d.city+(d.cc&&d.city.indexOf(", ")<0?", "+d.cc:""):(d.cc||"");
  $("sub").textContent=t("sub")+" · "+city;$("src").textContent=t("src");
  var wd=Math.round(d.wd||0),vkm=d.vis==null?null:d.vis/1000,uvv=d.uv&&d.uv[0]!=null?d.uv[0]:null;
  var tiles=[
    [X.tr("fl"),X.temp(d.f)+"°",""],
    [X.tr("wd"),'<svg viewBox="0 0 12 12" width="18" height="18" style="transform:rotate('+(wd+180)+'deg)" aria-hidden="true"><path d="M6 1l3.500 9L6 8 2.500 10z" fill="currentColor"/></svg>'+X.spd(d.w),d.gu!=null?t("gu")+" "+X.spd(d.gu):""],
    [X.tr("hu"),Math.round(d.h)+"%",""],
    [t("pr"),Math.round(d.p||0)+'<small style="display:inline;margin:0 0 0 2px"> hPa</small>',""],
    [t("uv"),uvv==null?"–":Math.round(uvv),uvv==null?"":'<span class="bar"><i style="width:'+Math.min(100,uvv/11*100)+'%"></i></span>'],
    [t("vi"),vkm==null?"–":(imp?(vkm*.621371).toFixed(vkm>=16?0:1)+" mi":(vkm>=10?Math.round(vkm):vkm.toFixed(1))+" km"),""],
    [t("rc"),(d.pop&&d.pop[0]!=null?d.pop[0]:0)+"%",""],
    [t("cl"),Math.round(d.cl||0)+"%",""]];
  var h='<section class="pc"><h2>'+X.esc(X.tr("c")[X.kind(d.code)])+'</h2><dl class="tiles" style="margin:0">'+tiles.map(function(a){return'<div class="tl"><dt>'+X.esc(a[0])+'</dt><dd>'+a[1]+'</dd>'+(a[2]?(a[2].indexOf("<")===0?a[2]:'<small>'+X.esc(a[2])+'</small>'):"")+'</div>'}).join("")+'</dl></section>';
  h+='<section class="pc hc"><h2>'+X.esc(t("h24"))+'</h2><div class="hscr">'+chart(d)+'</div></section>';
  var days=d.days||[],mn=Infinity,mx=-Infinity,i;
  for(i=0;i<days.length;i++){mn=Math.min(mn,d.lo[i]);mx=Math.max(mx,d.hi[i])}
  h+='<section class="pc"><h2>'+X.esc(t("d7"))+'</h2><ul class="dl">';
  for(i=0;i<days.length;i++){var a=(d.lo[i]-mn)/(mx-mn||1)*100,b=(d.hi[i]-mn)/(mx-mn||1)*100;
    h+='<li><span class="dn">'+X.esc(i===0?X.dayName(days[i]):X.dayName(days[i]))+'</span>'+X.icon(X.kind(d.fc[i]),1,24)+'<span class="pp">'+((d.pop&&d.pop[i]!=null)?d.pop[i]+"%":"")+'</span><span class="lo">'+X.temp(d.lo[i])+'°</span><span class="rg"><i style="left:'+a.toFixed(1)+'%;right:'+(100-b).toFixed(1)+'%"></i></span><span class="hi">'+X.temp(d.hi[i])+'°</span></li>'}
  h+='</ul></section>';
  $("wr").innerHTML=h}
window.initWeatherPage=function(){
  document.addEventListener("wx:data",function(e){render(e.detail)});
  if(window.WXDATA)render(window.WXDATA);
  setTimeout(function(){var l=$("ld");if(l&&!window.WXDATA){l.textContent="⌖ …"}},50)};
})();
