/* الألعاب: مطابقة، سحب وإفلات، اختبار قصير، ذاكرة، صح وخطأ — درجة فورية وإعادة */
(function(){
const {m}=MF;
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const PAIRS=[
 ["دالة المرجع لدوال القيمة المطلقة",m("y = |x|")],["المميز",m("Δ = b² − 4ac")],["مجموع جذري المعادلة",m("m + n = −b/a")],["حاصل ضرب الجذرين",m("m · n = c/a")],
 ["رأس منحنى y = |x − h| + k",m("(h , k)")],["محدد مصفوفة من الرتبة الثانية",m("ad − bc")],["الحد العام للمتتالية الحسابية",m("T₁ + (n − 1)d")],["الحد العام للمتتالية الهندسية",m("T₁ · rⁿ⁻¹")],
 ["مجموع متتالية حسابية",m("(n/2)(T₁ + Tₙ)")],["مجموع متتالية هندسية",m("T₁(1 − rⁿ)/(1 − r)")],["الوسط الهندسي بين a , c",m("±√(ac)")],["حل AX = B",m("X = A⁻¹B")],
 ["مساحة المثلث بالمحددات",m("½ |Δ|")],["قاعدة كرامر",m("x = Δₓ/Δ")],["مصفوفة الوحدة الثانية",m("I₂")],["شرط ضرب Aₘₓₙ × Bₙₓᵣ",m("رتبة الناتج m × r")]
];
const SORT=[
 {bins:["Δ > 0 جذران مختلفان","Δ = 0 جذران متساويان","Δ < 0 لا جذور حقيقية"],items:[["x² + 5x − 6 = 0",0],["x² + 14x + 49 = 0",1],["5x² + 2x + 1 = 0",2],["x² + 4x + 3 = 0",0],["9x² + 24x + 16 = 0",1],["3x² − 7x + 6 = 0",2],["x² − 6x + 9 = 0",1],["x² − 4x + 7 = 0",2],["x² − 5x + 2 = 0",0]]},
 {bins:["متتالية حسابية","متتالية هندسية","ليست حسابية ولا هندسية"],items:[["(6 , 12 , 18 , 24)",0],["(4 , 12 , 36 , 108)",1],["(1 , 4 , 9 , 16)",2],["(8 , 6 , 4 , …)",0],["(128 , 64 , 32 , …)",1],["(1 , 2 , 4 , 7 , 11)",2],["(35 , 37 , 39 , …)",0],["(3 , 6 , 12 , …)",1]]},
 {bins:["مصفوفة مربعة","مصفوفة صف","مصفوفة عمود"],items:[["رتبة 2 × 2",0],["رتبة 1 × 3",1],["رتبة 3 × 1",2],["رتبة 3 × 3",0],["رتبة 1 × 4",1],["رتبة 2 × 1",2]]}
];
function scoreBar(host,label,tot){ return '<div class="scorebar"><span>'+label+': <b data-sc>0</b> / '+tot+'</span><span data-msg></span><button class="btn gold" data-retry type="button">إعادة المحاولة ↻</button></div>'; }
const G={
 match(h){ const set=shuffle(PAIRS).slice(0,6); let sc=0,sel=null,tries=0; h.innerHTML=scoreBar(h,"المطابقات الصحيحة",6)+'<p class="muted">اختر المفهوم من العمود الأيمن ثم ما يطابقه من العمود الأيسر.</p><div class="match-cols"><div>'+set.map((p,i)=>'<button type="button" data-l="'+i+'">'+p[0]+'</button>').join("")+'</div><div>'+shuffle(set.map((p,i)=>[p[1],i])).map(p=>'<button type="button" data-r="'+p[1]+'">'+p[0]+'</button>').join("")+'</div></div>';
   const S=h.querySelector("[data-sc]"),Mg=h.querySelector("[data-msg]"); h.querySelector("[data-retry]").onclick=()=>G.match(h);
   h.querySelectorAll(".match-cols>div>button").forEach(b=>b.style.marginBottom="8px");
   h.onclick=e=>{ const b=e.target.closest("button"); if(!b||b.classList.contains("done")) return; if(b.dataset.l!=null){ h.querySelectorAll("[data-l]").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); sel=b; }
     else if(b.dataset.r!=null&&sel){ tries++; if(b.dataset.r===sel.dataset.l){ b.classList.add("done"); sel.classList.add("done"); sel.classList.remove("sel"); sel=null; sc++; S.textContent=sc; if(sc===6) Mg.textContent="أحسنت! أنهيت المطابقة في "+tries+" محاولة"; } else { b.classList.add("wrong"); setTimeout(()=>b.classList.remove("wrong"),400); Mg.textContent="حاول مرة أخرى"; } } }; },
 sort(h,k){ k=k||0; const S0=SORT[k]; const items=shuffle(S0.items); let picked=null,placed=0,sc=0;
   h.innerHTML='<div class="tabs">'+SORT.map((s,i)=>'<button class="'+(i===k?"on":"")+'" data-k="'+i+'">'+["المميز","نوع المتتالية","نوع المصفوفة"][i]+'</button>').join("")+'</div>'+scoreBar(h,"الصحيح",items.length)+'<p class="muted">اسحب كل بطاقة وأفلتها في المجموعة المناسبة (أو اضغط البطاقة ثم المجموعة على السبورة الذكية).</p><div class="pool">'+items.map((it,i)=>'<span class="chip-d" draggable="true" data-i="'+i+'">'+m(it[0])+'</span>').join("")+'</div><div class="bins">'+S0.bins.map((b,i)=>'<div class="bin" data-b="'+i+'"><h4>'+b+'</h4></div>').join("")+'</div>';
   const S=h.querySelector("[data-sc]"),Mg=h.querySelector("[data-msg]"); h.querySelector("[data-retry]").onclick=()=>G.sort(h,k); h.querySelector(".tabs").onclick=e=>{ if(e.target.dataset.k) G.sort(h,+e.target.dataset.k); };
   const drop=(chip,bin)=>{ if(!chip||chip.dataset.used) return; chip.dataset.used=1; chip.draggable=false; chip.classList.remove("picked"); const ok=items[+chip.dataset.i][1]===+bin.dataset.b; chip.classList.add(ok?"ok":"bad"); if(!ok) chip.title="الصحيح: "+S0.bins[items[+chip.dataset.i][1]]; bin.appendChild(chip); placed++; if(ok) sc++; S.textContent=sc; if(placed===items.length) Mg.textContent=sc===items.length?"ممتاز! كل الإجابات صحيحة":"البطاقات الحمراء في غير مكانها — أعد المحاولة"; };
   h.querySelectorAll(".chip-d").forEach(c=>{ c.ondragstart=e=>{ e.dataTransfer.setData("text/plain",c.dataset.i); }; c.onclick=()=>{ if(c.dataset.used) return; h.querySelectorAll(".chip-d").forEach(x=>x.classList.remove("picked")); c.classList.add("picked"); picked=c; }; });
   h.querySelectorAll(".bin").forEach(b=>{ b.ondragover=e=>{ e.preventDefault(); b.classList.add("over"); }; b.ondragleave=()=>b.classList.remove("over"); b.ondrop=e=>{ e.preventDefault(); b.classList.remove("over"); drop(h.querySelector('.chip-d[data-i="'+e.dataTransfer.getData("text/plain")+'"]'),b); }; b.onclick=e=>{ if(picked&&!e.target.closest(".chip-d")){ drop(picked,b); picked=null; } }; }); },
 quiz(h){ const all=MATH.buildBank().filter(q=>q.type==="mcq"); MQ.render(shuffle(all).slice(0,10),h); },
 tf(h){ const all=MATH.buildBank().filter(q=>q.type==="tf"); MQ.render(shuffle(all).slice(0,10),h); },
 memory(h){ const set=shuffle(PAIRS).slice(0,6); const cards=shuffle(set.flatMap((p,i)=>[[p[0],i],[p[1],i]])); let open=[],found=0,moves=0,lock=false;
   h.innerHTML=scoreBar(h,"الأزواج",6)+'<p class="muted">اقلب بطاقتين: مفهوم وصيغته الرياضية.</p><div class="mem-grid">'+cards.map((c,i)=>'<button type="button" class="mem-card" data-i="'+i+'">'+c[0]+'</button>').join("")+'</div>';
   const S=h.querySelector("[data-sc]"),Mg=h.querySelector("[data-msg]"); h.querySelector("[data-retry]").onclick=()=>G.memory(h);
   h.querySelectorAll(".mem-card").forEach(b=>b.onclick=()=>{ if(lock||b.classList.contains("open")||b.classList.contains("done")) return; b.classList.add("open"); open.push(b); if(open.length===2){ moves++; const [a,c]=open; if(cards[+a.dataset.i][1]===cards[+c.dataset.i][1]&&a!==c){ a.classList.add("done"); c.classList.add("done"); open=[]; found++; S.textContent=found; if(found===6) Mg.textContent="أحسنت! أنهيت اللعبة في "+moves+" محاولة"; } else { lock=true; setTimeout(()=>{ a.classList.remove("open"); c.classList.remove("open"); open=[]; lock=false; },900); } } }); }
};
window.MATH_GAMES={list:[["match","مطابقة","طابق كل مفهوم بصيغته"],["sort","سحب وإفلات","صنّف البطاقات في مجموعاتها"],["quiz","اختبار قصير","10 أسئلة اختيار من متعدد"],["memory","ذاكرة","اقلب البطاقات واعثر على الأزواج"],["tf","صح وخطأ","10 عبارات من الكتاب والاختبارات"]],render(host,id){ (G[id]||G.match)(host); }};
})();
