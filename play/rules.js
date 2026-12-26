/* Return to the Void browser proof. Version 2, isolated from v1 and from Veiled Dominion. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.VoidRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const int = n => Number.isSafeInteger(n) && n > 0;
  const str = s => typeof s === "string" && s.length > 0;
  function validate(data) {
    const d = data || {};
    const h = d.hero || {}, a = d.ability || {}, c = d.card || {}, t = d.target || {}, e = d.encounter || {}, f = d.fallback || {};
    const words = (object, keys) => keys.every(key => str(object[key]));
    if (d.rulesVersion !== 2 || d.contentVersion !== 1 || !int(d.seed) ||
      !words(h, ["id", "name"]) || !int(h.maxHealth) || !int(h.startingEnergy) ||
      !words(a, ["id", "name"]) || !int(a.cost) || !int(a.cooldownSeconds) || !int(a.baseEffect) ||
      !words(c, ["id", "name", "suit"]) || !int(c.bonus) || c.slots !== 1 ||
      !words(t, ["id", "name"]) || !int(t.startingPressure) || !Array.isArray(d.locations) ||
      d.locations.length !== 3 || !d.locations.every(str) || d.castPosition !== 1 ||
      !words(e, ["id", "heroId", "locationId", "situation"]) || !Array.isArray(e.choices) || e.choices.length !== 2 ||
      !e.choices.every(x => x && words(x, ["id", "label", "cost", "objective", "completion"])) ||
      new Set(e.choices.map(x => x.id)).size !== e.choices.length ||
      !words(f, ["id", "situation", "objective", "completion"]) ||
      h.startingEnergy / a.cost < Math.ceil(t.startingPressure / a.baseEffect)) throw new Error("Unsupported or invalid scenario data.");
    return d;
  }
  const selectEncounter = (d, heroId, locationId) =>
    d.encounter.heroId === heroId && d.encounter.locationId === locationId ? d.encounter : d.fallback;
  function initial(data) {
    const d = validate(data);
    return {rulesVersion:d.rulesVersion,contentVersion:d.contentVersion,seed:d.seed,
      combat:{heroId:d.hero.id,health:d.hero.maxHealth,energy:d.hero.startingEnergy,
        pressure:d.target.startingPressure,position:0,time:0,readyAt:0,equipped:false,started:false,stable:false},
      story:{encounterId:null,offeredIds:[],choiceId:null,choiceEventId:null,objective:null,complete:false,ending:null}};
  }
  const cooldown = s => Math.max(0, s.combat.readyAt - s.combat.time);
  const rejected = (s, message) => ({accepted:false,state:s,message});
  const accepted = (s, combat, story, message) => ({accepted:true,state:{...s,combat,story},message});
  function transition(data, state, action) {
    const d = data, s = state, k = s.combat, n = s.story;
    if (!action || typeof action.type !== "string") return rejected(s,"Unknown action.");
    switch (action.type) {
      case "equip": {
        if (k.started || k.stable || typeof action.value !== "boolean") return rejected(s,"Choose the build before the first pulse.");
        return accepted(s,{...k,equipped:action.value},n,action.value ? "Reserved Capacity equipped." : "Baseline selected.");
      }
      case "move": {
        const next = action.position;
        if (k.stable || !Number.isInteger(next) || next < 0 || next >= d.locations.length || Math.abs(next-k.position)!==1) return rejected(s,"Move to an adjacent station before stabilization.");
        return accepted(s,{...k,position:next},n,"Temperance moved to "+d.locations[next]+".");
      }
      case "wait": {
        if (k.stable || !Number.isSafeInteger(action.seconds) || action.seconds<1 || action.seconds>d.ability.cooldownSeconds || !Number.isSafeInteger(k.time+action.seconds))
          return rejected(s,"Wait 1 to "+d.ability.cooldownSeconds+" simulated seconds before stabilization.");
        return accepted(s,{...k,time:k.time+action.seconds},n,"Advanced "+action.seconds+" simulated second(s).");
      }
      case "cast": {
        if (k.stable) return rejected(s,"The regulator is already stable.");
        if (k.position!==d.castPosition) return rejected(s,"Move to the pressure regulator before using Heat pulse.");
        if (cooldown(s)>0) return rejected(s,"Heat pulse is cooling down. Advance simulated time.");
        if (k.energy<d.ability.cost) return rejected(s,"Not enough energy.");
        const effect=d.ability.baseEffect+(k.equipped?d.card.bonus:0);
        const pressure=Math.max(0,k.pressure-effect), stable=pressure===0;
        const combat={...k,energy:k.energy-d.ability.cost,pressure,readyAt:k.time+d.ability.cooldownSeconds,started:true,stable};
        const scene=stable ? selectEncounter(d,k.heroId,d.target.id) : null;
        const story=scene ? {...n,encounterId:scene.id,offeredIds:(scene.choices||[]).map(x=>x.id),
          objective:scene.id===d.fallback.id?scene.objective:null} : n;
        return accepted(s,combat,story,stable?"Regulator stable. A new story decision is available.":"Heat pulse reduced pressure by "+effect+".");
      }
      case "choose": {
        if (!k.stable || n.choiceEventId!==null || n.complete || !n.offeredIds.includes(action.id) || n.encounterId!==d.encounter.id) return rejected(s,"That choice is not available.");
        const choice=d.encounter.choices.find(x=>x.id===action.id);
        if (!choice) return rejected(s,"That choice is not available.");
        return accepted(s,k,{...n,offeredIds:[],choiceId:choice.id,choiceEventId:n.encounterId+":"+choice.id,objective:choice.objective},
          "Decision recorded. Next objective: "+choice.objective+".");
      }
      case "complete": {
        if (!k.stable || n.complete || !n.objective || action.objective!==n.objective) return rejected(s,"That objective is not available.");
        const choice=d.encounter.choices.find(x=>x.id===n.choiceId);
        if (!choice && n.encounterId!==d.fallback.id) return rejected(s,"No eligible objective.");
        const ending=choice?choice.completion:d.fallback.completion;
        return accepted(s,k,{...n,complete:true,ending},ending);
      }
      default: return rejected(s,"Unknown action.");
    }
  }
  function replay(data, actions) {
    let state=initial(data);
    return {trace:actions.map(action=>{const result=transition(data,state,action);state=result.state;return result;}),get state(){return state;}};
  }
  return Object.freeze({validate,initial,cooldown,transition,replay,selectEncounter});
});
