/* Morse reference + trainer. Builds its own DOM into #pcb; rebuilt on language change. */
(function(){
var LAT={A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",
"0":"-----","1":".----","2":"..---","3":"...--","4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----.",
".":".-.-.-",",":"--..--","?":"..--..","/":"-..-.","=":"-...-","+":".-.-.","-":"-....-","@":".--.-.","(":"-.--.",")":"-.--.-","'":".----.",'"':".-..-."};
var CYR={"А":".-","Б":"-...","В":".--","Г":"--.","Д":"-..","Е":".","Ж":"...-","З":"--..","И":"..","Й":".---","К":"-.-","Л":".-..","М":"--","Н":"-.","О":"---","П":".--.","Р":".-.","С":"...","Т":"-","У":"..-","Ф":"..-.","Х":"....","Ц":"-.-.","Ч":"---.","Ш":"----","Щ":"--.-","Ъ":"--.--","Ь":"-..-","Ю":"..--","Я":".-.-"};
var ALL={};for(var k in LAT)ALL[k]=LAT[k];for(var k2 in CYR)ALL[k2]=CYR[k2];
var REV={};for(var k3 in ALL)if(!REV[ALL[k3]])REV[ALL[k3]]=k3;
var KOCH_L="KMRSUAPTLOWI.NJEF0YV,G5/Q9ZH38B?42 7C1D6X".replace(" ","").split("");
var KOCH_C="ЕТИМАНОГКДУРСЛВБЗПЖФХЦЧШЩЪЬЮЯЙ".split("");
var PRO=[["AR",".-.-.","End of message","Край на съобщението"],["SK","...-.-","End of contact","Край на връзката"],["BT","-...-","Break, new paragraph (=)","Пауза, нов абзац (=)"],["K","-.-","Go ahead, anyone","Предавай (на всеки)"],["KN","-.--.","Go ahead, only the named station","Предавай (само определената станция)"],["AS",".-...","Wait","Изчакай"],["CT","-.-.-","Start of transmission","Начало на предаването"],["SN","...-.","Understood","Разбрано"],["HH","........","Error, repeat the last word","Грешка, повтори последната дума"],["SOS","...---...","Distress","Бедствен сигнал"]];
var Q=[["QRA","Name of my station is…","Името на станцията ми е…"],["QRG","Your exact frequency","Точната ти честота"],["QRL","The frequency is busy","Честотата е заета"],["QRM","Man-made interference","Радиосмущения от човешка дейност"],["QRN","Natural noise, static","Природни смущения"],["QRO","Increase power","Увеличи мощността"],["QRP","Reduce power, low power","Намали мощността, малка мощност"],["QRQ","Send faster","Предавай по-бързо"],["QRS","Send slower","Предавай по-бавно"],["QRT","Stop sending, closing down","Спри предаването, край на работата"],["QRU","I have nothing for you","Нямам нищо за теб"],["QRV","I am ready","Готов съм"],["QRX","Wait, stand by","Изчакай"],["QRZ","Who is calling me?","Кой ме вика?"],["QSA","Signal strength","Сила на сигнала"],["QSB","Signal is fading","Сигналът затихва"],["QSK","Break-in, I can hear you between my signals","Пълно дуплексно прослушване между знаците"],["QSL","I confirm receipt / QSL card","Потвърждавам приема / QSL карта"],["QSO","A two-way contact","Радиовръзка"],["QSY","Change frequency","Смени честотата"],["QTH","My location is…","Местоположението ми е…"],["QTR","Exact time","Точно време"]];
var AB=[["CQ","General call to anyone","Общо повикване към всички"],["DE","From","От"],["CQ DX","Call for distant stations","Повикване към далечни станции"],["ES","And","И"],["FB","Fine business, excellent","Отлично"],["GM / GA / GE","Good morning / afternoon / evening","Добро утро / ден / вечер"],["GL","Good luck","Късмет"],["HI","Laughter","Смях"],["HR","Here","Тук"],["HW","How (do you copy)?","Как ме чуваш?"],["OM","Old man (male operator)","Радиолюбител (мъж)"],["YL","Young lady (female operator)","Радиолюбителка"],["XYL","Wife","Съпруга"],["UR","Your / you are","Твой / ти си"],["RST","Readability, strength, tone (599 = perfect)","Четливост, сила, тон (599 = перфектно)"],["R","Received, roger","Приех"],["PSE","Please","Моля"],["AGN","Again","Отново"],["RPT","Repeat","Повтори"],["BK","Break (back to you)","Прекъсване (връщам ти го)"],["CUL","See you later","Дочуване"],["DX","Distance, far away","Далечна станция"],["ANT","Antenna","Антена"],["RIG","Transceiver","Радиостанция"],["PWR","Power","Мощност"],["WX","Weather","Времето"],["TNX / TKS / TU","Thanks","Благодаря"],["VY","Very","Много"],["WKD","Worked","Работих (имах връзка)"],["SIG","Signal","Сигнал"],["NM","My name is","Името ми е"],["CFM","Confirm","Потвърди"],["SRI","Sorry","Съжалявам"],["73","Best regards","С най-добри пожелания"],["88","Love and kisses","Любов и целувки"]];
var ac=null;function AC(){if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state==="suspended")ac.resume();return ac}
var cur=null;
function stopSeq(){if(cur){cur.stop();cur=null}}
function seq(text,o,cb,done){stopSeq();var c=AC();if(!c)return null;var s=Math.min(o.s,o.c),tu=1.2/o.c,ta=(60*o.c-37.2*s)/(o.c*s),cg=3*ta/19,wg=7*ta/19;
  var osc=c.createOscillator(),g=c.createGain();osc.type="sine";osc.frequency.value=o.f;g.gain.value=0;osc.connect(g);g.connect(c.destination);
  var t0=c.currentTime+0.1,t=t0,timers=[],chars=text.toUpperCase().split(""),first=true,pendingWord=false;
  chars.forEach(function(ch,i){if(ch===" "){pendingWord=true;return}var code=ALL[ch];if(!code)return;
    if(!first)t+=pendingWord?wg:cg;pendingWord=false;first=false;
    (function(tt,ch,i){timers.push(setTimeout(function(){cb&&cb(ch,i,true)},Math.max(0,(tt-c.currentTime)*1000)))})(t,ch,i);
    code.split("").forEach(function(sym,j){var d=sym==="."?tu:3*tu;g.gain.setTargetAtTime(0.5,t,0.004);t+=d;g.gain.setTargetAtTime(0,t,0.004);if(j<code.length-1)t+=tu});
    (function(tt,ch,i){timers.push(setTimeout(function(){cb&&cb(ch,i,false)},Math.max(0,(tt-c.currentTime)*1000)))})(t,ch,i)});
  osc.start(t0-0.05);osc.stop(t+0.1);
  var fin=setTimeout(function(){cur=null;done&&done()},Math.max(0,(t+0.05-c.currentTime)*1000));timers.push(fin);
  var h={dur:t-t0,stop:function(){timers.forEach(clearTimeout);try{osc.stop()}catch(e){}try{g.disconnect()}catch(e){}}};cur=h;return h}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function pat(code){var s=el("span","mp");code.split("").forEach(function(x){s.appendChild(el("i",x==="."?"dd":"dl"))});return s}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
var S={c:+ls("lz-mc")||18,s:+ls("lz-ms")||12,f:+ls("lz-mf")||600,alpha:ls("lz-ma")||"lat",n:+ls("lz-mn")||5};
function save(){ls("lz-mc",S.c);ls("lz-ms",S.s);ls("lz-mf",S.f);ls("lz-ma",S.alpha);ls("lz-mn",S.n)}
function build(){var host=document.getElementById("pcb");if(!host)return;stopSeq();var bg=document.documentElement.lang==="bg",T=function(e,b){return bg?b:e};host.innerHTML="";
  /* ---- tables ---- */
  var h1=el("h3","mh",T("Morse code","Морзова азбука"));host.appendChild(h1);
  host.appendChild(el("p","lead sm",T("Press any character to hear it. A dash is three times as long as a dot.","Натисни знак, за да го чуеш. Тирето е три пъти по-дълго от точката.")));
  var tw=el("div","tws");
  function grid(title,groups){var box=el("div","tw mbox");box.appendChild(el("div","mt",title));groups.forEach(function(g){if(g[0])box.appendChild(el("div","ms",g[0]));var gr=el("div","mg");g[1].forEach(function(ch){var b=el("button","mc");b.type="button";b.setAttribute("aria-label",ch+" "+ALL[ch]);b.appendChild(el("b",null,ch));b.appendChild(pat(ALL[ch]));b.onclick=function(){seq(ch,S,null)};gr.appendChild(b)});box.appendChild(gr)});return box}
  var L=("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?/=+-@()'\"").split("");
  tw.appendChild(grid(T("Latin","Латиница"),[[T("Letters","Букви"),L.slice(0,26)],[T("Digits","Цифри"),L.slice(26,36)],[T("Punctuation","Препинателни знаци"),L.slice(36)]]));
  tw.appendChild(grid(T("Cyrillic","Кирилица"),[[T("Bulgarian letters","Български букви"),Object.keys(CYR)]]));
  host.appendChild(tw);
  /* ---- abbreviations ---- */
  host.appendChild(el("h3","mh",T("Abbreviations used in CW","Съкращения в морза")));
  host.appendChild(el("p","lead sm",T("Prosigns are sent as one run-together character. Q-codes are questions when followed by a question mark and answers otherwise.","Служебните знаци се предават слято, като един знак. Q-кодовете са въпроси, когато са последвани от въпросителен знак, и отговори в останалите случаи.")));
  var ab=el("div","tws mab");
  function tbl(title,head,rows){var w=el("div","tw");var t=el("table","pt");var th=el("thead"),tr=el("tr");head.forEach(function(x){tr.appendChild(el("th",null,x))});th.appendChild(tr);t.appendChild(th);var tb=el("tbody");rows.forEach(function(r){var tr=el("tr");r.forEach(function(c,i){var td=el("td");if(c&&c.nodeType)td.appendChild(c);else td.textContent=c;tr.appendChild(td)});tb.appendChild(tr)});t.appendChild(tb);w.appendChild(el("div","mt",title));w.appendChild(t);return w}
  var col1=el("div","mcol"),col2=el("div","mcol");
  col1.appendChild(tbl(T("Prosigns","Служебни знаци"),[T("Sign","Знак"),T("Pattern","Код"),T("Meaning","Значение")],PRO.map(function(r){return[r[0],pat(r[1]),bg?r[3]:r[2]]})));
  col1.appendChild(tbl(T("Q-codes","Q-кодове"),[T("Code","Код"),T("Meaning","Значение")],Q.map(function(r){return[r[0],bg?r[2]:r[1]]})));
  col2.appendChild(tbl(T("Common abbreviations","Често използвани съкращения"),[T("Abbr.","Съкр."),T("Meaning","Значение")],AB.map(function(r){return[r[0],bg?r[2]:r[1]]})));
  ab.appendChild(col1);ab.appendChild(col2);host.appendChild(ab);
  /* ---- trainer ---- */
  host.appendChild(el("h3","mh",T("Practice Morse","Тренировка по морза")));
  host.appendChild(el("p","lead sm",T("Uses the Koch method: start with a few characters at a fairly high speed with wide gaps, and add one character at a time once you copy 90 % correctly.","Методът на Кох: започваш с малко знаци при доста висока скорост и широки паузи и добавяш по един знак, когато разчиташ 90 % вярно.")));
  var tr_=el("div","trn");host.appendChild(tr_);
  function slider(lab,id,min,max,val,unit,cb){var w=el("label","cf");var sp=el("span",null,lab+": ");var v=el("b",null,val+unit);sp.appendChild(v);var i=el("input");i.type="range";i.min=min;i.max=max;i.value=val;i.id=id;i.oninput=function(){v.textContent=i.value+unit;cb(+i.value)};w.appendChild(sp);w.appendChild(i);return w}
  var cfg=el("div","cfm mcfg");
  cfg.appendChild(slider(T("Character speed","Скорост на знаците"),"m_c",8,35,S.c," WPM",function(v){S.c=v;if(S.s>v){S.s=v;var e=document.getElementById("m_s");e.value=v;e.previousSibling.lastChild.textContent=v+" WPM"}save()}));
  cfg.appendChild(slider(T("Effective speed (gaps)","Ефективна скорост (паузи)"),"m_s",4,35,Math.min(S.s,S.c)," WPM",function(v){S.s=v;save()}));
  cfg.appendChild(slider(T("Tone","Тон"),"m_f",400,1000,S.f," Hz",function(v){S.f=v;save()}));
  var al=el("label","cf");al.appendChild(el("span",null,T("Alphabet","Азбука")));var sel=el("select");sel.id="m_a";[["lat",T("Latin","Латиница")],["cyr",T("Cyrillic","Кирилица")]].forEach(function(o){var op=el("option",null,o[1]);op.value=o[0];sel.appendChild(op)});sel.value=S.alpha;sel.onchange=function(){S.alpha=sel.value;S.n=Math.min(S.n,order().length);save();refreshN()};al.appendChild(sel);cfg.appendChild(al);
  var nl=el("label","cf"),nsp=el("span",null,T("Characters learned: ","Научени знаци: ")),nv=el("b");nsp.appendChild(nv);var nin=el("input");nin.type="range";nin.id="m_n";nin.min=2;nl.appendChild(nsp);nl.appendChild(nin);cfg.appendChild(nl);
  function order(){return S.alpha==="cyr"?KOCH_C:KOCH_L}
  function set(){return order().slice(0,S.n)}
  function refreshN(){var o=order();nin.max=o.length;S.n=Math.max(2,Math.min(S.n,o.length));nin.value=S.n;nv.textContent=S.n+" · "+set().join(" ");}
  nin.oninput=function(){S.n=+nin.value;save();refreshN()};refreshN();
  tr_.appendChild(cfg);
  var modes=el("div","rtabs mm");var panes={};var cur_m="listen";
  [["listen",T("Listen and type","Слушай и пиши")],["char",T("Name the character","Познай знака")],["send",T("Send with a key","Предавай с ключ")],["text",T("Text to Morse","Текст в морз")]].forEach(function(m){var b=el("button",m[0]===cur_m?"on":"",m[1]);b.type="button";b.onclick=function(){stopSeq();cur_m=m[0];Array.prototype.forEach.call(modes.children,function(x){x.classList.toggle("on",x===b)});for(var k in panes)panes[k].hidden=k!==m[0]};modes.appendChild(b)});
  tr_.appendChild(modes);
  /* listen & type */
  var P1=el("div","mp1");panes.listen=P1;var grp="",tot=0,ok=0;
  var r1=el("div","mrow"),bS=el("button","h3b",T("▶ Play a group","▶ Пусни група")),bR=el("button","h3b",T("↻ Repeat","↻ Повтори")),bSh=el("button","h3b",T("Show","Покажи"));[bS,bR,bSh].forEach(function(b){b.type="button";r1.appendChild(b)});
  var inp=el("input","inp mi");inp.type="text";inp.placeholder=T("Type what you hear, then press Enter","Напиши какво чуваш и натисни Enter");inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("aria-label",T("Answer","Отговор"));
  var res=el("div","mres"),st=el("div","mst");
  function rnd(n){var s=set(),o="";for(var i=0;i<n;i++)o+=s[Math.floor(Math.random()*s.length)];return o}
  function play(){if(!grp)grp=rnd(5);seq(grp,S,null)}
  function stat(){st.textContent=tot?T("Accuracy this session: ","Точност в тази сесия: ")+Math.round(100*ok/tot)+" % ("+ok+"/"+tot+")":""}
  bS.onclick=function(){grp=rnd(5);res.textContent="";inp.value="";inp.focus();play()};bR.onclick=function(){if(grp)play();else bS.onclick()};
  bSh.onclick=function(){if(grp){res.textContent="";var s=el("span","mans",grp.split("").join(" "));res.appendChild(s)}};
  function check(){if(!grp)return;var a=inp.value.toUpperCase().replace(/\s/g,""),g=grp,html=el("div","mcmp"),c=0;for(var i=0;i<g.length;i++){var d=el("span",a[i]===g[i]?"y":"n",g[i]);if(a[i]===g[i])c++;html.appendChild(d)}tot+=g.length;ok+=c;res.innerHTML="";res.appendChild(html);res.appendChild(el("div","mnote",c===g.length?T("Correct!","Вярно!"):T("Correct: ","Вярно: ")+c+"/"+g.length));stat();grp="";inp.value="";if(c===g.length&&tot>=20&&ok/tot>=0.9&&S.n<order().length)res.appendChild(el("div","mnote up",T("90 % reached. Add the next character with the slider above.","Достигна 90 %. Добави следващия знак от плъзгача по-горе.")))}
  inp.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();check()}};
  P1.appendChild(r1);P1.appendChild(inp);P1.appendChild(res);P1.appendChild(st);tr_.appendChild(P1);
  /* name the character */
  var P2=el("div","mp2");P2.hidden=true;panes.char=P2;var tgt="",sc=0,sn=0,streak=0;
  var r2=el("div","mrow"),b2=el("button","h3b",T("▶ Play a character","▶ Пусни знак")),b2r=el("button","h3b",T("↻ Repeat","↻ Повтори"));[b2,b2r].forEach(function(b){b.type="button";r2.appendChild(b)});
  var ans=el("div","mg mans2"),fb=el("div","mres"),st2=el("div","mst");
  function next(){tgt=set()[Math.floor(Math.random()*S.n)];fb.textContent="";seq(tgt,S,null)}
  b2.onclick=function(){next()};b2r.onclick=function(){if(tgt)seq(tgt,S,null);else next()};
  function drawAns(){ans.innerHTML="";set().forEach(function(ch){var b=el("button","mc",null);b.type="button";b.appendChild(el("b",null,ch));b.onclick=function(){if(!tgt){next();return}sn++;if(ch===tgt){sc++;streak++;fb.innerHTML="";fb.appendChild(el("div","mnote",T("Correct!","Вярно!")+" "+tgt+" "));fb.lastChild.appendChild(pat(ALL[tgt]));var t=tgt;tgt="";setTimeout(next,700)}else{streak=0;fb.innerHTML="";var d=el("div","mnote bad",T("Not quite. It was ","Не точно. Беше ")+tgt+" ");d.appendChild(pat(ALL[tgt]));fb.appendChild(d);var t2=tgt;setTimeout(function(){seq(t2,S,null)},600)}st2.textContent=T("Score: ","Резултат: ")+sc+"/"+sn+"  ·  "+T("streak ","серия ")+streak};ans.appendChild(b)})}
  drawAns();nin.addEventListener("input",function(){drawAns();tgt=""});sel.addEventListener("change",function(){drawAns();tgt=""});
  P2.appendChild(r2);P2.appendChild(ans);P2.appendChild(fb);P2.appendChild(st2);tr_.appendChild(P2);
  /* send with a key */
  var P3=el("div","mp3");P3.hidden=true;panes.send=P3;
  var key=el("button","mkey",T("Hold to send (or hold Space)","Задръж за предаване (или задръж Space)"));key.type="button";
  var pv=el("div","mdec mono"),txt=el("div","mdec2 mono"),tg=el("div","mtg"),r3=el("div","mrow"),bClr=el("button","h3b",T("Clear","Изчисти")),bTg=el("button","h3b",T("Give me a target","Дай ми задача"));[bClr,bTg].forEach(function(b){b.type="button";r3.appendChild(b)});
  var press=0,pat_="",out="",lt=null,wt=null,target="",tone=null;
  function tu(){return 1.2/S.c*1000}
  function startTone(){var c=AC();if(!c||tone)return;var o=c.createOscillator(),g=c.createGain();o.frequency.value=S.f;g.gain.value=0;o.connect(g);g.connect(c.destination);g.gain.setTargetAtTime(0.4,c.currentTime,0.004);o.start();tone={o:o,g:g}}
  function endTone(){if(!tone)return;var c=ac;tone.g.gain.setTargetAtTime(0,c.currentTime,0.004);var o=tone.o;setTimeout(function(){try{o.stop()}catch(e){}},60);tone=null}
  function commit(){if(!pat_)return;var ch=REV[pat_]||"?";out+=ch;pat_="";pv.textContent="";txt.textContent=out;if(target&&ch===target){target="";tg.innerHTML="";tg.appendChild(el("span","mnote",T("Well done!","Браво!")));setTimeout(function(){bTg.onclick()},900)}wt=setTimeout(function(){if(out&&out.slice(-1)!==" "){out+=" ";txt.textContent=out}},tu()*4)}
  function down(e){if(e&&e.preventDefault)e.preventDefault();if(press)return;press=Date.now();clearTimeout(lt);clearTimeout(wt);key.classList.add("on");startTone()}
  function up(){if(!press)return;var d=Date.now()-press;press=0;key.classList.remove("on");endTone();pat_+=d<2*tu()?".":"-";pv.textContent=pat_;lt=setTimeout(commit,tu()*2.5)}
  key.addEventListener("pointerdown",down);if(window.__mup)removeEventListener("pointerup",window.__mup);window.__mup=up;addEventListener("pointerup",up);key.addEventListener("pointercancel",up);
  key.addEventListener("keydown",function(e){if(e.code==="Space"||e.key==="Enter"){if(!e.repeat)down(e);else e.preventDefault()}});key.addEventListener("keyup",function(e){if(e.code==="Space"||e.key==="Enter"){e.preventDefault();up()}});
  bClr.onclick=function(){out="";pat_="";pv.textContent="";txt.textContent=""};
  bTg.onclick=function(){target=set()[Math.floor(Math.random()*S.n)];tg.innerHTML="";tg.appendChild(el("span",null,T("Send: ","Предай: ")));tg.appendChild(el("b","mbig",target));tg.appendChild(pat(ALL[target]))};
  P3.appendChild(tg);P3.appendChild(key);P3.appendChild(pv);P3.appendChild(txt);P3.appendChild(r3);P3.appendChild(el("p","mst",T("A press shorter than two dot lengths is a dot, longer is a dash. A pause of about 2.5 dots ends the character. The speed above sets the dot length.","Натискане, по-късо от две точки, е точка, а по-дълго е тире. Пауза от около 2,5 точки завършва знака. Скоростта по-горе определя дължината на точката.")));tr_.appendChild(P3);
  /* text to morse */
  var P4=el("div","mp4");P4.hidden=true;panes.text=P4;
  var ta=el("textarea","inp mta");ta.value="CQ CQ DE LZ1REB K";ta.rows=2;ta.setAttribute("aria-label",T("Text to play","Текст за пускане"));
  var r4=el("div","mrow"),bp=el("button","h3b",T("▶ Play","▶ Пусни")),bs=el("button","h3b",T("■ Stop","■ Спри"));[bp,bs].forEach(function(b){b.type="button";r4.appendChild(b)});
  var lamp=el("div","mlamp"),cc=el("div","mcc mono"),lpat=el("div","mcc2");
  bp.onclick=function(){cc.textContent="";seq(ta.value,S,function(ch,i,on){lamp.classList.toggle("on",on);if(on){cc.textContent=ch;lpat.innerHTML="";lpat.appendChild(pat(ALL[ch]||""))}},function(){lamp.classList.remove("on")})};
  bs.onclick=function(){stopSeq();lamp.classList.remove("on")};
  P4.appendChild(ta);P4.appendChild(r4);var lw=el("div","mlw");lw.appendChild(lamp);lw.appendChild(cc);lw.appendChild(lpat);P4.appendChild(lw);tr_.appendChild(P4)}
window.initMorse=function(reg){build();reg(build)};
})();
