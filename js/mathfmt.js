/* ترميز رياضي HTML/CSS خالص + رسوم SVG بيانية وخطوط أعداد — يعمل دون اتصال */
(function(){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function graphNegAbs(){
    const W=320,H=220,ox=160,oy=66,sc=32;
    const gx=x=>ox+x*sc, gy=y=>oy-y*sc;
    let s='<svg class="math-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="التمثيل البياني للدالة y = −|x|">';
    // grid
    for(let x=-4;x<=4;x++) s+='<line x1="'+gx(x)+'" y1="14" x2="'+gx(x)+'" y2="'+(H-14)+'" stroke="#ece6d8" stroke-width="1"/>';
    for(let y=-4;y<=1;y++) s+='<line x1="20" y1="'+gy(y)+'" x2="'+(W-20)+'" y2="'+gy(y)+'" stroke="#ece6d8" stroke-width="1"/>';
    // axes
    s+='<line x1="18" y1="'+oy+'" x2="'+(W-18)+'" y2="'+oy+'" stroke="#4a5568" stroke-width="1.8"/>';
    s+='<line x1="'+ox+'" y1="12" x2="'+ox+'" y2="'+(H-12)+'" stroke="#4a5568" stroke-width="1.8"/>';
    // arrows
    s+='<polygon points="'+(W-14)+','+oy+' '+(W-22)+','+(oy-4)+' '+(W-22)+','+(oy+4)+'" fill="#4a5568"/>';
    s+='<polygon points="'+ox+',8 '+(ox-4)+',16 '+(ox+4)+',16" fill="#4a5568"/>';
    // axis labels
    s+='<text x="'+(W-16)+'" y="'+(oy-8)+'" font-size="13" font-style="italic" font-family="Cambria Math,serif" fill="#14213d" text-anchor="end">x</text>';
    s+='<text x="'+(ox+10)+'" y="20" font-size="13" font-style="italic" font-family="Cambria Math,serif" fill="#14213d">y</text>';
    // ticks & numbers
    for(let x=-3;x<=3;x++) if(x!==0) s+='<text x="'+gx(x)+'" y="'+(oy-6)+'" font-size="11" font-family="Cambria Math,serif" fill="#5b6478" text-anchor="middle">'+(x<0?'−'+Math.abs(x):x)+'</text>';
    for(let y=-3;y<=1;y++) if(y!==0) s+='<text x="'+(ox-8)+'" y="'+(gy(y)+4)+'" font-size="11" font-family="Cambria Math,serif" fill="#5b6478" text-anchor="end">'+(y<0?'−'+Math.abs(y):y)+'</text>';
    // curve y = -|x|
    s+='<polyline points="'+gx(-3.6)+','+gy(-3.6)+' '+gx(0)+','+gy(0)+' '+gx(3.6)+','+gy(-3.6)+'" fill="none" stroke="#c9973b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>';
    // points
    [[-2,-2],[-1,-1],[1,-1],[2,-2]].forEach(([x,y])=>{
      s+='<circle cx="'+gx(x)+'" cy="'+gy(y)+'" r="4.2" fill="#14213d"/>';
    });
    // vertex (0,0)
    s+='<circle cx="'+gx(0)+'" cy="'+gy(0)+'" r="5.5" fill="#c8452f" stroke="#fff" stroke-width="1.5"/>';
    s+='<text x="'+(gx(0)+10)+'" y="'+(gy(0)-22)+'" font-size="12" font-weight="700" font-family="Cambria Math,serif" fill="#c8452f">(0 , 0)</text>';
    s+='<text x="'+ox+'" y="'+(H-18)+'" font-size="13.5" font-weight="700" font-family="Cambria Math,serif" fill="#14213d" text-anchor="middle">y = −|x|</text>';
    s+='</svg>';
    return s;
  }
  function numLine(o){
    // o: { pts:[{x:0..1, label:"-2", closed:true/false/null}], shade:[{from:0..1, to:0..1}], signs:[{x:0..1, text:"+ + +"}], aria:"..." }
    const W=360,H=74,x0=32,x1=328,y=40;
    const px=t=>Math.round(x0+t*(x1-x0));
    let s='<svg class="math-svg math-nl" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.aria||'تمثيل على خط الأعداد')+'">';
    // base line
    s+='<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="#14213d" stroke-width="2.2"/>';
    s+='<polygon points="'+(x0-7)+','+y+' '+(x0+2)+','+(y-4.5)+' '+(x0+2)+','+(y+4.5)+'" fill="#14213d"/>';
    s+='<polygon points="'+(x1+7)+','+y+' '+(x1-2)+','+(y-4.5)+' '+(x1-2)+','+(y+4.5)+'" fill="#14213d"/>';
    s+='<text x="'+(x0-10)+'" y="'+(y+4)+'" font-size="11" font-family="Cambria Math,serif" fill="#5b6478" text-anchor="end">−∞</text>';
    s+='<text x="'+(x1+10)+'" y="'+(y+4)+'" font-size="11" font-family="Cambria Math,serif" fill="#5b6478" text-anchor="start">∞</text>';
    // shaded intervals
    (o.shade||[]).forEach(sh=>{
      const a=px(sh.from), b=px(sh.to);
      s+='<line x1="'+a+'" y1="'+y+'" x2="'+b+'" y2="'+y+'" stroke="#c8452f" stroke-width="5.5" stroke-linecap="round"/>';
      if(sh.from===0) s+='<polygon points="'+(x0-8)+','+y+' '+(x0+3)+','+(y-5.5)+' '+(x0+3)+','+(y+5.5)+'" fill="#c8452f"/>';
      if(sh.to===1) s+='<polygon points="'+(x1+8)+','+y+' '+(x1-3)+','+(y-5.5)+' '+(x1-3)+','+(y+5.5)+'" fill="#c8452f"/>';
    });
    // signs (+ + + / - - - / 0)
    (o.signs||[]).forEach(sg=>{
      const col=sg.text.includes('+')?'#2f8f5b':sg.text.includes('−')?'#c8452f':'#14213d';
      s+='<text x="'+px(sg.x)+'" y="'+(y+20)+'" font-size="12" font-weight="700" font-family="Cambria Math,serif" fill="'+col+'" text-anchor="middle">'+esc(sg.text)+'</text>';
    });
    // points & labels
    (o.pts||[]).forEach(pt=>{
      const cx=px(pt.x);
      s+='<text x="'+cx+'" y="'+(y-13)+'" font-size="12.5" font-weight="700" font-family="Cambria Math,serif" fill="#14213d" text-anchor="middle">'+esc(pt.label)+'</text>';
      if(pt.closed===true) s+='<circle cx="'+cx+'" cy="'+y+'" r="5.5" fill="#c8452f" stroke="#fff" stroke-width="1.5"/>';
      else if(pt.closed===false) s+='<circle cx="'+cx+'" cy="'+y+'" r="5.5" fill="#fff" stroke="#c8452f" stroke-width="2.5"/>';
      else s+='<line x1="'+cx+'" y1="'+(y-6)+'" x2="'+cx+'" y2="'+(y+6)+'" stroke="#14213d" stroke-width="2.2"/>';
    });
    s+='</svg>';
    return s;
  }
  window.MF={
    m:s=>'<span class="m">'+s+'</span>',
    f:(a,b)=>'<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>',
    M:(rows,det)=>'<span class="mx'+(det?' det':'')+'" style="grid-template-columns:repeat('+rows[0].length+',auto)">'+rows.map(r=>r.map(c=>'<span>'+esc(c)+'</span>').join('')).join('')+'</span>',
    D:rows=>MF.M(rows,true),
    sq:s=>'√<span class="sqrt">'+s+'</span>',
    sys:(a,b)=>'<span class="m sys"><span><span>'+a+'</span><span>'+b+'</span></span></span>',
    graphNegAbs,
    numLine
  };
})();
