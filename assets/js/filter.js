// Lab Guides filter — vanilla, <1KB gz. No Alpine.
(function(){
  var q=document.getElementById("lab-q");
  var topicSel=document.getElementById("lab-topic");
  var diffSel=document.getElementById("lab-diff");
  var toolSel=document.getElementById("lab-tool");
  var rows=document.querySelectorAll("tr[data-topics]");
  var empty=document.getElementById("lab-empty");
  if(!q || !rows.length) return;
  function apply(){
    var needle=(q.value||"").toLowerCase();
    var t=topicSel?topicSel.value:"";
    var d=diffSel?diffSel.value:"";
    var tl=toolSel?toolSel.value:"";
    var vis=0;
    rows.forEach(function(r){
      var title=(r.getAttribute("data-title")||"").toLowerCase();
      var topics=r.getAttribute("data-topics")||"";
      var diff=r.getAttribute("data-diff")||"";
      var tools=r.getAttribute("data-tools")||"";
      var ok=true;
      if(needle && title.indexOf(needle)===-1) ok=false;
      if(t && topics.indexOf(t)===-1) ok=false;
      if(d && diff!==d) ok=false;
      if(tl && tools.indexOf(tl)===-1) ok=false;
      r.style.display=ok?"":"none";
      if(ok) vis++;
    });
    if(empty) empty.style.display=vis?"none":"";
  }
  [q,topicSel,diffSel,toolSel].forEach(function(el){ if(el) el.addEventListener("input",apply); if(el) el.addEventListener("change",apply); });
})();
