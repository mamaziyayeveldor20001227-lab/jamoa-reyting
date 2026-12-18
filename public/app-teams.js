function doLogin(who){
  var li={y:"yLI",l:"lLI",a:"aLI"}[who],pi={y:"yPI",l:"lPI",a:"aPI"}[who];
  var l=document.getElementById(li).value.trim(),p=document.getElementById(pi).value;
  var errEl=document.getElementById(who+"Err");
  errEl.textContent="";
  if(!(socket&&socket.connected)){errEl.textContent="Serverga ulanish yoq";return}
  socket.emit("auth:login",{role:who,login:l,password:p},function(res){
    if(res&&res.ok){
      T[who]=res.token;
      document.getElementById(pi).value="";
      document.getElementById({y:"yLogin",l:"lLogin",a:"aLogin"}[who]).style.display="none";
      document.getElementById({y:"yDash",l:"lDash",a:"aDash"}[who]).style.display="block";
      if(who==="y")renderCards("y");
      else if(who==="l")renderCards("l");
      else renderAdmin();
    }else{
      errEl.textContent=(res&&res.err)||"Login yoki parol notogri";
    }
  });
}
function doLogout(who){
  T[who]=null;
  document.getElementById({y:"yLogin",l:"lLogin",a:"aLogin"}[who]).style.display="flex";
  document.getElementById({y:"yDash",l:"lDash",a:"aDash"}[who]).style.display="none";
}

function renderCards(who){
  var list=who==="y"?S.yH:S.lH;
  var cont=document.getElementById(who==="y"?"yCards":"lCards");
  cont.innerHTML="";
  list.forEach(function(name){
    var id=who+"_"+name,s=gS(id);
    var card=document.createElement("div");
    card.className="h-card";
    var zId="zS_"+id.replace(/\s/g,"_");
    var safeId=id.replace(/\s/g,"_");
    card.innerHTML=
      "<div class='h-cn'>"+(who==="y"?"&#128308;":"&#128309;")+" "+esc(name)+"</div>"+
      "<div class='sg'>"+
        "<div class='sb'><label>&#127482;&#127487; Ozbek</label><input type='number' min='0' data-f='oz' data-id='"+esc(id)+"' value='"+(s.oz||0)+"'></div>"+
        "<div class='sb'><label>&#127481;&#127471; Tojik</label><input type='number' min='0' data-f='tj' data-id='"+esc(id)+"' value='"+(s.tj||0)+"'></div>"+
        "<div class='sb'><label>&#127472;&#127468; Qirgiz</label><input type='number' min='0' data-f='qr' data-id='"+esc(id)+"' value='"+(s.qr||0)+"'></div>"+
        "<div class='sb'><label>&#127919; Lid</label><input type='number' min='0' data-f='lid' data-id='"+esc(id)+"' value='"+(s.lid||0)+"'></div>"+
        "<div class='sb'><label>&#9989; USP</label><input type='number' min='0' data-f='usp' data-id='"+esc(id)+"' value='"+(s.usp||0)+"'></div>"+
        "<div class='sb' style='background:var(--card2);border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px'>"+
          "<label>ZAKAZ</label>"+
          "<div style='font-size:20px;font-weight:900;color:var(--acc)' id='"+esc(zId)+"'>"+zak(s)+"</div>"+
        "</div>"+
      "</div>"+
      "<button class='save-btn' id='sbtn_"+esc(safeId)+"'>Saqlash</button>"+
      "<div class='save-ok' id='ok_"+esc(safeId)+"'>Saqlandi!</div>";
    cont.appendChild(card);
    document.getElementById("sbtn_"+safeId).addEventListener("click",function(){saveH(id,name,who)});
    card.querySelectorAll("[data-f='oz'],[data-f='tj'],[data-f='qr']").forEach(function(inp){
      inp.addEventListener("input",function(){
        var oz=parseInt(card.querySelector("[data-f='oz']").value)||0;
        var tj=parseInt(card.querySelector("[data-f='tj']").value)||0;
        var qr=parseInt(card.querySelector("[data-f='qr']").value)||0;
        var el=document.getElementById(zId);
        if(el)el.textContent=oz+tj+qr;
      });
    });
  });
}

function saveH(id,name,who){
  var prevT=tot(gS(id));
  if(!S.nat[id])S.nat[id]={};
  document.querySelectorAll("[data-id]").forEach(function(inp){
    if(inp.dataset.id===id)S.nat[id][inp.dataset.f]=parseInt(inp.value)||0;
  });
  sv();
  var newT=tot(S.nat[id]);
  var safeId=id.replace(/\s/g,"_");
  var okEl=document.getElementById("ok_"+safeId);
  if(okEl){okEl.style.display="block";setTimeout(function(){okEl.style.display="none"},2000)}
  checkCong(name,who,prevT,newT);
  renderEkran();
}

function checkCong(name,who,prevT,newT){
  if(newT<=prevT)return;
  var all=[];
  S.yH.forEach(function(n){all.push({name:n,t:tot(gS("y_"+n)),k:knv(gS("y_"+n))})});
  S.lH.forEach(function(n){all.push({name:n,t:tot(gS("l_"+n)),k:knv(gS("l_"+n))})});
  all.sort(function(a,b){return b.t-a.t||b.k-a.k});
  if(all.length&&all[0].name===name){
    var box=document.getElementById("congBox"),ov=document.getElementById("cong");
    box.className="cong-box "+(who==="y"?"ys":"ls");
    document.getElementById("congJamo").textContent=(who==="y"?S.nom.y:S.nom.l)+" JAMOSI";
    document.getElementById("congName").textContent=name;
    ov.classList.add("show");
    setTimeout(function(){ov.classList.remove("show")},3000);
  }
}
