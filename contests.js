/* Upcoming contests tab: world list (WA7BNM) on the English site, Bulgarian list (BFRA) on the Bulgarian site. Data: contests.json */
(function(){
var DATA=null,shown=10;
function bg(){return document.documentElement.lang==="bg"}
function T(e,b){if(bg())return b;var l=document.documentElement.lang,m=window.I18N&&I18N[l]&&I18N[l].m;return(m&&m[e])||e}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pd(s){return new Date(s.replace("Z",":00Z").replace("::","::"))}
function P(s){return new Date(s.slice(0,16)+":00Z")}
var WD={en:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],bg:["нд","пн","вт","ср","чт","пт","сб"]},MO={en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],bg:["яну","фев","мар","апр","май","юни","юли","авг","сеп","окт","ное","дек"]};
function parts(d){var o={};new Intl.DateTimeFormat("en-GB",{timeZone:bg()?"Europe/Sofia":"UTC",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hour12:false,weekday:"short"}).formatToParts(d).forEach(function(p){o[p.type]=p.value});
  var wd=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(o.weekday);var h=+o.hour%24;return{y:+o.year,m:+o.month,d:+o.day,wd:wd,t:("0"+h).slice(-2)+":"+("0"+o.minute).slice(-2)}}
function L(){return bg()?"bg":"en"}
function dn(p){var l=document.documentElement.lang;if(l!=="en"&&l!=="bg"){try{return new Intl.DateTimeFormat((window.LOCALES&&LOCALES[l])||"en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(p.y,p.m-1,p.d)))}catch(e){}}return WD[L()][p.wd]+" "+p.d+" "+MO[L()][p.m-1]}
function when(c){var s=parts(P(c.s)),e=parts(P(c.e)),same=s.y===e.y&&s.m===e.m&&s.d===e.d;
  if(c.a){var e2=parts(new Date(P(c.e).getTime()-6e4));return(e2.d===s.d&&e2.m===s.m)?dn(s):dn(s)+" – "+dn(e2)}
  var zone=bg()?" (местно време)":" UTC";return same?dn(s)+" · "+s.t+"–"+e.t+zone:dn(s)+" "+s.t+" → "+dn(e)+" "+e.t+zone}
function rel(c){var now=Date.now(),s=P(c.s).getTime(),e=P(c.e).getTime();if(now>=s&&now<=e)return[T("on now","в ход"),true];var d=Math.ceil((s-now)/864e5);if(d<=0)return[T("today","днес"),true];if(d===1)return[T("tomorrow","утре"),true];return[bg()?"след "+d+" дни":T("in {n} days").replace("{n}",d),d<=7]}
function render(){var box=document.getElementById("pkl");if(!box)return;box.innerHTML="";
  var lead=document.getElementById("pkp");if(lead)lead.textContent=bg()?"Предстоящи български състезания и купи по данни на БФРС. Времето е по българско часово време.":T("Upcoming contests worldwide from the WA7BNM Contest Calendar. All times are UTC.");
  var cal=document.getElementById("pkc");if(cal){cal.innerHTML="";var a=el("a","more",bg()?"Пълен календар на БФРС →":T("Full WA7BNM calendar →"));a.href=bg()?"https://bfra.bg/full-calendar":"https://www.contestcalendar.com/";a.target="_blank";a.rel="noopener noreferrer";cal.appendChild(a);
    var o=el("a","more",bg()?"Световни състезания (WA7BNM) →":T("Bulgarian contests (BFRA) →"));o.href=bg()?"https://www.contestcalendar.com/":"https://bfra.bg/full-calendar";o.target="_blank";o.rel="noopener noreferrer";cal.appendChild(o)}
  var mb=document.getElementById("pkm");
  if(!DATA){box.appendChild(el("div","empty",T("Loading contests…","Зареждане на състезанията…")));if(mb)mb.hidden=true;return}
  var list=(bg()?DATA.bg:DATA.world)||[];var now=Date.now();list=list.filter(function(c){return P(c.e).getTime()>=now-6*36e5}).sort(function(a,b){return a.s<b.s?-1:1});
  if(!list.length){box.appendChild(el("div","empty",bg()?"Все още няма обявени предстоящи състезания. Календарът се обновява автоматично.":T("No upcoming contests loaded yet. The list refreshes automatically.")));if(mb)mb.hidden=true;return}
  list.slice(0,shown).forEach(function(c){var r=el("article","kr"),s=P(c.s);var sp=parts(s),d=el("div","kd");d.appendChild(el("b",null,String(sp.d)));d.appendChild(el("span",null,(function(){var l=document.documentElement.lang;if(l==="en"||l==="bg")return MO[L()][sp.m-1];try{return new Intl.DateTimeFormat((window.LOCALES&&LOCALES[l])||"en-GB",{month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(sp.y,sp.m-1,sp.d)))}catch(e){return MO.en[sp.m-1]}})()));r.appendChild(d);
    var m=el("div","km"),h=el("h3"),l=el("a",null,c.n);l.href=c.u;l.target="_blank";l.rel="noopener noreferrer";h.appendChild(l);m.appendChild(h);m.appendChild(el("div","kw mono",when(c)));if(c.x)m.appendChild(el("p",null,c.x));r.appendChild(m);
    var rr=rel(c),b=el("span","kb"+(rr[1]?" soon":""),rr[0]);r.appendChild(b);box.appendChild(r)});
  if(mb){mb.hidden=list.length<=shown;mb.textContent=T("Show more","Покажи още")}
  var up=document.getElementById("pku");if(up&&DATA.updated)up.textContent=T("Updated ","Обновено ")+DATA.updated.slice(0,10)}
window.initContests=function(reg){var mb=document.getElementById("pkm");if(mb)mb.onclick=function(){shown+=10;render()};reg(render);render();
  if(window.CONTESTS_DATA){DATA=window.CONTESTS_DATA;render()}
  else fetch("contests.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){DATA=j;render()}).catch(function(){DATA={world:[],bg:[]};render()})};
})();
