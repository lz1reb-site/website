/* News: loads news.json (written by .github/workflows/news.yml) and fills the home strip and the News section. */
(function(){
var DATA=null,src="all",q="",shown=12,STEP=12;
function bg(){return document.documentElement.lang==="bg"}
function T(e,b){if(bg())return b;var l=document.documentElement.lang,m=window.I18N&&I18N[l]&&I18N[l].m;return(m&&m[e])||e}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fmt(d){try{return new Date(d+"T12:00:00Z").toLocaleDateString(bg()?"bg-BG":((window.LOCALES&&LOCALES[document.documentElement.lang])||"en-GB"),{day:"numeric",month:"short",year:"numeric"})}catch(e){return d}}
function lcard(i){var a=el("a","lc");a.href=i.u;a.target="_blank";a.rel="noopener noreferrer";var m=el("span","lcm");m.appendChild(el("b",null,i.s));m.appendChild(el("span",null,fmt(i.d)));a.appendChild(m);a.appendChild(el("span","lct",i.t));return a}
function card(i){var a=el("article","nc"),top=el("div","nct");top.appendChild(el("span","nsrc",i.s));top.appendChild(el("span","ndate mono",fmt(i.d)));if(i.g)top.appendChild(el("span","ngear mono",T("gear","техника")));if(i.l&&i.l!==(bg()?"bg":"en"))top.appendChild(el("span","nlang mono",i.l.toUpperCase()));a.appendChild(top);
  var h=el("h3"),l=el("a",null,i.t);l.href=i.u;l.target="_blank";l.rel="noopener noreferrer";h.appendChild(l);a.appendChild(h);if(i.x)a.appendChild(el("p",null,i.x));
  var r=el("a","nread",T("Read at ","Прочети в ")+i.s+" →");r.href=i.u;r.target="_blank";r.rel="noopener noreferrer";a.appendChild(r);return a}
function render(){var box=document.getElementById("nw-list"),lt=document.getElementById("ltl"),pr=document.getElementById("prop"),mb=document.getElementById("nw-more"),fl=document.getElementById("nw-f"),up=document.getElementById("nw-up");if(!box&&!lt)return;
  if(!DATA){var m=T("Loading news…","Зареждане на новините…");if(lt&&!lt.children.length)lt.textContent=m;return}
  var items=DATA.items||[];
  if(lt){lt.innerHTML="";var top=items.slice(0,5),bgs=items.filter(function(i){return i.l==="bg"}).slice(0,2);bgs.forEach(function(b){if(top.indexOf(b)<0){for(var k=top.length-1;k>=0;k--){if(top[k].l!=="bg"){top.splice(k,1);break}}top.push(b)}});
    top.sort(function(a,b){return (b.ts||b.d)<(a.ts||a.d)?-1:1});top.forEach(function(i){lt.appendChild(lcard(i))});if(!items.length)lt.textContent=T("No news yet.","Още няма новини.")}
  if(pr){pr.innerHTML="";var p=DATA.prop||{};var parts=[["SFI",p.sfi,T("Solar flux","Слънчев поток")],["Kp",p.kp,T("Geomagnetic index","Геомагнитен индекс")],["SSN",p.ssn,T("Sunspot number","Брой слънчеви петна")]].filter(function(x){return x[1]!=null});
    pr.hidden=!parts.length;if(parts.length){pr.appendChild(el("span","pl",T("Radio conditions","Условия за разпространение")));parts.forEach(function(x){var c=el("span","pc");c.title=x[2];c.appendChild(el("i",null,x[0]));c.appendChild(el("b",null,String(x[1])));pr.appendChild(c)});pr.appendChild(el("span","ps",T("NOAA SWPC","NOAA SWPC")))}}
  if(fl){fl.innerHTML="";var names=[];items.forEach(function(i){if(names.indexOf(i.s)<0)names.push(i.s)});[["all",T("All","Всички")]].concat(items.some(function(i){return i.g})?[["__gear",T("New gear","Нови модели")]]:[]).concat(names.map(function(n){return[n,n]})).forEach(function(o){var b=el("button",o[0]===src?"on":"",o[1]);b.type="button";b.onclick=function(){src=o[0];shown=STEP;render()};fl.appendChild(b)})}
  if(box){box.innerHTML="";var list=items.filter(function(i){return(src==="all"||(src==="__gear"?i.g:i.s===src))&&(!q||(i.t+" "+(i.x||"")).toLowerCase().indexOf(q)>=0)});
    list.slice(0,shown).forEach(function(i){box.appendChild(card(i))});if(!list.length)box.appendChild(el("div","empty",T("No news match your search.","Няма новини по това търсене.")));
    if(mb){mb.hidden=list.length<=shown;mb.textContent=T("Show more","Покажи още")}}
  if(up&&DATA.updated){up.textContent=T("Updated ","Обновено ")+fmt(DATA.updated.slice(0,10))+T(" · refreshed automatically every few hours"," · обновява се автоматично на всеки няколко часа")}}
window.initNews=function(reg){
  var qi=document.getElementById("nw-q");if(qi)qi.oninput=function(){q=qi.value.trim().toLowerCase();shown=STEP;render()};
  var mb=document.getElementById("nw-more");if(mb)mb.onclick=function(){shown+=STEP;render()};
  reg(render);render();
  if(window.NEWS_DATA){DATA=window.NEWS_DATA;render()}
  else fetch("news.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){DATA=j;render()}).catch(function(){var m=T("News are temporarily unavailable.","Новините временно не са налични.");var a=document.getElementById("ltl"),b=document.getElementById("nw-list");if(a)a.textContent=m;if(b)b.textContent=m})};
})();
