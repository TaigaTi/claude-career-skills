// Read-only. Paste into use_figma as `code` after replacing __NODE_ID__.
// 1. Local and bound library colour variables with resolved values (aliases followed) and descriptions,
//    so findings can name the variable to change rather than every layer using it.
// 2. The frames under the node with their size and name, which is what the UX lens
//    reads to see which states and widths were designed at all.
// 3. Annotations / sticky notes / text that looks like designer notes, so "this is a
//    known gap" isn't reported as a finding.
const H=c=>'#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')+(c.a!==undefined&&c.a<1?' a'+(+c.a.toFixed(2)):'');
const ROOT = await figma.getNodeByIdAsync("__NODE_ID__");
const vars = await figma.variables.getLocalVariablesAsync('COLOR');
const cache = new Map(vars.map(v=>[v.id,v]));
async function lookup(id){
  if(!cache.has(id)) cache.set(id,await figma.variables.getVariableByIdAsync(id).catch(()=>null));
  return cache.get(id);
}
// Bindings include single aliases, paint arrays and component property maps.
const ids = new Set();
function collect(binding){
  if(!binding || typeof binding!=='object') return;
  if(binding.type==='VARIABLE_ALIAS') ids.add(binding.id);
  else Object.values(binding).forEach(collect);
}
// use_figma supports loading individual pages but rejects loadAllPagesAsync.
for(const page of figma.root.children){
  await page.loadAsync();
  for(const node of page.findAll(n=>!!n.boundVariables)) collect(node.boundVariables);
}
for(const id of ids) await lookup(id);

const modes = new Map(Object.entries(ROOT.resolvedVariableModes || {}));
async function resolve(v,mode){
  const source = v.variableCollectionId, sourceMode = mode;
  const seen = new Set();
  let prefix = '';
  while(v && !seen.has(v.id)){
    seen.add(v.id);
    const value = v.valuesByMode?.[mode];
    if(value?.type!=='VARIABLE_ALIAS'){
      return prefix+(value && [value.r,value.g,value.b].every(Number.isFinite) ? H(value) : 'unresolved');
    }
    const target = await lookup(value.id);
    prefix += 'alias:'+(target?.name || value.id)+'=';
    if(!target) break;
    // Mode IDs belong to a collection. Use the review root's mode across collections.
    if(target.variableCollectionId!==v.variableCollectionId){
      const id = target.variableCollectionId;
      if(id!==source && !modes.has(id)){
        const collection = await figma.variables.getVariableCollectionByIdAsync(id).catch(()=>null);
        modes.set(id,collection?.defaultModeId);
      }
      mode = id===source ? sourceMode : modes.get(id);
    }
    v = target;
  }
  return prefix+'unresolved';
}
const variables = [];
for (const v of [...cache.values()]) {
  if(v?.resolvedType!=='COLOR') continue;
  const vals = {};
  for(const m of Object.keys(v.valuesByMode)) vals[m] = await resolve(v,m);
  variables.push({name:v.name, vals, desc:(v.description||'').slice(0,160)});
}
const frames = ROOT.children.map(c=>({name:c.name, id:c.id, type:c.type, w:Math.round(c.width), h:Math.round(c.height)}));
const notes = ROOT.findAll(n => n.type==='STICKY' || (n.type==='TEXT' && /^(note|todo|tbd|question|annotation|dev note|\?)/i.test(n.characters||'')) || /annotation|note/i.test(n.name))
  .slice(0,30).map(n=>({id:n.id, name:n.name, text:(n.characters|| (n.text&&n.text.characters) ||'').slice(0,160)}));
return {root:ROOT.name+' '+ROOT.type, frames, variables, notes};
