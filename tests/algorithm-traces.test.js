import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trace } from '../src/assets/js/algorithm-traces.js';
const load = day => JSON.parse(readFileSync(new URL(`../src/_data/lessons/day-${day}.json`, import.meta.url)));
const sorted = a => [...a].sort((a,b)=>a-b);
function expected(lesson,preset) {
  const a=preset.input,p=preset.parameter;
  switch(lesson.kind) {
    case 'binary': {const r=trace(lesson.kind,a,p).at(-1).state.result;assert(r===-1?!a.includes(p):a[r]===p);return r;}
    case 'bubble':case 'selection':case 'insertion':case 'merge':case 'quick':return sorted(a).join(', ');
    case 'prefix':return a.slice(p[0],p[1]+1).reduce((x,y)=>x+y,0);
    case 'twoPointers':return a.some((x,i)=>a.some((y,j)=>i<j && x+y===p));
    case 'window':return Math.max(...a.slice(0,a.length-p+1).map((_,i)=>a.slice(i,i+p).reduce((x,y)=>x+y,0)));
    case 'hash':return Object.fromEntries([...new Set(a)].map(x=>[x,a.filter(y=>x===y).length]));
    case 'stack':{let depth=0;for(const c of a){depth+=c==='('?1:-1;if(depth<0)return false;}return depth===0;}
    case 'queue':return a;
    case 'linked':return [...a].reverse();
    case 'recursion':return Array.from({length:p},(_,i)=>i+1).reduce((x,y)=>x*y,1);
    case 'bfs':return {0:[0,1,2,3,4],2:[2,3,4],4:[4]}[p];
    case 'dfs':return {0:[0,1,3,4,2],2:[2,3,4],4:[4]}[p];
    case 'heap':return sorted(a);
    case 'dijkstra':return {0:[0,3,1,4,7],2:['∞',2,0,3,6],4:['∞','∞','∞','∞',0]}[p];
    case 'greedy':{let best=0;for(let mask=0;mask<2**a.length;mask++){const selected=a.map((s,i)=>[s,s+p[i],i]).filter(x=>mask&(1<<x[2])).sort((x,y)=>x[0]-y[0]);if(selected.every((x,i)=>!i||selected[i-1][1]<=x[0]))best=Math.max(best,selected.length);}return best;}
    case 'stairs':{const count=n=>n===0?1:n<0?0:count(n-1)+count(n-2);return count(p);}
    case 'knapsack':{let best=0;for(let mask=0;mask<2**a.length;mask++){let w=0,v=0;for(let i=0;i<a.length;i++)if(mask&(1<<i)){w+=a[i];v+=a[i]*2+1;}if(w<=p)best=Math.max(best,v);}return best;}
    case 'subsets':{return Array.from({length:2**a.length},(_,mask)=>a.filter((_,i)=>mask&(1<<i))).map(x=>JSON.stringify(x)).sort();}
    default:throw new Error(lesson.kind);
  }
}
for(let day=2;day<=23;day++)test(`Day ${day}: all authored cases match independent results`,()=>{
  const lesson=load(day);
  for(const preset of lesson.presets){
    const before=JSON.stringify(preset),frames=trace(lesson.kind,preset.input,preset.parameter);
    assert(frames.length>=2);assert.equal(JSON.stringify(preset),before,'trace must not mutate its input');
    for(const frame of frames){assert(frame.ko && frame.en);assert(frame.active.every(i=>i>=0&&i<frame.values.length));}
    const result=frames.at(-1).state.result;
    assert.deepEqual(lesson.kind==='subsets'?result.map(x=>JSON.stringify(x)).sort():result,expected(lesson,preset));
    const snapshot=JSON.stringify(frames[0]);frames.at(-1).values.push('changed');assert.equal(JSON.stringify(frames[0]),snapshot,'frames must not alias');
  }
  for(const lang of ['ko','en']){assert.equal(lesson[lang].quizzes.length,3);for(const q of lesson[lang].quizzes)assert(q.answer>=0&&q.answer<q.options.length);}
});
test('Sorting handles additional seeded arrays with duplicates and negatives',()=>{
  let seed=23;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed;};
  for(const kind of ['bubble','selection','insertion','merge','quick','heap'])for(let i=0;i<25;i++){
    const a=Array.from({length:rand()%10},()=>rand()%21-10),end=trace(kind,a).at(-1);
    assert.deepEqual(kind==='heap'?end.state.result:end.values,sorted(a));
  }
});
test('Binary and two-pointer traces handle all small targets on sorted duplicate input',()=>{
  const a=[-3,-1,-1,0,2,4];
  for(let target=-7;target<=9;target++){
    const r=trace('binary',a,target).at(-1).state.result;assert(r===-1?!a.includes(target):a[r]===target);
    assert.equal(trace('twoPointers',a,target).at(-1).state.result,a.some((x,i)=>a.some((y,j)=>i<j&&x+y===target)));
  }
});
