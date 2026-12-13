/* الجوال (2026-12-13): التذييل يتحرك مع محتوى الصفحة بدل ما يثبت أسفل الشاشة ويغطي جزءاً منها */
(function(){
  var app=document.getElementById("app"), foot=document.querySelector("footer.site-footer");
  if(!app||!foot||!window.MutationObserver) return;
  var home=foot.parentNode, mq=window.matchMedia("(max-width:768px)"), busy=false;
  function place(){
    if(busy) return; busy=true;
    if(mq.matches){ if(foot.parentNode!==app || app.lastElementChild!==foot) app.appendChild(foot); }
    else if(foot.parentNode!==home){ home.insertBefore(foot, app.nextSibling); }
    busy=false;
  }
  new MutationObserver(function(){ place(); }).observe(app,{childList:true});
  if(mq.addEventListener) mq.addEventListener("change",place); else if(mq.addListener) mq.addListener(place);
  place();
})();
