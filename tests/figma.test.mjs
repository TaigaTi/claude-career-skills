import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Run the same async snippets that are pasted into use_figma.
const AsyncFunction = (async () => {}).constructor;
function run(script, root, api = {}) {
  const code = readFileSync(new URL('../design-review/scripts/figma/'+script+'.js', import.meta.url), 'utf8');
  return new AsyncFunction('figma', code)({getNodeByIdAsync: async () => root, ...api});
}

const white = {r:1,g:1,b:1}, black = {r:0,g:0,b:0};
const alias = id => ({type:'VARIABLE_ALIAS', id});
function variables(locals, library = []) {
  const root = {children:[], findAll:() => [], resolvedVariableModes:{theme:'dark',base:'dark'}};
  const bound = {boundVariables:{fills:[alias('remote')], width:alias('width')}};
  return run('variables-and-frames', root, {
    root:{children:[[],[bound]].map(nodes => ({
      async loadAsync(){ this.loaded = true; },
      findAll(fn){ assert.ok(this.loaded); return nodes.filter(fn); },
    }))},
    variables:{
      getLocalVariablesAsync:async () => locals,
      getVariableByIdAsync:async id => library.find(v => v.id === id) ?? null,
    },
  }).then(result => result.variables);
}
function color(id, light, dark = black, variableCollectionId = 'base') {
  return {id, name:id, resolvedType:'COLOR', variableCollectionId, valuesByMode:{light,dark}};
}

test('file bindings include library colours and retain unused locals', async () => {
  const vars = await variables([color('local', white)], [
    color('remote', white), {id:'width', resolvedType:'FLOAT'},
  ]);
  assert.deepEqual(vars.map(v => v.name), ['local','remote']);
  assert.equal(vars[1].vals.light, '#ffffff');
});

test('two and three hops preserve modes and respect the target collection', async () => {
  const vars = await variables([
    color('a',alias('b'),alias('b')), color('b',alias('c'),alias('c')),
    color('c',alias('d'),alias('d')), color('d',white),
    color('cross',alias('themeColor')), color('themeColor',white,black,'theme'),
    color('back',alias('bridge')), color('bridge',white,alias('d'),'theme'),
  ]);
  assert.match(vars[6].vals.light, /#ffffff$/);
  for (const v of vars.slice(0,2)) {
    assert.match(v.vals.light, /#ffffff$/);
    assert.match(v.vals.dark, /#000000$/);
  }
  assert.match(vars[4].vals.light, /#000000$/);
});

test('cycles and missing references leave other modes usable', async () => {
  const vars = await variables([color('a',alias('b')),color('b',alias('a')),color('c',alias('missing'))]);
  for (const v of vars) {
    assert.match(v.vals.light, /unresolved/);
    assert.equal(v.vals.dark, '#000000');
  }
});

const solid = {type:'SOLID',color:white};
function contrast(fills, behind = [], direct = false, width = 100) {
  const absoluteBoundingBox = {x:0,y:0,width:100,height:50};
  const root = {id:'root',type:'FRAME',name:'Root',fills,children:[]};
  const text = {type:'TEXT',name:'Label',id:'1:2',parent:root,absoluteBoundingBox,
    getStyledTextSegments:() => [{fills:[{...solid,color:black,opacity:0.5}],fontSize:14,fontWeight:400,characters:'Label'}]};
  if (behind.length) root.children.push({fills:behind,absoluteBoundingBox:{...absoluteBoundingBox,width}});
  root.children.push(text);
  if (direct) root.children.push({type:'FRAME',findAll:() => []});
  root.findAll = fn => root.children.filter(fn);
  return run('text-contrast', root);
}

test('unsupported backgrounds produce only a manual finding', async () => {
  for (const type of ['IMAGE','GRADIENT_LINEAR','VIDEO']) {
    for (const result of [await contrast([{type}]), await contrast([solid],[{type}]),
                          await contrast([solid],[{type}],false,50)]) {
      assert.deepEqual(result.checkByHand, [{id:'1:2',message:'background not solid, check by hand'}]);
      assert.deepEqual(result.fails, []);
      assert.equal(result.textLayersChecked, 0);
    }
  }
});

test('direct text alongside frames and opaque solids over images retain calculated contrast', async () => {
  for (const result of [await contrast([solid],[],true), await contrast([{type:'IMAGE'}],[solid])]) {
    assert.equal(result.textLayersChecked, 1);
    assert.equal(result.fails[0].ratio, 3.98);
    assert.equal(result.fails[0].need, 4.5);
  }
});

test('expected states match whole control names', async () => {
  const names = ['Table','Update','Tab','Date picker'];
  const root = {findAll:() => [],findAllWithCriteria:() => names.map(name => ({
    name,parent:root,getMainComponentAsync:async () => ({name,id:name}),
  }))};
  const {components} = await run('component-states',root);
  assert.deepEqual(Object.values(components).map(c => c.missing),
    [[],[],['focus','hover','disabled'],['focus','error','disabled']]);
});
