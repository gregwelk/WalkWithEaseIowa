/* Walk With Ease Iowa county map.
   Reads data/counties.csv (one row per county; edit tools\county-data.csv, never this file's data).
   Layout of the 99 tiles matches the MoveYourWayIA tracker map. */
(function(){
  var G=[["Lyon","LYO",0,0],["Osceola","OSC",0,1],["Dickinson","DIC",0,2],["Emmet","EMM",0,3],["Kossuth","KOS",0,4,2],["Winnebago","WNB",0,5],["Worth","WOR",0,6],["Mitchell","MIT",0,7],["Howard","HOW",0,8],["Winneshiek","WNS",0,9],["Allamakee","ALL",0,10],
  ["Sioux","SIO",1,0],["O'Brien","OBR",1,1],["Clay","CLA",1,2],["Palo Alto","PAL",1,3],["Hancock","HAN",1,5],["Cerro Gordo","CGO",1,6],["Floyd","FLO",1,7],["Chickasaw","CHI",1,8],["Fayette","FAY",1,9,2],["Clayton","CLY",1,10,2],
  ["Plymouth","PLY",2,0],["Cherokee","CHE",2,1],["Buena Vista","BVI",2,2],["Pocahontas","POC",2,3],["Humboldt","HUM",2,4],["Wright","WRI",2,5],["Franklin","FRA",2,6],["Butler","BUT",2,7],["Bremer","BRE",2,8],
  ["Woodbury","WDB",3,0],["Ida","IDA",3,1],["Sac","SAC",3,2],["Calhoun","CAL",3,3],["Webster","WEB",3,4],["Hamilton","HAM",3,5],["Hardin","HRD",3,6],["Grundy","GRU",3,7],["Black Hawk","BHK",3,8],["Buchanan","BUC",3,9],["Delaware","DEL",3,10],["Dubuque","DBQ",3,11],
  ["Monona","MNA",4,0],["Crawford","CRA",4,1],["Carroll","CRL",4,2],["Greene","GRE",4,3],["Boone","BOO",4,4],["Story","STO",4,5],["Marshall","MSH",4,6],["Tama","TAM",4,7],["Benton","BEN",4,8],["Linn","LIN",4,9],["Jones","JON",4,10],["Jackson","JAC",4,11],
  ["Harrison","HRS",5,0],["Shelby","SHE",5,1],["Audubon","AUD",5,2],["Guthrie","GUT",5,3],["Dallas","DAL",5,4],["Polk","POL",5,5],["Jasper","JAS",5,6],["Poweshiek","POW",5,7],["Iowa","IOW",5,8],["Johnson","JOH",5,9],["Cedar","CED",5,10],["Clinton","CLI",5,11],
  ["Pottawattamie","POT",6,0],["Cass","CAS",6,1],["Adair","ADR",6,2],["Madison","MAD",6,3],["Warren","WAR",6,4],["Marion","MAR",6,5],["Mahaska","MAH",6,6],["Keokuk","KEO",6,7],["Washington","WAS",6,8],["Louisa","LOU",6,9],["Muscatine","MUS",6,10],["Scott","SCO",6,11],
  ["Mills","MIL",7,0],["Montgomery","MGY",7,1],["Adams","ADM",7,2],["Union","UNI",7,3],["Clarke","CLK",7,4],["Lucas","LUC",7,5],["Monroe","MNR",7,6],["Wapello","WAP",7,7],["Jefferson","JEF",7,8],["Henry","HEN",7,9],["Des Moines","DSM",7,10],
  ["Fremont","FRE",8,0],["Page","PAG",8,1],["Taylor","TAY",8,2],["Ringgold","RIN",8,3],["Decatur","DEC",8,4],["Wayne","WAY",8,5],["Appanoose","APP",8,6],["Davis","DAV",8,7],["Van Buren","VBU",8,8],["Lee","LEE",8,9]];

  function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function num(x){var n=parseInt(x,10);return isNaN(n)?0:n}
  function okLink(u){return /^(https:\/\/|mailto:|[a-z0-9-]+\.html)/i.test(u||"")}
  function parseCSV(txt){
    var rows=[],row=[],f="",q=false;
    for(var i=0;i<txt.length;i++){var c=txt[i];
      if(q){ if(c==='"'){ if(txt[i+1]==='"'){f+='"';i++} else q=false } else f+=c }
      else if(c==='"') q=true;
      else if(c===","){row.push(f);f=""}
      else if(c==="\n"||c==="\r"){ if(c==="\r"&&txt[i+1]==="\n") i++; row.push(f); rows.push(row); row=[]; f="" }
      else f+=c }
    if(f!==""||row.length){row.push(f);rows.push(row)}
    return rows }

  /* status of a county in each view: [key, label] */
  function leaderStatus(r){
    if(r.sign_up_link) return ["open","Program open for sign-up"];
    if(num(r.programs_delivered)>0) return ["offered","Has offered group programs"];
    if(num(r.trained_leaders)>0) return ["leader","Trained leader"];
    return ["online","Online program only"] }
  function coalitionStatus(r){
    var s=(r.coalition_status||"").trim().toLowerCase();
    if(s==="active") return ["open","Active coalition"];
    if(s==="forming") return ["offered","Coalition forming"];
    if(s==="interested") return ["leader","Opted in for support"];
    return ["online","Not yet opted in"] }
  function peopleStatus(r){
    var n=num(r.participants);
    if(n>=50) return ["open","50 or more participants"];
    if(n>=20) return ["offered","20 to 49 participants"];
    if(n>0) return ["leader","1 to 19 participants"];
    return ["online","None recorded yet"] }
  var LEGEND={
    participants:[["open","50 or more participants"],["offered","20 to 49 participants"],["leader","1 to 19 participants"],["online","None recorded yet"]],
    leaders:[["open","Program open for sign-up"],["offered","Has offered group programs"],["leader","Trained leader"],["online","Online program only"]],
    coalitions:[["open","Active coalition"],["offered","Coalition forming"],["leader","Opted in for support"],["online","Not yet opted in"]]};

  function mount(root){
    var cfg=root.dataset, view=cfg.view||"leaders", D={}, C={}, extra=0, sel=null;
    var $=function(r){return root.querySelector('[data-r="'+r+'"]')};
    function people(n){return n===0?"0":n<5?"Fewer than 5":n.toLocaleString("en-US")}

    function card(name){
      var r=D[name]; if(!r){$("card").innerHTML="";return}
      var ls=leaderStatus(r), cs=coalitionStatus(r), t=num(r.trained_leaders), p=num(r.programs_delivered), n=num(r.participants);
      var subj=encodeURIComponent("Walk With Ease in "+name+" County");
      var co=view==="coalitions", tg=co?cs:ls;
      var h='<div class="cc-head"><h3>'+esc(name)+' County</h3><span class="cc-tag s-'+tg[0]+'">'+tg[1]+'</span></div>';
      if(!co) h+='<dl class="cc-facts"><div><dt>Trained leaders</dt><dd>'+t+'</dd></div><div><dt>Group programs offered</dt><dd>'+p+'</dd></div><div><dt>People enrolled</dt><dd>'+people(n)+'</dd></div></dl>';
      var cs2=C[name]||[];
      if(cs2.length){
        h+='<h4 class="cc-sub">Contact information</h4><ul class="cc-contacts">'+cs2.map(function(c){
          var ok=/^[^@\s<>"']+@[^@\s<>"']+\.[a-z]{2,}$/i.test(c.email||"");
          return '<li><strong>'+esc(c.name)+'</strong>'+(c.organization?'<span>'+esc(c.organization)+'</span>':'')+(ok?'<a href="mailto:'+esc(c.email)+'?subject='+subj+'">'+esc(c.email)+'</a>':'')+'</li>'}).join("")+'</ul>' }
      else if(r.local_contact) h+='<h4 class="cc-sub">Contact information</h4><p>'+esc(r.local_contact)+'</p>';
      else if(t>0) h+='<h4 class="cc-sub">Contact information</h4><p>We will put you in touch with the trained leader in this county.</p>';
      if(t===0&&!cs2.length&&!co) h+='<p>No trained leader here yet. Anyone in '+esc(name)+' County can start the free online program today.</p>';
      if(r.coalition_name||cs[0]!=="online") h+='<p><strong>Coalition:</strong> '+(okLink(r.coalition_link)?'<a href="'+esc(r.coalition_link)+'">'+esc(r.coalition_name||cs[1])+'</a>':esc(r.coalition_name||cs[1]))+' <span class="cc-mini">('+cs[1]+')</span></p>';
      if(r.notes) h+='<p>'+esc(r.notes)+'</p>';
      h+='<div class="btn-row">';
      if(co){
        if(okLink(r.coalition_link)) h+='<a class="btn btn-primary" href="'+esc(r.coalition_link)+'">View web page</a>';
        else if(cfg.activateEmail) h+='<a class="btn btn-ghost" href="mailto:'+esc(cfg.activateEmail)+'?subject='+encodeURIComponent("Activate a coalition web page for "+name+" County")+'">Activate a web page</a>';
        else if(cfg.activateLink) h+='<a class="btn btn-ghost" href="'+esc(cfg.activateLink)+'">Activate a web page</a>';
        $("card").innerHTML=h+'</div>'; return }
      if(okLink(r.coalition_link)) h+='<a class="btn btn-ghost" href="'+esc(r.coalition_link)+'">View web page</a>';
      if(okLink(r.sign_up_link)) h+='<a class="btn btn-primary" href="'+esc(r.sign_up_link)+'" target="_blank" rel="noopener">Sign up in '+esc(name)+' County</a>';
      else if(t>0&&!cs2.length) h+='<a class="btn btn-primary" href="mailto:'+esc(cfg.email)+'?subject='+subj+'">Ask about a program here</a>';
      h+='<a class="btn btn-blue" href="'+esc(cfg.selfLink)+'" target="_blank" rel="noopener">Click here to enroll in the online Self-Directed program</a>';
      h+='<a class="btn btn-ghost" href="'+esc(cfg.leadLink)+'">'+(t>0?"Become a leader":"Become the first leader")+'</a>';
      h+='</div>';
      $("card").innerHTML=h }

    function render(){
      root.querySelectorAll("[data-v]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===view)});
      var st=view==="leaders"?leaderStatus:view==="participants"?peopleStatus:coalitionStatus, tot={t:0,c:0,p:0,n:extra,co:0};
      Object.keys(D).forEach(function(k){var r=D[k];tot.t+=num(r.trained_leaders);tot.c+=num(r.trained_leaders)>0?1:0;tot.p+=num(r.programs_delivered);tot.n+=num(r.participants);tot.co+=coalitionStatus(r)[0]!=="online"?1:0});
      var of99=' <span class="of">of 99</span>';
      var cp=0;Object.keys(D).forEach(function(k){cp+=num(D[k].participants)>0?1:0});
      var stats=view==="leaders"?[["Counties with a trained leader",tot.c+of99],["Trained leaders",tot.t],["Group programs offered",tot.p]]
                :view==="participants"?[["People enrolled",tot.n.toLocaleString("en-US")],["Counties with participants",cp+of99],["Group programs offered",tot.p]]
                                :[["Counties opted in for coalition support",tot.co+of99],["Counties with a trained leader",tot.c+of99],["Trained leaders",tot.t]];
      $("stats").innerHTML=stats.map(function(s){return '<div class="cm-stat"><div class="k">'+s[0]+'</div><div class="v">'+s[1]+'</div></div>'}).join("");
      $("grid").innerHTML=G.map(function(g){
        var r=D[g[0]]||{}, s=st(r), pn=num(r.participants), v=view==="leaders"?num(r.trained_leaders):view==="participants"?(pn===0?"":pn<5?"<5":pn):"";
        var pos="grid-column:"+(g[3]+1)+";grid-row:"+(g[2]+1)+(g[4]?" / span "+g[4]:"")+";";
        var tip=g[0]+" County: "+s[1]+(view==="leaders"?", "+v+" trained leader"+(v===1?"":"s"):"");
        if(view==="participants") tip=g[0]+" County: "+(pn===0?"no participants recorded":pn<5?"fewer than 5 participants":pn+" participants");
        return '<button type="button" class="tile s-'+s[0]+(sel===g[0]?" on":"")+'" style="'+pos+'" data-c="'+esc(g[0])+'" aria-label="'+esc(tip)+'" aria-pressed="'+(sel===g[0])+'" title="'+esc(tip)+'"><span class="c">'+g[1]+'</span><span class="n">'+(v||"")+'</span></button>' }).join("");
      $("legend").innerHTML=LEGEND[view].map(function(l){return '<div><span class="s-'+l[0]+'"></span>'+l[1]+'</div>'}).join("");
      $("pick").value=sel||"";
      if(sel) card(sel); else $("card").innerHTML='<p class="cc-empty">Choose a county on the map, or pick one from the list, to see what is available there.</p>' }

    function choose(n){sel=n||null;render()}
    root.querySelectorAll("[data-v]").forEach(function(b){b.addEventListener("click",function(){view=b.dataset.v;render()})});
    $("grid").addEventListener("click",function(e){var t=e.target.closest(".tile");if(t){choose(t.dataset.c);if(window.innerWidth<900)$("card").scrollIntoView({behavior:"smooth",block:"nearest"})}});
    $("pick").addEventListener("change",function(e){choose(e.target.value)});

    fetch(cfg.src,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(txt){
      var rows=parseCSV(txt), head=rows.shift().map(function(h){return h.trim()});
      var names={};G.forEach(function(g){names[g[0]]=1});
      rows.forEach(function(row){var o={};head.forEach(function(h,i){o[h]=(row[i]||"").trim()});
        if(names[o.county]) D[o.county]=o; else extra+=num(o.participants)});
      $("pick").innerHTML='<option value="">Choose a county</option>'+G.map(function(g){return g[0]}).sort().map(function(n){return '<option>'+esc(n)+'</option>'}).join("");
      var want=decodeURIComponent((location.hash.match(/county=([^&]+)/)||[])[1]||"");
      if(names[want]) sel=want;
      render();
      if(cfg.contacts) fetch(cfg.contacts,{cache:"no-cache"}).then(function(r){return r.ok?r.text():""}).then(function(t2){
        var rw=parseCSV(t2), hd=(rw.shift()||[]).map(function(h){return h.trim()});
        rw.forEach(function(row){var o={};hd.forEach(function(h,i){o[h]=(row[i]||"").trim()});
          if(names[o.county]&&o.name)(C[o.county]=C[o.county]||[]).push(o)});
        render() }).catch(function(){});
    }).catch(function(){$("card").innerHTML='<p class="cc-empty">The county data could not be loaded. Please refresh the page.</p>'});
  }
  document.querySelectorAll("[data-county-map]").forEach(mount);

  /* small live numbers elsewhere on a page: <span data-county-stat="leaders|counties|programs|people"> */
  var spots=document.querySelectorAll("[data-county-stat]");
  if(spots.length){fetch(spots[0].dataset.src,{cache:"no-cache"}).then(function(r){return r.text()}).then(function(txt){
    var rows=parseCSV(txt),h=rows.shift(),i=function(k){return h.indexOf(k)},T={leaders:0,counties:0,programs:0,people:0};
    rows.forEach(function(r){var t=num(r[i("trained_leaders")]);T.leaders+=t;T.counties+=t>0?1:0;T.programs+=num(r[i("programs_delivered")]);T.people+=num(r[i("participants")])});
    spots.forEach(function(s){s.textContent=T[s.dataset.countyStat].toLocaleString("en-US")});
  }).catch(function(){})}
})();
