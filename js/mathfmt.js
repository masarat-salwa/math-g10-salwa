/* ترميز رياضي HTML/CSS خالص — يعمل دون اتصال */
(function(){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.MF={
    m:s=>'<span class="m">'+s+'</span>',
    f:(a,b)=>'<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>',
    M:(rows,det)=>'<span class="mx'+(det?' det':'')+'" style="grid-template-columns:repeat('+rows[0].length+',auto)">'+rows.map(r=>r.map(c=>'<span>'+esc(c)+'</span>').join('')).join('')+'</span>',
    D:rows=>MF.M(rows,true),
    sq:s=>'√<span class="sqrt">'+s+'</span>',
    sys:(a,b)=>'<span class="m sys"><span><span>'+a+'</span><span>'+b+'</span></span></span>'
  };
})();
