const test = require("node:test");
const assert = require("node:assert/strict");
const rules = require("../play/rules.js");
const data = require("../play/scenario-v2.json");
const v1 = require("../docs/rules/fixtures/first-slice-v1.json");
const move={type:"move",position:1}, cast={type:"cast"}, wait={type:"wait",seconds:5};
const equipped={type:"equip",value:true};
function ready(card=true){return rules.replay(data,[{type:"equip",value:card},move]).state;}
function stable(card=true){return rules.replay(data,[{type:"equip",value:card},move,...Array.from({length:card?4:5},()=>[cast,wait]).flat().slice(0,-1)]).state;}
test("V1 fixture remains the separate normative baseline; v2 reproduces its observed trace",()=>{
  assert.equal(v1.version,1);
  const actual=rules.replay(data,[equipped,move,cast,{type:"wait",seconds:1},cast,{type:"wait",seconds:4},cast,{type:"wait",seconds:1},cast]);
  assert.deepEqual(actual.trace.filter((_,i)=>[2,4,6,8].includes(i)).map(x=>x.accepted),[true,false,true,false]);
  assert.equal(actual.state.combat.energy,v1.fixture.expected.resource_after_casts);
  assert.equal(actual.state.combat.pressure,200);
  assert.equal(data.ability.baseEffect+data.card.bonus,v1.fixture.expected.damage_per_successful_cast);
  assert.equal(data.ability.cooldownSeconds,v1.fixture.expected.cooldown_after_successful_cast);
});
test("version and scenario shape validated before play",()=>{
  assert.throws(()=>rules.initial({...data,rulesVersion:1}));
  assert.throws(()=>rules.initial({...data,hero:{...data.hero,startingEnergy:1}}));
  assert.throws(()=>rules.initial({...data,card:{...data.card,slots:2}}));
  assert.throws(()=>rules.initial({...data,encounter:{...data.encounter,choices:[data.encounter.choices[0],data.encounter.choices[0]]}}));
});
test("initial state explicit and free of hidden choice",()=>{
  const s=rules.initial(data);
  assert.equal(s.combat.health,1000); assert.equal(s.combat.energy,100);
  assert.equal(s.combat.pressure,500); assert.equal(s.combat.time,0);
  assert.equal(s.story.encounterId,null); assert.equal(s.story.objective,null);
});
test("movement is adjacent and rejects no-op or out-of-range",()=>{
  const s=rules.initial(data);
  for(const position of [0,2,-1,4,1.5,NaN])assert.strictEqual(rules.transition(data,s,{type:"move",position}).state,s);
  const b=rules.transition(data,s,move);assert.equal(b.accepted,true);assert.equal(b.state.combat.position,1);
  const c=rules.transition(data,b.state,{type:"move",position:2});assert.equal(c.state.combat.position,2);
});
test("range rejection leaves energy, cooldown, target and time unchanged",()=>{
  const s=rules.initial(data), before=JSON.stringify(s), r=rules.transition(data,s,cast);
  assert.equal(r.accepted,false);assert.strictEqual(r.state,s);assert.equal(JSON.stringify(s),before);
});
test("equipped modifier grants exactly +30, baseline cost and cooldown identical",()=>{
  const a=rules.transition(data,ready(false),cast).state,b=rules.transition(data,ready(),cast).state;
  assert.equal(a.combat.pressure,380);assert.equal(b.combat.pressure,350);
  assert.equal(a.combat.energy,b.combat.energy);assert.equal(a.combat.energy,80);
  assert.equal(rules.cooldown(a),5);assert.equal(rules.cooldown(b),5);
});
test("rapid casts and malformed waits do not mutate",()=>{
  const s=rules.transition(data,ready(),cast).state;
  for(const a of [cast,{type:"wait",seconds:0},{type:"wait",seconds:-1},{type:"wait",seconds:6},{type:"wait",seconds:1.5},null]) {
    const r=rules.transition(data,s,a);assert.equal(r.accepted,false);assert.strictEqual(r.state,s);
  }
  const w=rules.transition(data,s,wait);assert.equal(rules.cooldown(w.state),0);
});
test("after first pulse loadout locked and insufficient energy cannot cast",()=>{
  const s=rules.transition(data,ready(),cast).state;
  assert.equal(rules.transition(data,s,{type:"equip",value:false}).accepted,false);
  const low={...s,combat:{...s.combat,energy:19,time:5}};
  const r=rules.transition(data,low,cast);assert.equal(r.accepted,false);assert.strictEqual(r.state,low);
});
test("both builds can finish with bounded pressure and energy",()=>{
  for(const c of [false,true]) {
    const s=stable(c);assert.equal(s.combat.pressure,0);assert.equal(s.combat.stable,true);
    assert.equal(s.combat.energy,c?20:0);assert.equal(s.combat.health,1000);
    assert.equal(s.story.encounterId,data.encounter.id);
    assert.deepEqual(s.story.offeredIds,["shelter","crew"]);
    for(const a of [cast,wait,move,equipped])assert.strictEqual(rules.transition(data,s,a).state,s);
  }
});
test("choice cannot precede stabilization; invalid choice unchanged",()=>{
  const initial=rules.initial(data), s=stable();
  for(const state of [initial,s])assert.strictEqual(rules.transition(data,state,{type:"choose",id:"not-offered"}).state,state);
  assert.strictEqual(rules.transition(data,initial,{type:"choose",id:"crew"}).state,initial);
});
test("story actions are separate from combat and cannot execute twice",()=>{
  const s=stable(), r=rules.transition(data,s,{type:"choose",id:"crew"});
  assert.equal(r.accepted,true);assert.strictEqual(r.state.combat,s.combat);assert.equal(r.state.story.choiceEventId,"reservoir-failure:crew");
  assert.equal(r.state.story.offeredIds.length,0);assert.strictEqual(rules.transition(data,r.state,{type:"choose",id:"shelter"}).state,r.state);
  assert.strictEqual(rules.transition(data,r.state,{type:"complete",objective:"wrong"}).state,r.state);
  const final=rules.transition(data,r.state,{type:"complete",objective:r.state.story.objective});
  assert.equal(final.state.story.complete,true);assert.strictEqual(final.state.combat,s.combat);
  assert.strictEqual(rules.transition(data,final.state,{type:"complete",objective:r.state.story.objective}).state,final.state);
});
test("alternate choices change actual next objective and ending, not combat",()=>{
  const s=stable(), runs=["crew","shelter"].map(id=>{
    const next=rules.transition(data,s,{type:"choose",id}).state;
    return rules.transition(data,next,{type:"complete",objective:next.story.objective}).state;
  });
  assert.notEqual(runs[0].story.objective,runs[1].story.objective);
  assert.notEqual(runs[0].story.ending,runs[1].story.ending);
  assert.deepEqual(runs[0].combat,runs[1].combat);
});
test("missing eligibility safely selects and completes fallback",()=>{
  assert.equal(rules.selectEncounter(data,"not-present",data.target.id).id,data.fallback.id);
  const changed={...data,encounter:{...data.encounter,locationId:"not-present"}};
  const s=rules.replay(changed,[equipped,move,cast,wait,cast,wait,cast,wait,cast]).state;
  assert.equal(s.story.encounterId,data.fallback.id);assert.deepEqual(s.story.offeredIds,[]);
  const done=rules.transition(changed,s,{type:"complete",objective:s.story.objective});
  assert.equal(done.state.story.complete,true);
});
test("same scenario versions, seed and ordered input replay identically",()=>{
  const actions=[equipped,move,cast,cast,wait,cast,wait,cast,wait,cast,{type:"choose",id:"crew"},{type:"complete",objective:data.encounter.choices[1].objective}];
  const a=rules.replay(data,actions), b=rules.replay(data,actions);
  assert.deepEqual(a,b);assert.equal(a.state.story.complete,true);
  const snapshot=JSON.parse(JSON.stringify(a.trace[9].state)); // pending decision
  const resumed=rules.transition(data,snapshot,actions[10]).state;
  assert.deepEqual(resumed,a.trace[10].state);
});
