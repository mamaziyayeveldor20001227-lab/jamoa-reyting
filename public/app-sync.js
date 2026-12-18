var S={
  nom:{y:"Yoshlar",l:"Liderlar"},
  tg:{enabled:false,cid:""},
  yH:["Gulnora Nazarova","Hamid Raximov","Iroda Sobirov","Jasur Ergashev","Kamola Tursunova"],
  lH:["Ali Karimov","Bobur Yusupov","Diyorbek Toshmatov","Eldor Abdullayev","Farrux Mirzayev"],
  nat:{}
};
var T={y:null,l:null,a:null};
(function(){try{var sv=localStorage.getItem("rS");if(sv){var p=JSON.parse(sv);["nom","tg","yH","lH","nat"].forEach(function(k){if(p[k]!==undefined)S[k]=p[k]})}}catch(e){}})();
function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}

/* ===== REAL-TIME SERVER SYNC (Socket.IO) ===== */
var socket=null,_applyingRemote=false;
function currentPanel(){
  var act=document.querySelector(".panel.active");
  return act?act.id.replace("panel-",""):"ekran";
}
function initSocket(){
  if(typeof io==="undefined"){setLive(false,"Server topilmadi");return}
  socket=io();
  socket.on("connect",function(){setLive(true,"Onlayn - Real vaqtda")});
  socket.on("disconnect",function(){setLive(false,"Aloqa uzildi")});
  socket.on("connect_error",function(){setLive(false,"Serverga ulanmadi")});
  socket.on("state:full",function(remote){
    if(!remote)return;
    _applyingRemote=true;
    Object.keys(remote).forEach(function(k){S[k]=remote[k]});
    try{localStorage.setItem("rS",JSON.stringify(S))}catch(e){}
    var p=currentPanel();
    if(p==="ekran")renderEkran();
    if(p==="admin"&&document.getElementById("aDash").style.display!=="none")renderAdmin();
    // Yoshlar/Liderlar kartalari - agar hech qaysi input yozilmayotgan bo'lsa, yangilaymiz
    var af=document.activeElement;
    var typingInCard=af&&(af.closest(".h-card"));
    if(!typingInCard){
      if(p==="yoshlar"&&document.getElementById("yDash").style.display!=="none")renderCards("y");
      if(p==="liderlar"&&document.getElementById("lDash").style.display!=="none")renderCards("l");
    }
    _applyingRemote=false;
  });
}
function setLive(on,txt){
  var dot=document.getElementById("liveDot"),t=document.getElementById("liveTxt");
  if(!dot)return;
  dot.classList.toggle("off",!on);
  t.textContent=txt;
}
function pushState(){
  if(!(socket&&socket.connected))return;
  var tok=T[currentPanel()];
  if(!tok)return;
  socket.emit("state:update",{token:tok,nat:S.nat});
}
function emitAdmin(ev,payload,cb){
  cb=cb||function(){};
  if(!(socket&&socket.connected)){cb({ok:false,err:"Serverga ulanish yoq"});return}
  if(!T.a){cb({ok:false,err:"Admin sessiyasi yoq. Qaytadan kiring."});return}
  payload=payload||{};payload.token=T.a;socket.emit(ev,payload,cb);
}
initSocket();
/* ===== END SYNC ===== */

function sv(){
  try{localStorage.setItem("rS",JSON.stringify(S))}catch(e){}
  if(!_applyingRemote)pushState();
}
function showPanel(n,b){
  document.querySelectorAll(".panel").forEach(function(p){p.classList.remove("active")});
  document.querySelectorAll(".nav-btn").forEach(function(x){x.classList.remove("active")});
  document.getElementById("panel-"+n).classList.add("active");
  b.classList.add("active");
  if(n==="ekran")renderEkran();
}
function gS(id){return S.nat[id]||{oz:0,tj:0,qr:0,lid:0,usp:0}}
function zak(s){return(s.oz||0)+(s.tj||0)+(s.qr||0)}
function tot(s){return zak(s)+(s.lid||0)+(s.usp||0)}
function knv(s){var z=zak(s),l=s.lid||0;return z>0?Math.round(l/z*100):0}

var _prevScores={};
function flashIf(id,newVal){
  var el=document.getElementById(id);
  if(!el)return;
  var prev=_prevScores[id];
  el.textContent=newVal;
  if(prev!==undefined&&prev!==newVal){
    el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash");
  }
  _prevScores[id]=newVal;
}
function renderEkran(){
  document.getElementById("yNom").textContent=S.nom.y;
  document.getElementById("lNom").textContent=S.nom.l;
  var all=[];
  S.yH.forEach(function(n){all.push({name:n,j:"y",s:gS("y_"+n)})});
  S.lH.forEach(function(n){all.push({name:n,j:"l",s:gS("l_"+n)})});
  all.sort(function(a,b){var d=tot(b.s)-tot(a.s);return d!==0?d:knv(b.s)-knv(a.s)});
  var yT=S.yH.reduce(function(ac,n){return ac+zak(gS("y_"+n))},0);
  var lT=S.lH.reduce(function(ac,n){return ac+zak(gS("l_"+n))},0);
  var yLid=S.yH.reduce(function(ac,n){return ac+(gS("y_"+n).lid||0)},0);
  var lLid=S.lH.reduce(function(ac,n){return ac+(gS("l_"+n).lid||0)},0);
  var yTj=S.yH.reduce(function(ac,n){return ac+(gS("y_"+n).tj||0)},0);
  var lTj=S.lH.reduce(function(ac,n){return ac+(gS("l_"+n).tj||0)},0);
  var yQr=S.yH.reduce(function(ac,n){return ac+(gS("y_"+n).qr||0)},0);
  var lQr=S.lH.reduce(function(ac,n){return ac+(gS("l_"+n).qr||0)},0);
  flashIf("yScore",yT);
  flashIf("lScore",lT);
  document.getElementById("yKonv").textContent=(yT>0?Math.round(yLid/yT*100):0)+"%";
  document.getElementById("lKonv").textContent=(lT>0?Math.round(lLid/lT*100):0)+"%";
  document.getElementById("yTj").textContent=yTj;
  document.getElementById("lTj").textContent=lTj;
  document.getElementById("yQr").textContent=yQr;
  document.getElementById("lQr").textContent=lQr;
  var g=yT+lT||1,yP=Math.round(yT/g*100);
  document.getElementById("strY").style.width=yP+"%";
  document.getElementById("strL").style.width=(100-yP)+"%";
  document.getElementById("strYP").textContent=yP+"%";
  document.getElementById("strLP").textContent=(100-yP)+"%";
  var body=document.getElementById("reytingBody");
  body.innerHTML="";
  all.forEach(function(h,i){
    var r=i+1,s=h.s,z=zak(s),k=knv(s);
    var badge=r===1?"&#129351;":r===2?"&#129352;":r===3?"&#129353;":"<span class='rank-num'>"+r+"</span>";
    var cls=r===1?"r1":r===2?"r2":r===3?"r3":"";
    var tag=h.j==="y"?"<span class='h-tag tag-y'>"+esc(S.nom.y)+"</span>":"<span class='h-tag tag-l'>"+esc(S.nom.l)+"</span>";
    var kc=k>=50?"#4ade80":k>=30?"#facc15":"#f87171";
    var kb=k>=50?"#16a34a":k>=30?"#ca8a04":"#dc2626";
    var row=document.createElement("div");
    row.className="hodim-row "+cls;
    row.style.animationDelay=(i*0.06)+"s";
    row.innerHTML=
      "<div class='rank-col'>"+badge+"</div>"+
      "<div class='info-col'><div class='h-name'>"+esc(h.name)+"</div>"+tag+"</div>"+
      "<div class='stat-col'>"+
        "<div class='stat-big'>"+z+"</div>"+
        "<div class='stat-subs'>"+
          "<span class='ss ss-oz'>"+(s.oz||0)+" &#127482;&#127487;</span>"+
          "<span class='ss ss-tj'>"+(s.tj||0)+" &#127481;&#127471;</span>"+
          "<span class='ss ss-qr'>"+(s.qr||0)+" &#127472;&#127468;</span>"+
        "</div>"+
        "<div class='stat-lbl'>ZAKAZ</div>"+
      "</div>"+
      "<div class='konv-col'>"+
        "<div class='konv-pct' style='color:"+kc+"'>"+k+"%</div>"+
        "<div class='konv-bw'><div class='konv-b' style='width:"+k+"%;background:"+kb+"'></div></div>"+
        "<div class='konv-lbl'>"+(s.lid||0)+" LID</div>"+
      "</div>"+
      "<div class='stat-col'><div class='stat-big'>"+(s.usp||0)+"</div><div class='stat-lbl'>USP</div></div>";
    body.appendChild(row);
  });
}
renderEkran();
