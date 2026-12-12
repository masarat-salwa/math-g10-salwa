/* مختبر الرياضيات التفاعلي: حاسبات ومحاكاة مطابقة لدروس الكتاب */
(function(){
const P=()=>window.MATH_PLOT; const {m,f,M,D}=MF;
const fx=v=>{ if(Math.abs(v-Math.round(v))<1e-9) return String(Math.round(v)); for(let d=2;d<=40;d++){ const n=v*d; if(Math.abs(n-Math.round(n))<1e-7) return (Math.round(n)<0?"−":"")+Math.abs(Math.round(n))+"/"+d; } return v.toFixed(3); };
const num=s=>{ s=String(s).trim().replace("−","-"); if(s.includes("/")){ const [a,b]=s.split("/"); return +a/ +b; } return +s; };
const TOOLS=[
 {id:"abs",t:"دالة القيمة المطلقة والانسحاب",l:"1-1",ico:"|x|"},
 {id:"quad",t:"حل المعادلة التربيعية والمميز",l:"1-3",ico:"Δ"},
 {id:"ineq",t:"المتباينة التربيعية وإشارة المقدار",l:"1-5",ico:"≤"},
 {id:"mat",t:"حاسبة المصفوفات (جمع، طرح، ضرب، kA)",l:"2-2",ico:"[ ]"},
 {id:"det",t:"المحدد والنظير الضربي",l:"2-4",ico:"|A|"},
 {id:"cramer",t:"حل نظام معادلتين (كرامر / النظير الضربي)",l:"2-5",ico:"{"},
 {id:"area",t:"مساحة المثلث بالمحددات",l:"2-5",ico:"△"},
 {id:"seq",t:"مستكشف المتتاليات الحسابية والهندسية",l:"3-2",ico:"Tₙ"}
];
function matIn(id,r,c,vals){ let s='<span class="mat-in" id="'+id+'" style="grid-template-columns:repeat('+c+',auto)">'; for(let i=0;i<r;i++) for(let j=0;j<c;j++) s+='<input type="text" value="'+(vals?vals[i][j]:0)+'" data-i="'+i+'" data-j="'+j+'">'; return s+'</span>'; }
function readM(el,r,c){ const A=[]; for(let i=0;i<r;i++){A.push([]);for(let j=0;j<c;j++) A[i].push(num(el.querySelector('[data-i="'+i+'"][data-j="'+j+'"]').value)||0);} return A; }
const show=A=>M(A.map(r=>r.map(fx)));
const det2=A=>A[0][0]*A[1][1]-A[1][0]*A[0][1];
const det3=A=>A[0][0]*(A[1][1]*A[2][2]-A[1][2]*A[2][1])-A[0][1]*(A[1][0]*A[2][2]-A[1][2]*A[2][0])+A[0][2]*(A[1][0]*A[2][1]-A[1][1]*A[2][0]);
const UI={
 abs(h){ h.innerHTML='<div class="lab-grid"><div class="lab-panel"><p>'+m("y = a|x − h| + k")+' حيث a = 1 أو −1 (دالة المرجع)</p><label>a: <select id="a"><option value="1">1 → y = |x|</option><option value="-1">−1 → y = −|x|</option></select></label><label>h: <input type="range" id="h" min="-5" max="5" step="1" value="2"> <b id="hv"></b></label><label>k: <input type="range" id="k" min="-4" max="4" step="1" value="1"> <b id="kv"></b></label><div class="out" id="o"></div></div><canvas class="lab-canvas" id="cv"></canvas></div>';
   const go=()=>{ const a=+h.querySelector("#a").value,H=+h.querySelector("#h").value,K=+h.querySelector("#k").value; h.querySelector("#hv").textContent=H; h.querySelector("#kv").textContent=K; const g=P().setup(h.querySelector("#cv")),pl=P().plane(g,[-7,7],[-6,6]); P().curve(g,pl,x=>a*Math.abs(x),[-7,7],"rgba(20,33,61,.25)",2); P().curve(g,pl,x=>a*Math.abs(x-H)+K,[-7,7],"#c9973b"); P().dot(g,pl,H,K,"#14213d","("+H+" , "+K+")");
     const eq="y = "+(a<0?"−":"")+"|x "+(H>=0?"− "+H:"+ "+(-H))+"| "+(K>=0?"+ "+K:"− "+(-K));
     h.querySelector("#o").innerHTML="الدالة: "+m(eq)+"<br>دالة المرجع: "+m(a>0?"y = |x|":"y = −|x|")+"<br>"+(H?"انسحاب أفقي "+Math.abs(H)+" وحدة إلى "+(H>0?"اليمين":"اليسار")+"<br>":"")+(K?"انسحاب رأسي "+Math.abs(K)+" وحدة إلى "+(K>0?"الأعلى":"الأسفل")+"<br>":"")+"رأس المنحنى "+m("("+H+" , "+K+")")+" · محور التناظر "+m("x = "+H)+"<br>المجال "+m("ℝ")+" · المدى "+m(a>0?"["+K+" , ∞)":"(−∞ , "+K+"]"); };
   h.querySelectorAll("input,select").forEach(x=>x.oninput=go); go(); },
 quad(h,ineq){ h.innerHTML='<div class="lab-grid"><div class="lab-panel"><p>'+(ineq?m("ax² + bx + c")+' <select id="s"><option>&gt;</option><option>≥</option><option>&lt;</option><option selected>≤</option></select> 0':m("ax² + bx + c = 0"))+'</p><label>a <input type="text" id="a" value="1"></label><label>b <input type="text" id="b" value="-2"></label><label>c <input type="text" id="c" value="-8"></label><button class="btn gold" id="go" type="button">احسب</button><div class="out" id="o"></div></div><canvas class="lab-canvas" id="cv"></canvas></div>';
   const go=()=>{ const a=num(h.querySelector("#a").value),b=num(h.querySelector("#b").value),c=num(h.querySelector("#c").value); const o=h.querySelector("#o"); if(!a){o.textContent="يجب أن تكون a ≠ 0";return;} const d=b*b-4*a*c; let s="Δ = b² − 4ac = "+fx(d)+"<br>"; let r=[];
     if(d>1e-12){ r=[(-b-Math.sqrt(d))/(2*a),(-b+Math.sqrt(d))/(2*a)].sort((x,y)=>x-y); s+="جذران حقيقيان مختلفان: "+m("x = "+fx(r[0])+" , x = "+fx(r[1])); } else if(Math.abs(d)<=1e-12){ r=[-b/(2*a)]; s+="جذران حقيقيان متساويان: "+m("x = −b/2a = "+fx(r[0])); } else s+="لا توجد جذور حقيقية "+m("S.S = ∅");
     s+="<br>مجموع الجذرين "+m("−b/a = "+fx(-b/a))+" · حاصل ضربهما "+m("c/a = "+fx(c/a));
     if(ineq){ const sg=h.querySelector("#s").value; const pos=sg===">"||sg==="≥", eqI=sg.length>1||sg==="≥"||sg==="≤"; const sgn=x=>a*x*x+b*x+c; let ss;
       if(r.length===2){ const inside=sgn((r[0]+r[1])/2)>0===pos; const L=eqI?"[":"(",R=eqI?"]":")"; ss=inside?L+fx(r[0])+" , "+fx(r[1])+R:"(−∞ , "+fx(r[0])+(eqI?"]":")")+" ∪ "+(eqI?"[":"(")+fx(r[1])+" , ∞)"; }
       else if(r.length===1){ const p=a>0; ss=(p===pos)?(eqI?"ℝ":"ℝ − {"+fx(r[0])+"}"):(eqI?"{"+fx(r[0])+"}":"∅"); }
       else ss=((a>0)===pos)?"ℝ":"∅"; s+="<br><b>مجموعة حل المتباينة: "+m("S.S = "+ss)+"</b>"; }
     o.innerHTML=s; const lim=Math.max(5,...r.map(x=>Math.abs(x)+2)); const vy=c-b*b/(4*a); const g=P().setup(h.querySelector("#cv")),pl=P().plane(g,[-lim,lim],[Math.min(-3,vy-2,0),Math.max(6,vy+2)]); P().curve(g,pl,x=>a*x*x+b*x+c,[-lim,lim],"#c9973b"); r.forEach(x=>P().dot(g,pl,x,0,"#14213d",fx(x))); };
   h.querySelector("#go").onclick=go; h.querySelectorAll("input,select").forEach(x=>x.onchange=go); go(); },
 ineq(h){ UI.quad(h,true); },
 mat(h){ h.innerHTML='<div class="lab-panel"><label>رتبة A: <input type="number" id="ar" value="2" min="1" max="4"> × <input type="number" id="ac" value="3" min="1" max="4"></label><label>رتبة B: <input type="number" id="br" value="2" min="1" max="4"> × <input type="number" id="bc" value="3" min="1" max="4"></label><div style="display:flex;gap:30px;flex-wrap:wrap;align-items:center;margin:10px 0"><div>A = <span id="A"></span></div><div>B = <span id="B"></span></div><label>k = <input type="text" id="k" value="5"></label></div><div class="tabs" id="ops"><button data-op="add">A + B</button><button data-op="sub">A − B</button><button data-op="mul">A × B</button><button data-op="mulba">B × A</button><button data-op="kA">kA</button></div><div class="out" id="o">اختر عملية.</div></div>';
   const build=()=>{ const ar=+h.querySelector("#ar").value,ac=+h.querySelector("#ac").value,br=+h.querySelector("#br").value,bc=+h.querySelector("#bc").value; h.querySelector("#A").innerHTML=matIn("mA",ar,ac,ar===2&&ac===3?[[2,3,-4],[5,4,3]]:null); h.querySelector("#B").innerHTML=matIn("mB",br,bc,br===2&&bc===3?[[0,3,2],[-2,-1,3]]:null); };
   ["ar","ac","br","bc"].forEach(i=>h.querySelector("#"+i).onchange=build); build();
   h.querySelector("#ops").onclick=e=>{ const op=e.target.dataset.op; if(!op) return; const ar=+h.querySelector("#ar").value,ac=+h.querySelector("#ac").value,br=+h.querySelector("#br").value,bc=+h.querySelector("#bc").value; const A=readM(h.querySelector("#mA"),ar,ac),B=readM(h.querySelector("#mB"),br,bc),k=num(h.querySelector("#k").value); const o=h.querySelector("#o");
     const mul=(X,Y)=>X.map(r=>Y[0].map((_,j)=>r.reduce((s,v,t)=>s+v*Y[t][j],0)));
     if(op==="add"||op==="sub"){ if(ar!==br||ac!==bc){o.innerHTML="لا يمكن "+(op==="add"?"جمع":"طرح")+" مصفوفتين مختلفتين في الرتبة.";return;} o.innerHTML=m(op==="add"?"A + B = ":"A − B = ")+show(A.map((r,i)=>r.map((v,j)=>op==="add"?v+B[i][j]:v-B[i][j])))+"<br>رتبة الناتج "+m(ar+" × "+ac); }
     else if(op==="kA") o.innerHTML=m(fx(k)+"A = ")+show(A.map(r=>r.map(v=>k*v)));
     else { const X=op==="mul"?A:B,Y=op==="mul"?B:A,xr=op==="mul"?[ar,ac]:[br,bc],yr=op==="mul"?[br,bc]:[ar,ac]; if(xr[1]!==yr[0]){o.innerHTML="لا يمكن الضرب: عدد أعمدة المصفوفة الأولى ("+xr[1]+") لا يساوي عدد صفوف الثانية ("+yr[0]+").";return;} o.innerHTML=m((op==="mul"?"A × B":"B × A")+" = ")+show(mul(X,Y))+"<br>رتبة الناتج "+m(xr[0]+" × "+yr[1]); } }; },
 det(h){ h.innerHTML='<div class="lab-panel"><div class="tabs"><button class="on" data-n="2">الرتبة الثانية</button><button data-n="3">الرتبة الثالثة</button></div><div id="w"></div><button class="btn gold" id="go" type="button">احسب المحدد</button><div class="out" id="o"></div></div>'; let n=2;
   const build=()=>{ h.querySelector("#w").innerHTML="A = "+matIn("mA",n,n,n===2?[[2,3],[-1,5]]:[[4,-8,3],[-3,2,6],[-4,5,9]]); };
   h.querySelector(".tabs").onclick=e=>{ if(!e.target.dataset.n) return; n=+e.target.dataset.n; h.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b===e.target)); build(); h.querySelector("#o").innerHTML=""; };
   h.querySelector("#go").onclick=()=>{ const A=readM(h.querySelector("#mA"),n,n); const o=h.querySelector("#o");
     if(n===2){ const d=det2(A); let s=m("|A| = ("+fx(A[0][0])+")("+fx(A[1][1])+") − ("+fx(A[1][0])+")("+fx(A[0][1])+") = "+fx(d)); s+=d===0?"<br>المصفوفة <b>منفردة</b> وليس لها نظير ضربي.":"<br>المصفوفة ليست منفردة، ونظيرها الضربي: "+m("A⁻¹ = ")+f("1",fx(d))+show([[A[1][1],-A[0][1]],[-A[1][0],A[0][0]]])+" = "+show([[A[1][1]/d,-A[0][1]/d],[-A[1][0]/d,A[0][0]/d]]); o.innerHTML=s; }
     else { const p1=A[0][0]*A[1][1]*A[2][2]+A[0][1]*A[1][2]*A[2][0]+A[0][2]*A[1][0]*A[2][1], p2=A[0][2]*A[1][1]*A[2][0]+A[0][0]*A[1][2]*A[2][1]+A[0][1]*A[1][0]*A[2][2]; o.innerHTML="قاعدة الأقطار:<br>المجموع الأول (القطر الرئيسي والموازية) = "+m(fx(p1))+"<br>المجموع الثاني (القطر الثانوي والموازية) = "+m(fx(p2))+"<br><b>"+m("|A| = "+fx(p1)+" − ("+fx(p2)+") = "+fx(det3(A)))+"</b>"+(det3(A)===0?"<br>المصفوفة منفردة.":""); } }; build(); },
 cramer(h){ h.innerHTML='<div class="lab-grid"><div class="lab-panel"><p>'+m("a₁x + b₁y = c₁ , a₂x + b₂y = c₂")+'</p>'+matIn("mS",2,3,[[3,2,8],[5,-1,9]])+'<p class="muted">الأعمدة: معامل x · معامل y · الثابت</p><button class="btn gold" id="go" type="button">حل النظام</button><div class="out" id="o"></div></div><canvas class="lab-canvas" id="cv"></canvas></div>';
   const go=()=>{ const S=readM(h.querySelector("#mS"),2,3); const [a1,b1,c1]=S[0],[a2,b2,c2]=S[1]; const d=a1*b2-a2*b1,dx=c1*b2-c2*b1,dy=a1*c2-a2*c1; const o=h.querySelector("#o");
     let s="<b>قاعدة كرامر:</b><br>"+m("Δ = ")+D([[a1,b1],[a2,b2]].map(r=>r.map(fx)))+m(" = "+fx(d))+"<br>"+m("Δₓ = ")+D([[c1,b1],[c2,b2]].map(r=>r.map(fx)))+m(" = "+fx(dx))+"<br>"+m("Δᵧ = ")+D([[a1,c1],[a2,c2]].map(r=>r.map(fx)))+m(" = "+fx(dy))+"<br>";
     if(d!==0){ const x=dx/d,y=dy/d; s+="<b>"+m("x = Δₓ/Δ = "+fx(x)+" , y = Δᵧ/Δ = "+fx(y))+"<br>"+m("S.S = {("+fx(x)+" , "+fx(y)+")}")+"</b><br><br><b>بالنظير الضربي:</b> "+m("X = A⁻¹C = ")+f("1",fx(d))+show([[b2,-b1],[-a2,a1]])+show([[c1],[c2]])+" = "+show([[x],[y]]); }
     else s+=(dx!==0||dy!==0)?"Δ = 0 و (Δₓ ≠ 0 أو Δᵧ ≠ 0): النظام ليس له حل "+m("S.S = ∅"):"Δ = Δₓ = Δᵧ = 0: لا يوجد حل وحيد (المستقيمان منطبقان).";
     o.innerHTML=s; const g=P().setup(h.querySelector("#cv")),pl=P().plane(g,[-6,6],[-5,6]); if(b1) P().curve(g,pl,x=>(c1-a1*x)/b1,[-6,6],"#14213d"); if(b2) P().curve(g,pl,x=>(c2-a2*x)/b2,[-6,6],"#c9973b"); if(d) P().dot(g,pl,dx/d,dy/d,"#c8452f","("+fx(dx/d)+","+fx(dy/d)+")"); };
   h.querySelector("#go").onclick=go; go(); },
 area(h){ h.innerHTML='<div class="lab-grid"><div class="lab-panel"><p>رؤوس المثلث (x , y):</p>'+matIn("mP",3,2,[[1,2],[5,1],[8,6]])+'<br><button class="btn gold" id="go" type="button">احسب المساحة</button><div class="out" id="o"></div></div><canvas class="lab-canvas" id="cv"></canvas></div>';
   const go=()=>{ const Q=readM(h.querySelector("#mP"),3,2); const A=Q.map(r=>[r[0],r[1],1]); const d=det3(A); h.querySelector("#o").innerHTML=m("Δ = ")+D(A.map(r=>r.map(fx)))+m(" = "+fx(d))+"<br><b>"+m("Area = ½ |"+fx(d)+"| = "+fx(Math.abs(d)/2))+" وحدة مربعة</b>"+(d===0?"<br>المحدد = 0 ⟸ النقاط على استقامة واحدة.":"");
     const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]); const g=P().setup(h.querySelector("#cv")),pl=P().plane(g,[Math.min(-1,...xs)-1,Math.max(...xs)+1],[Math.min(-1,...ys)-1,Math.max(...ys)+1]); const c=g.c; c.fillStyle="rgba(201,151,59,.3)"; c.strokeStyle="#14213d"; c.lineWidth=3; c.beginPath(); Q.forEach((p,i)=>i?c.lineTo(pl.sx(p[0]),pl.sy(p[1])):c.moveTo(pl.sx(p[0]),pl.sy(p[1]))); c.closePath(); c.fill(); c.stroke(); Q.forEach((p,i)=>P().dot(g,pl,p[0],p[1],"#c9973b","ABC"[i])); };
   h.querySelector("#go").onclick=go; go(); },
 seq(h){ h.innerHTML='<div class="lab-grid"><div class="lab-panel"><div class="tabs"><button class="on" data-k="a">حسابية</button><button data-k="g">هندسية</button></div><label>الحد الأول T₁ <input type="text" id="t1" value="5"></label><label><span id="lb">الأساس d</span> <input type="text" id="d" value="7"></label><label>n <input type="number" id="n" value="8" min="1" max="30"></label><div class="out" id="o"></div></div><canvas class="lab-canvas" id="cv"></canvas></div>'; let k="a";
   const go=()=>{ const t1=num(h.querySelector("#t1").value),d=num(h.querySelector("#d").value),n=Math.max(1,Math.min(30,+h.querySelector("#n").value)); const T=[]; for(let i=0;i<n;i++) T.push(k==="a"?t1+i*d:t1*Math.pow(d,i)); const Sn=T.reduce((a,b)=>a+b,0);
     h.querySelector("#o").innerHTML=(k==="a"?"الحد العام "+m("Tₙ = "+fx(t1)+" + (n − 1)("+fx(d)+")")+"<br>"+m("Sₙ = (n/2)[2T₁ + (n − 1)d]"):"الحد العام "+m("Tₙ = "+fx(t1)+" · ("+fx(d)+")ⁿ⁻¹")+"<br>"+m("Sₙ = T₁(1 − rⁿ)/(1 − r)"))+"<br>الحدود: "+m("("+T.map(fx).join(" , ")+")")+"<br><b>"+m("T"+n+" = "+fx(T[n-1])+"   S"+n+" = "+fx(Sn))+"</b>";
     const g=P().setup(h.querySelector("#cv")),{W,H}=g; const mx=Math.max(1,...T.map(Math.abs)); const bw=(W-40)/n; T.forEach((v,i)=>{ const hh=Math.abs(v)/mx*(H/2-30); g.c.fillStyle=i===n-1?"#c9973b":"#14213d"; g.c.fillRect(20+i*bw+3,v>=0?H/2-hh:H/2,bw-6,hh); }); g.c.strokeStyle="#8a90a3"; g.c.beginPath(); g.c.moveTo(10,H/2); g.c.lineTo(W-10,H/2); g.c.stroke(); };
   h.querySelector(".tabs").onclick=e=>{ if(!e.target.dataset.k) return; k=e.target.dataset.k; h.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b===e.target)); h.querySelector("#lb").textContent=k==="a"?"الأساس d":"الأساس r"; h.querySelector("#d").value=k==="a"?7:2; h.querySelector("#t1").value=k==="a"?5:3; go(); };
   h.querySelectorAll("input").forEach(x=>x.oninput=go); go(); }
};
window.MATH_LAB={TOOLS,render(host,id){ const T=TOOLS.find(t=>t.id===id)||TOOLS[0];
  host.innerHTML='<div class="tabs">'+TOOLS.map(t=>'<button class="'+(t.id===T.id?"on":"")+'" data-t="'+t.id+'">'+t.ico+' · '+t.t+'</button>').join("")+'</div><h2 class="section-title">'+T.t+' <span class="acc">('+T.l+')</span></h2><div id="tool"></div><p class="muted">مرتبط بالدرس <a href="#lesson/'+T.l+'">'+T.l+'</a>.</p>';
  host.querySelector(".tabs").onclick=e=>{ const b=e.target.closest("[data-t]"); if(b) location.hash="#lab/"+b.dataset.t; };
  UI[T.id](host.querySelector("#tool")); }};
})();
