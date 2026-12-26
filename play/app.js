/* Local browser adapter; rules.js owns all game decisions. */
(async function () {
  "use strict";
  const byId = id => document.getElementById(id);
  const game = byId("game"), loading = byId("loading");
  try {
    const response = await fetch("scenario-v2.json");
    if (!response.ok) throw new Error("Scenario unavailable");
    const rules = window.VoidRules, data = rules.validate(await response.json());
    let state = rules.initial(data), actionNumber = 0;
    const trace = byId("trace");
    const radios = Array.from(document.querySelectorAll('input[name="build"]'));
    const stations = Array.from(document.querySelectorAll("[data-move]"));
    const choices = byId("choices");
    for (const choice of data.encounter.choices) {
      const card = document.createElement("div"), button = document.createElement("button"), cost = document.createElement("p");
      card.className = "choice";
      button.type = "button";
      button.textContent = choice.label;
      cost.id = "cost-"+choice.id;
      cost.textContent = choice.cost;
      button.setAttribute("aria-describedby", cost.id);
      button.addEventListener("click", () => act({type:"choose",id:choice.id}));
      card.append(button,cost);
      choices.append(card);
    }
    function stat(key, value, max) {
      byId(key).textContent = value+" / "+max;
      const meter = byId(key+"-meter");
      meter.max = max; meter.value = value;
    }
    function render() {
      const k=state.combat, n=state.story;
      stat("health",k.health,data.hero.maxHealth);
      stat("energy",k.energy,data.hero.startingEnergy);
      stat("pressure",k.pressure,data.target.startingPressure);
      byId("cooldown").textContent = k.stable ? "Rehearsal stable" : (rules.cooldown(state)===0?"Ready":rules.cooldown(state)+" s");
      byId("time").textContent = k.time+" s";
      byId("effect").textContent = (data.ability.baseEffect+(k.equipped?data.card.bonus:0))+" pressure reduction · "+data.ability.cost+" energy · "+data.ability.cooldownSeconds+"-second cooldown";
      byId("location").textContent = "Temperance is at "+data.locations[k.position]+".";
      radios.forEach(r=>{r.checked=(r.value==="reserved")===k.equipped;});
      byId("build").disabled=k.started||k.stable;
      stations.forEach((button,i)=>{
        const current=k.position===i;
        button.closest("li").dataset.current=String(current);
        if(current)button.setAttribute("aria-current","location");else button.removeAttribute("aria-current");
        byId("position-"+i).textContent=current?"● Temperance":i===1?"Regulator":i===2?"Shelter":"Supply";
        button.disabled=k.stable;
      });
      ["cast","wait-one","wait-ready"].forEach(id=>{byId(id).disabled=k.stable;});
      byId("story-lock").hidden=k.stable;
      byId("story-open").hidden=!k.stable;
      if(k.stable){
        byId("situation").textContent=n.encounterId===data.encounter.id?data.encounter.situation:data.fallback.situation;
        choices.hidden=n.offeredIds.length===0;
        byId("objective").hidden=!n.objective;
        byId("objective-text").textContent=n.objective||"";
        byId("complete").hidden=n.complete;
        byId("complete").textContent=n.objective?"Complete: "+n.objective:"Complete this objective";
        byId("ending").hidden=!n.complete;
        byId("ending-text").textContent=n.ending||"";
      }
    }
    function act(action) {
      const previous=state, result=rules.transition(data,state,action);
      state=result.state; render();
      const k=state.combat, message=result.message+" Energy "+k.energy+", pressure "+k.pressure+".";
      byId("feedback").textContent=message;
      const item=document.createElement("li");
      item.textContent="Action "+(++actionNumber)+" · "+(result.accepted?"Accepted":"Rejected")+" · "+message+" Time "+k.time+" s.";
      trace.append(item);
      while(trace.children.length>100)trace.firstElementChild.remove();
      if(result.accepted && !previous.combat.stable && k.stable)byId("encounter-heading").focus();
      if(result.accepted && action.type==="choose")byId("objective-heading").focus();
      if(result.accepted && action.type==="complete")byId("ending-heading").focus();
    }
    radios.forEach(r=>r.addEventListener("change",()=>{if(r.checked)act({type:"equip",value:r.value==="reserved"});}));
    stations.forEach(btn=>btn.addEventListener("click",()=>act({type:"move",position:Number(btn.dataset.move)})));
    byId("cast").addEventListener("click",()=>act({type:"cast"}));
    byId("wait-one").addEventListener("click",()=>act({type:"wait",seconds:1}));
    byId("wait-ready").addEventListener("click",()=>act({type:"wait",seconds:5}));
    byId("complete").addEventListener("click",()=>act({type:"complete",objective:state.story.objective}));
    byId("reset").addEventListener("click",()=>{
      state=rules.initial(data);actionNumber=0;trace.replaceChildren();render();
      byId("feedback").textContent="New rehearsal. Choose a build or move toward the regulator.";
      radios[0].focus();
    });
    render(); game.hidden=false; loading.hidden=true;
  } catch (error) {
    loading.textContent="This rehearsal could not load its local scenario. Reload the page or return to the project hub. Your device and files have not been changed.";
  }
})();
