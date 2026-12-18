function renderAdmin(){
  document.getElementById("aNY").value=S.nom.y;
  document.getElementById("aNL").value=S.nom.l;
  var tgT=document.getElementById("tgT");
  tgT.value="";
  tgT.placeholder=S.tg.enabled?"Token saqlangan (yangi token kiritsangiz ozgaradi)":"1234567890:AABBcc...";
  document.getElementById("tgC").value=S.tg.cid||"";
  renderAL("l");renderAL("y");
}
function renderAL(who){
  var ul=document.getElementById("a"+(who==="l"?"L":"Y")+"L");
  ul.innerHTML="";
  (who==="l"?S.lH:S.yH).forEach(function(h,i){
    var li=document.createElement("li");li.className="li";
    var sp=document.createElement("span");sp.textContent=h;li.appendChild(sp);
    var btn=document.createElement("button");btn.className="del-btn";btn.textContent="Ochirish";
    btn.onclick=function(){delH(who,i)};
    li.appendChild(btn);ul.appendChild(li);
  });
}
function addH(who){
  var inp=document.getElementById("nw"+(who==="l"?"L":"Y")),v=inp.value.trim();
  if(!v)return;
  var list=(who==="l"?S.lH:S.yH).slice();list.push(v);
  emitAdmin("admin:employees",{who:who,list:list},function(r){
    if(r&&r.ok){inp.value="";var ok=document.getElementById(who+"HOk");ok.style.display="block";setTimeout(function(){ok.style.display="none"},1500)}
    else alert((r&&r.err)||"Xato");
  });
}
function delH(who,i){
  var list=(who==="l"?S.lH:S.yH).slice();list.splice(i,1);
  emitAdmin("admin:employees",{who:who,list:list},function(r){
    if(!(r&&r.ok))alert((r&&r.err)||"Xato");
  });
}
function saveNom(){
  emitAdmin("admin:names",{y:document.getElementById("aNY").value.trim(),l:document.getElementById("aNL").value.trim()},function(r){
    if(r&&r.ok){var ok=document.getElementById("nomOk");ok.style.display="block";setTimeout(function(){ok.style.display="none"},2000)}
    else alert((r&&r.err)||"Xato");
  });
}
function savePass(){
  var m=[["nYL","y","l"],["nYP","y","p"],["nLL","l","l"],["nLP","l","p"],["nAL","a","l"],["nAP","a","p"]];
  var out={},any=false;
  m.forEach(function(x){
    var v=document.getElementById(x[0]).value.trim();if(!v)return;
    if(!out[x[1]])out[x[1]]={};
    out[x[1]][x[2]]=v;any=true;
  });
  if(!any)return;
  emitAdmin("admin:creds",{creds:out},function(r){
    if(r&&r.ok){
      m.forEach(function(x){document.getElementById(x[0]).value=""});
      var ok=document.getElementById("passOk");ok.style.display="block";setTimeout(function(){ok.style.display="none"},2000);
    }else alert((r&&r.err)||"Xato");
  });
}
function saveTg(){
  var tok=document.getElementById("tgT").value.trim();
  var cid=document.getElementById("tgC").value.trim();
  var payload={cid:cid};
  if(tok)payload.tok=tok;
  emitAdmin("admin:tg",payload,function(r){
    if(r&&r.ok){document.getElementById("tgT").value="";var ok=document.getElementById("tgOk");ok.style.display="block";setTimeout(function(){ok.style.display="none"},2000)}
    else alert((r&&r.err)||"Xato");
  });
}
function testTg(){
  emitAdmin("admin:tgTest",{},function(r){
    if(r&&r.ok)alert("Yuborildi!");
    else alert("Xato: "+((r&&r.err)||"ulanish xatosi"));
  });
}

// PARTICLES
(function(){
  var c=document.getElementById("particles"),ctx=c.getContext("2d"),pts=[];
  function init(){
    c.width=window.innerWidth;c.height=window.innerHeight;pts=[];
    for(var i=0;i<55;i++)pts.push({x:Math.random()*c.width,y:Math.random()*c.height,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*2+1,col:Math.random()>.5?"rgba(230,57,70,":"rgba(21,101,192,"});
  }
  function draw(){
    ctx.clearRect(0,0,c.width,c.height);
    pts.forEach(function(p){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>c.width)p.vx*=-1;
      if(p.y<0||p.y>c.height)p.vy*=-1;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.col+".5)";ctx.fill();
    });
    for(var i=0;i<pts.length;i++)for(var j=i+1;j<pts.length;j++){
      var dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<120){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.strokeStyle="rgba(96,125,155,"+(.18*(1-d/120))+")";ctx.lineWidth=.5;ctx.stroke()}
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener("resize",init);init();draw();
})();
