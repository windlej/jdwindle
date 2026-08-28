// Spokane clock — vanilla, no deps. Like jvscholz but America/Los_Angeles.
(function(){
  var tz = "America/Los_Angeles";
  var fmt;
  try{ fmt = new Intl.DateTimeFormat([], { timeZone: tz, hour:"numeric", minute:"numeric", second:"numeric", timeZoneName:"short" }); }catch(e){ return; }
  function tick(){
    var parts = fmt.formatToParts(new Date());
    var t = parts.filter(function(p){return p.type!=="timeZoneName"}).map(function(p){return p.value}).join("");
    var z = (parts.find(function(p){return p.type==="timeZoneName"})||{}).value||"";
    var elT=document.getElementById("time"), elZ=document.getElementById("tz");
    if(elT) elT.textContent=t;
    if(elZ) elZ.textContent=z;
  }
  tick(); setInterval(tick,1000);
})();
