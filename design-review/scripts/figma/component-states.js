// Read-only. Paste into use_figma as `code` after replacing __NODE_ID__.
// For every component used (top-level instances) under the node: how often it's used,
// which interaction states its component set defines, and which expected states are
// missing. Also flags detached-looking frames named like components, and instances
// whose main component lives in another file (remote = library) vs locally.
const ROOT = await figma.getNodeByIdAsync("__NODE_ID__");
const STATES = ['focus','hover','active','pressed','disabled','error','selected','checked','open','loading','empty'];
// Which states a kind of control is expected to have. Extend as needed.
const EXPECT = [
  [/\b(button|link|chip|tab|menu|option|toggle|period|header cell|pagination)\b/i, ['focus','hover','disabled']],
  [/\b(input|field|select|search|text ?area|date|dropdown|combobox)\b/i, ['focus','error','disabled']],
  [/checkbox|radio|switch/i, ['focus','checked','error','disabled']],
];
const inst = ROOT.findAllWithCriteria({types:['INSTANCE']});
const groups = {};
for (const i of inst) {
  let p=i.parent, nested=false; while(p&&p!==ROOT){ if(p.type==='INSTANCE'){nested=true;break;} p=p.parent; } if(nested) continue;
  const mc = await i.getMainComponentAsync(); if(!mc) continue;
  const set = mc.parent&&mc.parent.type==='COMPONENT_SET' ? mc.parent : mc;
  const key = set.name+' ['+set.id+']';
  const variants = set.type==='COMPONENT_SET' ? set.children.map(c=>c.name.toLowerCase()) : [mc.name.toLowerCase()];
  const has = STATES.filter(s=>variants.some(v=>v.includes(s)));
  const expected = (EXPECT.find(([re])=>re.test(set.name))||[null,[]])[1];
  const g = groups[key] = groups[key] || {count:0, remote:!!mc.remote, statesDefined:has, missing:expected.filter(s=>!has.includes(s)), variantNames:variants.slice(0,12), usedVariants:new Set(), frames:new Set()};
  g.count++; g.usedVariants.add(mc.name);
  let top=i; while(top.parent&&top.parent!==ROOT) top=top.parent; g.frames.add(top.name);
}
const looksDetached = ROOT.findAll(n=>n.type==='FRAME'&&/button|input|field|checkbox|radio|select|tag|chip/i.test(n.name)).slice(0,25).map(n=>n.name+' ['+n.id+']');
return {
  components: Object.fromEntries(Object.entries(groups).sort((a,b)=>b[1].count-a[1].count).map(([k,v])=>[k,{...v,usedVariants:[...v.usedVariants].slice(0,8),frames:[...v.frames].slice(0,8)}])),
  framesNamedLikeComponents: looksDetached,
};
