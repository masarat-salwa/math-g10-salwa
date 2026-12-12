/* صفحات الدروس السردية + محرك الحركة بالتمرير + مكوّن الأسئلة المشترك */
(function(){
"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,k)=>a+(b-a)*k, ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const NAVY="#14213d",GOLD="#c9973b",INK="#141a2b",GRID="#ece6d8";
/* ---------- مكوّن الأسئلة (درجة فورية + إعادة) ---------- */
const MQ={
  render(list,host,opt){ opt=opt||{};
    let score=0,answered=0; const total=list.filter(q=>q.type!=="rev").length;
    host.innerHTML=(total&&!opt.noBar?'<div class="scorebar"><span>الدرجة: <b data-sc>0</b> / '+total+'</span><span data-msg>أجب عن الأسئلة لتظهر نتيجتك فورًا</span><button class="btn gold" data-retry type="button">إعادة المحاولة ↻</button></div>':'')+
     list.map((q,i)=>'<div class="qbox" data-i="'+i+'"><div class="q">'+(i+1)+'. '+q.q+'</div>'+
      (q.type==="mcq"?'<div class="choices">'+q.opts.map((o,j)=>'<button type="button" data-j="'+j+'">'+"ⓐⓑⓒⓓ"[j]+' '+o+'</button>').join("")+'</div>':
       q.type==="tf"?'<div class="tf-row"><button type="button" data-v="1">✓ صحيحة</button><button type="button" data-v="0">✗ خاطئة</button></div>'+(q.why?'<div class="sol">'+q.why+'</div>':''):
       '<button class="revbtn" type="button" data-rev>أظهر الحل</button><div class="sol">'+q.a+'</div>')+
      (q.src?'<div class="src">المصدر: '+q.src+'</div>':'')+'</div>').join("");
    const sc=host.querySelector("[data-sc]"), msg=host.querySelector("[data-msg]");
    function upd(){ if(!sc) return; sc.textContent=score; if(answered===total){ const p=Math.round(score/total*100); msg.textContent=p>=90?"ممتاز! "+p+"%":p>=70?"أحسنت! "+p+"%":p>=50?"جيد — راجع الأخطاء "+p+"%":"حاول مرة أخرى "+p+"%"; } else msg.textContent="أجبت عن "+answered+" من "+total; }
    host.querySelectorAll(".qbox").forEach(b=>{
      const q=list[+b.dataset.i]; let done=false;
      if(q.type==="mcq") b.querySelectorAll(".choices button").forEach(x=>x.onclick=()=>{ if(done) return; done=true; answered++; const j=+x.dataset.j; if(j===q.ok){score++;x.classList.add("ok");} else {x.classList.add("bad"); b.querySelector('[data-j="'+q.ok+'"]').classList.add("ok");} upd(); if(opt.onAnswer) opt.onAnswer(); });
      else if(q.type==="tf") b.querySelectorAll(".tf-row button").forEach(x=>x.onclick=()=>{ if(done) return; done=true; answered++; const v=x.dataset.v==="1"; if(v===q.ok){score++;x.classList.add("ok");} else {x.classList.add("bad"); b.querySelector('[data-v="'+(q.ok?1:0)+'"]').classList.add("ok");} const s=b.querySelector(".sol"); if(s) s.classList.add("show"); upd(); });
      else b.querySelector("[data-rev]").onclick=function(){ const s=b.querySelector(".sol"); const o=s.classList.toggle("show"); this.textContent=o?"إخفاء الحل":"أظهر الحل"; };
    });
    const r=host.querySelector("[data-retry]"); if(r) r.onclick=()=>MQ.render(list,host,opt);
  }
};
window.MQ=MQ;
/* ---------- رسم بياني على canvas (بيانات رياضية وليست رسومًا كرتونية) ---------- */
function setup(cv){ const r=cv.getBoundingClientRect(); const d=Math.min(2,window.devicePixelRatio||1); const W=Math.max(300,r.width|0),H=Math.round(W*0.75); if(cv.width!==W*d){cv.width=W*d;cv.height=H*d;} const c=cv.getContext("2d"); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H); c.fillStyle="#fff"; c.fillRect(0,0,W,H); return {c,W,H}; }
function plane(g,xr,yr){ const {c,W,H}=g; const pad=28; const sx=x=>pad+(x-xr[0])/(xr[1]-xr[0])*(W-2*pad), sy=y=>H-pad-(y-yr[0])/(yr[1]-yr[0])*(H-2*pad);
  c.strokeStyle=GRID;c.lineWidth=1; for(let x=Math.ceil(xr[0]);x<=xr[1];x++){c.beginPath();c.moveTo(sx(x),sy(yr[0]));c.lineTo(sx(x),sy(yr[1]));c.stroke();} for(let y=Math.ceil(yr[0]);y<=yr[1];y++){c.beginPath();c.moveTo(sx(xr[0]),sy(y));c.lineTo(sx(xr[1]),sy(y));c.stroke();}
  c.strokeStyle="#8a90a3";c.lineWidth=1.6;c.beginPath();c.moveTo(sx(xr[0]),sy(0));c.lineTo(sx(xr[1]),sy(0));c.moveTo(sx(0),sy(yr[0]));c.lineTo(sx(0),sy(yr[1]));c.stroke();
  c.fillStyle="#6b7185";c.font="12px Cambria Math,serif";c.textAlign="center"; for(let x=Math.ceil(xr[0]);x<=xr[1];x++) if(x) c.fillText(x,sx(x),sy(0)+14); c.textAlign="right"; for(let y=Math.ceil(yr[0]);y<=yr[1];y++) if(y) c.fillText(y,sx(0)-4,sy(y)+4);
  c.font="italic 14px Cambria Math,serif";c.fillText("x",sx(xr[1])-2,sy(0)-6);c.fillText("y",sx(0)-6,sy(yr[1])+12);
  return {sx,sy}; }
function curve(g,P,fn,xr,col,w){ const {c}=g; c.strokeStyle=col;c.lineWidth=w||3.2;c.beginPath(); let st=true; for(let i=0;i<=400;i++){const x=lerp(xr[0],xr[1],i/400),y=fn(x); if(!isFinite(y)){st=true;continue;} st?c.moveTo(P.sx(x),P.sy(y)):c.lineTo(P.sx(x),P.sy(y)); st=false;} c.stroke(); }
function dot(g,P,x,y,col,lab){ const c=g.c; c.fillStyle=col;c.beginPath();c.arc(P.sx(x),P.sy(y),6,0,7);c.fill(); if(lab){c.fillStyle=INK;c.font="bold 14px Cambria Math,serif";c.textAlign="left";c.fillText(lab,P.sx(x)+8,P.sy(y)-8);} }
function txt(g,s,x,y,o){ o=o||{}; const c=g.c; c.fillStyle=o.col||INK; c.font=(o.b?"bold ":"")+(o.s||16)+"px "+(o.f||"Cambria Math,serif"); c.textAlign=o.a||"center"; c.textBaseline="middle"; c.fillText(s,x,y); c.textBaseline="alphabetic"; }
function grid(g,x0,y0,cw,ch,rows,hl,brackets){ rows.forEach((r,i)=>r.forEach((v,j)=>{ const h=hl&&hl(i,j); if(h){g.c.fillStyle=h;g.c.fillRect(x0+j*cw+3,y0+i*ch+3,cw-6,ch-6);} txt(g,String(v),x0+j*cw+cw/2,y0+i*ch+ch/2,{s:Math.min(22,ch*.45),b:true}); }));
  if(brackets!==false){ const c=g.c,w=cw*rows[0].length,h=ch*rows.length; c.strokeStyle=NAVY;c.lineWidth=2.4;c.beginPath();c.moveTo(x0+8,y0);c.lineTo(x0,y0);c.lineTo(x0,y0+h);c.lineTo(x0+8,y0+h);c.moveTo(x0+w-8,y0);c.lineTo(x0+w,y0);c.lineTo(x0+w,y0+h);c.lineTo(x0+w-8,y0+h);c.stroke(); } }
const STAGES={
 abs(cv,t){ const g=setup(cv),P=plane(g,[-5,6],[-2,6]); const h=clamp(t/0.45,0,1)*2,k=clamp((t-0.45)/0.4,0,1)*1; curve(g,P,x=>Math.abs(x),[-5,6],"rgba(20,33,61,.25)",2); curve(g,P,x=>Math.abs(x-h)+k,[-5,6],GOLD); dot(g,P,h,k,NAVY,"("+h.toFixed(1)+" , "+k.toFixed(1)+")"); return "y = |x − "+h.toFixed(1)+"| + "+k.toFixed(1); },
 abseq(cv,t){ const g=setup(cv),{W,H}=g; const a=lerp(0.5,4,ease(t)); const y=H/2, sx=x=>W/2+x*(W-60)/12; g.c.strokeStyle=NAVY;g.c.lineWidth=2;g.c.beginPath();g.c.moveTo(20,y);g.c.lineTo(W-20,y);g.c.stroke(); for(let i=-6;i<=6;i++){g.c.beginPath();g.c.moveTo(sx(i),y-6);g.c.lineTo(sx(i),y+6);g.c.stroke();txt(g,i,sx(i),y+22,{s:13});}
   g.c.fillStyle="rgba(201,151,59,.25)";g.c.fillRect(sx(-a),y-22,sx(a)-sx(-a),14); [-a,a].forEach((p,i)=>{g.c.fillStyle=i?GOLD:NAVY;g.c.beginPath();g.c.arc(sx(p),y,9,0,7);g.c.fill();txt(g,i?"B":"A",sx(p),y-40,{b:true,s:20});}); txt(g,"|A| = |B| = "+a.toFixed(1),W/2,y+70,{s:20,col:NAVY}); return "A = −B"; },
 quad(cv,t){ const g=setup(cv),P=plane(g,[-3,5],[-4,6]); const c=lerp(-3,2.5,t); curve(g,P,x=>x*x-2*x+c,[-3,5],GOLD); const D=4-4*c; if(D>=0){const r=Math.sqrt(D)/2;dot(g,P,1-r,0,NAVY);if(D>0.01)dot(g,P,1+r,0,NAVY);} return "x² − 2x + "+c.toFixed(2)+" = 0   Δ = "+D.toFixed(2)+(D>0.01?"  > 0":D>-0.01?"  = 0":"  < 0"); },
 roots(cv,t){ const g=setup(cv),P=plane(g,[-1,6],[-2,6]); const k=ease(clamp(t*1.3,0,1)); curve(g,P,x=>x*x-5*x+6,[-1,lerp(-1,6,k)],GOLD); if(t>.3){dot(g,P,2,0,NAVY,"m = 2");dot(g,P,3,0,NAVY,"n = 3");} return t<.5?"m + n = 5 = −b/a":"m · n = 6 = c/a"; },
 ineq(cv,t){ const g=setup(cv),P=plane(g,[-4,6],[-10,8]); const k=ease(clamp(t*1.4,0,1)); if(t>.45){ g.c.fillStyle="rgba(201,151,59,.22)"; g.c.beginPath(); for(let i=0;i<=100;i++){const x=lerp(-2,4,i/100);g.c.lineTo(P.sx(x),P.sy(x*x-2*x-8));} g.c.lineTo(P.sx(4),P.sy(0)); g.c.lineTo(P.sx(-2),P.sy(0)); g.c.fill(); g.c.strokeStyle=NAVY; g.c.lineWidth=7; g.c.beginPath(); g.c.moveTo(P.sx(-2),P.sy(0)); g.c.lineTo(P.sx(4),P.sy(0)); g.c.stroke(); }
   curve(g,P,x=>x*x-2*x-8,[-4,lerp(-4,6,k)],GOLD); if(t>.2){dot(g,P,-2,0,NAVY,"−2");dot(g,P,4,0,NAVY,"4");} return t>.7?"S.S = [−2 , 4]":"x² − 2x − 8 ≤ 0"; },
 aij(cv,t){ const g=setup(cv),{W,H}=g; const A=[[2,-1,4],[6,0,11],[-9,5,3]]; const seq=[[0,1],[1,2],[2,1]]; const s=seq[Math.min(2,Math.floor(t*3))]; const cw=W/6,ch=H/5; grid(g,W/2-cw*1.5,H/2-ch*1.5,cw,ch,A,(i,j)=>i===s[0]&&j===s[1]?"rgba(201,151,59,.55)":(i===s[0]||j===s[1])?"rgba(20,33,61,.07)":null); txt(g,"A =",W/2-cw*1.5-40,H/2,{s:24,b:true}); return "a"+(s[0]+1)+(s[1]+1)+" = "+A[s[0]][s[1]]; },
 madd(cv,t){ const g=setup(cv),{W,H}=g; const A=[[1,0,2],[-1,3,5]],B=[[7,1,4],[0,2,6]]; const n=Math.floor(t*7); const C=A.map((r,i)=>r.map((v,j)=>i*3+j<n?v+B[i][j]:"?")); const cw=W/13,ch=H/7; const y=H/2-ch; grid(g,10,y,cw,ch,A,(i,j)=>i*3+j===n-1?"rgba(201,151,59,.45)":null); txt(g,"+",10+cw*3+cw*.5,H/2,{s:28,b:true}); grid(g,10+cw*4,y,cw,ch,B,(i,j)=>i*3+j===n-1?"rgba(201,151,59,.45)":null); txt(g,"=",10+cw*7+cw*.5,H/2,{s:28,b:true}); grid(g,10+cw*8,y,cw,ch,C,(i,j)=>i*3+j===n-1?"rgba(47,143,91,.3)":null); return "cᵢⱼ = aᵢⱼ + bᵢⱼ"; },
 mmul(cv,t){ const g=setup(cv),{W,H}=g; const A=[[6,-3],[-10,-2]],B=[[-5,-4],[3,3]],R=[[-39,-33],[44,34]]; const n=Math.min(3,Math.floor(t*4.2)); const i=n>>1,j=n&1; const C=R.map((r,a)=>r.map((v,b)=>a*2+b<=n?v:"?")); const cw=W/10,ch=H/6,y=H/2-ch; grid(g,20,y,cw,ch,A,(a)=>a===i?"rgba(201,151,59,.45)":null); txt(g,"×",20+cw*2.5,H/2,{s:26,b:true}); grid(g,20+cw*3,y,cw,ch,B,(a,b)=>b===j?"rgba(201,151,59,.45)":null); txt(g,"=",20+cw*5.5,H/2,{s:26,b:true}); grid(g,20+cw*6,y,cw*1.4,ch,C,(a,b)=>a===i&&b===j?"rgba(47,143,91,.3)":null);
   return "c"+(i+1)+(j+1)+" = ("+A[i][0]+")("+B[0][j]+") + ("+A[i][1]+")("+B[1][j]+") = "+R[i][j]; },
 det(cv,t){ const g=setup(cv),{W,H}=g; const A=[[4,-8,3],[-3,2,6],[-4,5,9]]; const X=A.map(r=>r.concat(r.slice(0,2))); const cw=W/6.5,ch=H/5,x0=W/2-cw*2.5,y0=H/2-ch*1.5; grid(g,x0,y0,cw,ch,X,(i,j)=>j>2?"rgba(20,33,61,.06)":null,false); const c=g.c; const ph=Math.min(2,Math.floor(t*3)); c.lineWidth=4;
   if(ph>=1) for(let k=0;k<3;k++){ c.strokeStyle="rgba(201,151,59,.75)"; c.beginPath(); c.moveTo(x0+cw*(k+.5),y0+ch*.5); c.lineTo(x0+cw*(k+2.5),y0+ch*2.5); c.stroke(); }
   if(ph>=2) for(let k=0;k<3;k++){ c.strokeStyle="rgba(20,33,61,.6)"; c.beginPath(); c.moveTo(x0+cw*(k+2.5),y0+ch*.5); c.lineTo(x0+cw*(k+.5),y0+ch*2.5); c.stroke(); }
   return ph===0?"أعد كتابة العمودين الأول والثاني":ph===1?"المجموع الأول = \u2066 72 + 192 − 45 = 219 \u2069":"\u2066 219 − 312 = −93 \u2069"; },
 area(cv,t){ const g=setup(cv),P=plane(g,[-1,10],[-1,8]); const pts=[[1,2],[5,1],[8,6]]; const k=ease(clamp(t*1.5,0,1)); const c=g.c; c.fillStyle="rgba(201,151,59,.25)"; c.strokeStyle=NAVY; c.lineWidth=3; c.beginPath(); pts.forEach((p,i)=>{ if(i===0) c.moveTo(P.sx(p[0]),P.sy(p[1])); else c.lineTo(P.sx(lerp(pts[i-1][0],p[0],i<=k*3?1:0)),P.sy(lerp(pts[i-1][1],p[1],i<=k*3?1:0))); }); if(k>.95){c.closePath();c.fill();} c.stroke(); ["A","B","C"].forEach((L,i)=>dot(g,P,pts[i][0],pts[i][1],GOLD,L+"("+pts[i]+")")); return t>.6?"Area = ½ |23| = 11.5":"Area = ½ |Δ|"; },
 pattern(cv,t){ const g=setup(cv),{W,H}=g; const rows=Math.min(5,1+Math.floor(t*5)); for(let r=0;r<rows;r++){ const n=2+3*r; for(let i=0;i<n;i++){ const x=W*0.12+i*(W*0.76)/13, y=H*0.15+r*H*0.16; const grd=g.c.createRadialGradient(x-3,y-3,1,x,y,10); grd.addColorStop(0,"#fff"); grd.addColorStop(1,r===rows-1?GOLD:"#d9d2c2"); g.c.fillStyle=grd; g.c.beginPath(); g.c.arc(x,y,9,0,7); g.c.fill(); } txt(g,"T"+(r+1)+" = "+n,W*0.94,H*0.15+r*H*0.16,{s:15,b:true,a:"right"}); } return "Tₙ = Tₙ₋₁ + 3 , T₁ = 2"; },
 arith(cv,t){ const g=setup(cv),{W,H}=g; const n=Math.min(13,1+Math.floor(t*13)); const bw=(W-60)/13; for(let i=0;i<n;i++){ const v=10+5*i, h=v/70*(H-70); g.c.fillStyle=i===n-1?GOLD:NAVY; g.c.fillRect(30+i*bw+4,H-30-h,bw-8,h); txt(g,v,30+i*bw+bw/2,H-38-h,{s:12,b:true}); } g.c.strokeStyle=GOLD;g.c.setLineDash([6,5]);g.c.beginPath();g.c.moveTo(30,H-30-(H-70));g.c.lineTo(W-20,H-30-(H-70));g.c.stroke();g.c.setLineDash([]); txt(g,"70 د.ك",W-40,40,{s:14,col:GOLD,b:true}); return "T"+n+" = 10 + "+(n-1)+"(5) = "+(10+5*(n-1)); },
 geo(cv,t){ const g=setup(cv),{W,H}=g; const n=Math.min(5,1+Math.floor(t*5)); const bw=(W-60)/5; for(let i=0;i<n;i++){ const a=10+5*i,b=10*Math.pow(2,i); const sc=(H-70)/160; g.c.fillStyle=NAVY; g.c.fillRect(30+i*bw+6,H-30-a*sc,bw/2-8,a*sc); g.c.fillStyle=GOLD; g.c.fillRect(30+i*bw+bw/2,H-30-b*sc,bw/2-8,b*sc); txt(g,a,30+i*bw+bw/4,H-40-a*sc,{s:12,b:true}); txt(g,b,30+i*bw+bw*.72,H-40-b*sc,{s:12,b:true}); } txt(g,"A (d = 5)",80,30,{col:NAVY,b:true,s:14,f:"CairoV"}); txt(g,"B (r = 2)",80,52,{col:GOLD,b:true,s:14,f:"CairoV"}); return "B: Tₙ = 10 · 2ⁿ⁻¹"; }
};
window.MATH_STAGES=STAGES; window.MATH_PLOT={setup,plane,curve,dot,txt,grid};
/* ---------- قالب الدرس ---------- */
const KIN=["|x|","Δ = b² − 4ac","[ aᵢⱼ ]","Σ","Tₙ","x²","rⁿ⁻¹","∞","√","|A|","(h , k)","d"];
function kin(n){ let s='<div class="kin" aria-hidden="true">'; for(let i=0;i<n;i++){ const sz=28+((i*37)%70); s+='<span data-sp="'+(((i*13)%7)-3)/10+'" style="top:'+((i*29)%90)+'%;left:'+((i*41)%92)+'%;font-size:'+sz+'px">'+KIN[(i*5)%KIN.length]+'</span>'; } return s+'</div>'; }
function block(b){ if(b.t==="table") return '<div class="lp-scroll-x rv"><table class="lp-table"><thead><tr>'+b.head.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  const type=b.t==="think"?"act":b.t; return '<div class="co co-'+type+' rv"><span class="tag">'+b.tag+'</span><div>'+b.h+'</div>'+(b.a?'<button class="lp-rev" type="button" data-sol>أظهر الإجابة</button><div class="sol">'+b.a+'</div>':'')+'</div>'; }
function html(L){ const U=MATH.units[L.unit-1]; const idx=MATH.lessons.indexOf(L), nx=MATH.lessons[idx+1], pv=MATH.lessons[idx-1];
  const half=Math.ceil(L.blocks.length/2);
  return '<div class="ff-progress"><i></i></div>'+
  '<section class="hero"><img class="bg" data-par="0.35" src="'+U.img+'" alt=""><div class="in" data-hero>'+
   '<a class="back" href="#lessons">‹ الدروس</a><div class="kick">'+U.num+' · '+U.title+' — الدرس '+L.id+'</div>'+
   '<h1>'+L.title+'<span class="acc">'+L.en+'</span></h1><p class="sub">'+L.sub+'</p>'+
   '<div class="hero-row"><div class="glass learn"><h3>سوف نتعلم...</h3><ul>'+L.learn.map(x=>'<li>'+x+'</li>').join("")+'</ul></div>'+
   '<div class="chips"><div class="glass chip"><span class="num" data-count="'+L.examples.length+'">0</span><span class="l">أمثلة محلولة (لنحل معًا)</span></div><div class="glass chip"><span class="num" data-count="'+L.pages[0]+'">0</span><span class="l">صفحة البداية في الكتاب</span></div></div></div>'+
   '<button class="cta" type="button" data-go>ابدأ الدرس ↓</button></div></section>'+
  '<section class="band band-cream">'+kin(8)+'<div class="in cols"><div class="rv"><div class="kick">من واقعنا...</div><h2 class="h2">'+(L.short||L.title).split(" ").slice(0,3).join(" ")+' <span class="acc">في حياتنا</span></h2><p class="lead">'+L.real+'</p><div class="kick">لغة الرياضيات</div><div class="vocab">'+L.vocab.map(v=>'<span>'+v+'</span>').join("")+'</div></div>'+
   '<figure class="figart rv"><img data-par="-0.12" src="'+U.img+'" alt="'+U.title+'"></figure></div></section>'+
  '<section class="band band-white">'+kin(6)+'<div class="in"><div class="kick">المفاهيم والقواعد</div><h2 class="h2 rv">نتعلّم <span class="acc">'+(L.short||L.title)+'</span></h2>'+L.blocks.slice(0,half).map(block).join("")+'</div></section>'+
  '<section class="lp-track" style="--len:3.4" data-track="'+L.stage+'"><div class="lp-stage"><div class="st-txt"><div class="kick">مرّر لتشاهد الحركة</div><h3>'+L.stageTitle+'</h3><div class="st-steps">'+L.stageSteps.map(s=>'<p>'+s+'</p>').join("")+'</div><div class="readout"></div><div class="bar"><i></i></div></div><canvas aria-label="'+L.stageTitle+'"></canvas></div></section>'+
  (L.blocks.length>half?'<section class="band band-cream">'+kin(6)+'<div class="in">'+L.blocks.slice(half).map(block).join("")+'</div></section>':'')+
  '<section class="band band-imm"><img class="bg" data-par="0.25" src="'+U.img+'" alt="">'+'<div class="in"><div class="kick">أمثلة ومسائل محلولة — حل أسئلة الكتاب</div><h2 class="h2 rv">لنحل <span class="acc">معًا</span></h2>'+
   L.examples.map(e=>'<div class="ex-card rv"><div class="eh">'+e.n+'<em>كتاب الطالب ص '+e.p+'</em></div><div class="eb"><div>'+e.q+'</div><button class="lp-rev" type="button" data-steps>أظهر الحل خطوة بخطوة</button><div class="steps">'+e.s+'</div></div></div>').join("")+'</div></section>'+
  '<section class="band band-dark">'+kin(7)+'<div class="in cols"><div class="rv-l"><div class="kick">الملخص</div><h2 class="h2">تذكّر <span class="acc">دائمًا</span></h2><ul class="sumlist">'+L.summary.map(s=>'<li>'+s+'</li>').join("")+'</ul></div><figure class="figart rv"><img src="'+U.img+'" alt=""></figure></div></section>'+
  '<section class="band band-cream"><div class="in"><div class="kick">تقويم الدرس</div><h2 class="h2 rv">تأكد من <span class="acc">فهمك</span></h2><p class="lead rv">اختر إجابتك لتظهر الدرجة فورًا، ويمكنك إعادة المحاولة.</p><div class="lp-quiz"></div>'+
   '<p class="endnote">صفحات الدرس في الكتاب: <a href="#book/sb/'+L.pdf+'">ص '+L.pages[0]+' ← ص '+L.pages[1]+'</a> · <a href="#worksheets/'+L.id+'">ورقة عمل الدرس</a> · <a href="#bank/'+L.id+'">بنك أسئلة الدرس</a></p>'+
   '<div class="next-row">'+(pv?'<a class="btn ghost" href="#lesson/'+pv.id+'">→ '+pv.id+' '+(pv.short||pv.title)+'</a>':'')+(nx?'<a class="btn gold" href="#lesson/'+nx.id+'">'+nx.id+' '+(nx.short||nx.title)+' ←</a>':'')+'</div></div></section>'; }
let off=null;
function mount(app,id){ if(off) off(); const L=MATH.lessons.find(x=>x.id===id); if(!L) return false;
  app.innerHTML='<div class="ff lp">'+html(L)+'</div>'; app.scrollTop=0;
  const root=app.querySelector(".lp"),$$=s=>Array.from(root.querySelectorAll(s));
  const qs=[]; (L.qa||[]).forEach(q=>{ if(q.type==="tf") q.items.forEach(it=>qs.push({type:"tf",q:it.s,ok:it.ok,why:it.why,src:q.src})); else qs.push(q); });
  MQ.render(qs,root.querySelector(".lp-quiz"));
  let Hh=app.clientHeight||760; const setH=()=>{Hh=app.clientHeight||760; root.style.setProperty("--H",Hh+"px");}; setH();
  root.querySelector("[data-go]").onclick=()=>{ const n=root.querySelector(".hero").nextElementSibling; app.scrollTo({top:n.offsetTop,behavior:reduce?"auto":"smooth"}); };
  root.addEventListener("click",e=>{ const b=e.target.closest("[data-steps],[data-sol]"); if(!b) return; const s=b.nextElementSibling; const o=s.classList.toggle("show"); b.dataset.l=b.dataset.l||b.textContent; b.textContent=o?"إخفاء الحل":b.dataset.l; });
  const bar=root.querySelector(".ff-progress i"), tracks=$$("[data-track]").map(tr=>({tr,cv:tr.querySelector("canvas"),ro:tr.querySelector(".readout"),bi:tr.querySelector(".bar i"),ps:Array.from(tr.querySelectorAll(".st-steps p")),fn:STAGES[tr.dataset.track],k:-1}));
  const par=$$("[data-par]"), kins=$$(".kin span"), hero=root.querySelector("[data-hero]");
  function frame(force){ const st=app.scrollTop, ar=app.getBoundingClientRect(); const maxS=app.scrollHeight-app.clientHeight; bar.style.width=(maxS>0?st/maxS*100:0).toFixed(2)+"%";
    if(!reduce){ par.forEach(im=>{ const r=im.parentElement.getBoundingClientRect(); if(r.bottom<ar.top||r.top>ar.bottom) return; const p=(r.top-ar.top)/Hh; im.style.transform="translate3d(0,"+(p*-(+im.dataset.par)*120).toFixed(1)+"px,0) scale("+(1.06+Math.abs(p)*0.05).toFixed(3)+")"; });
      kins.forEach(s=>{ const r=s.parentElement.getBoundingClientRect(); if(r.bottom<ar.top||r.top>ar.bottom) return; const p=(r.top-ar.top)/Hh; s.style.transform="translate3d("+(p*(+s.dataset.sp)*160).toFixed(1)+"px,"+(p*(+s.dataset.sp)*-220).toFixed(1)+"px,0) rotate("+(p*(+s.dataset.sp)*30).toFixed(1)+"deg)"; });
      if(hero){ const k=clamp(st/Hh,0,1); hero.style.transform="translate3d(0,"+(k*-90).toFixed(1)+"px,0)"; hero.style.opacity=(1-k*0.9).toFixed(3); } }
    tracks.forEach(o=>{ const r=o.tr.getBoundingClientRect(); if(!force&&(r.bottom<ar.top-50||r.top>ar.bottom+50)) return; const span=Math.max(1,o.tr.offsetHeight-Hh); const p=clamp((ar.top-r.top)/span,0,1); const k=Math.round(p*400); if(k===o.k&&!force) return; o.k=k;
      const s=o.fn?o.fn(o.cv,p):""; o.ro.textContent=s||""; o.bi.style.width=(p*100).toFixed(1)+"%"; const n=o.ps.length; o.ps.forEach((x,i)=>x.classList.toggle("on",p>=i/n-0.02)); }); }
  let tick=false; const onScroll=()=>{ if(tick) return; tick=true; requestAnimationFrame(()=>{ tick=false; if(!document.body.contains(root)){off&&off();return;} frame(false); }); };
  const onResize=()=>{ setH(); tracks.forEach(o=>o.k=-1); frame(true); };
  app.addEventListener("scroll",onScroll,{passive:true}); addEventListener("resize",onResize);
  if("IntersectionObserver" in window){ const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target);} }),{root:app,threshold:0.08}); $$(".rv,.rv-l,.figart").forEach(n=>io.observe(n));
    const io2=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const el=e.target,to=+el.dataset.count,t0=performance.now(); (function f(now){ const k=clamp((now-t0)/1200,0,1); el.textContent=Math.round(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); })(t0); io2.unobserve(el);} }),{root:app,threshold:0.4}); $$("[data-count]").forEach(n=>io2.observe(n)); }
  else $$(".rv,.rv-l,.figart").forEach(n=>n.classList.add("on"));
  off=()=>{ app.removeEventListener("scroll",onScroll); removeEventListener("resize",onResize); off=null; };
  frame(true); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(document.body.contains(root)) frame(true); });
  return true; }
window.MATH_LESSON={mount,leave:()=>{ if(off) off(); }};
})();
