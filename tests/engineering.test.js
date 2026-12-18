import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import engineering from '../src/_data/engineering.js';
import projects from '../src/_data/projects.js';
import { models, simulate } from '../src/assets/js/engineering-models.js';

test('all inventory topics have distinct bilingual lessons and executable examples',()=>{
  assert.equal(engineering.length,43);
  assert.equal(new Set(engineering.map(l=>l.slug)).size,43);
  for(const lesson of engineering){
    for(const lang of ['ko','en']) for(const key of ['concept','mechanism','tradeoff','applications','diagnosis']) assert.ok(lesson[key][lang].length>40,`${lesson.slug}:${key}:${lang}`);
    assert.ok(lesson.steps.length>=3);
    assert.equal(lesson.caseStudy.length,2);
    assert.ok(lesson.related.length>=3,`${lesson.slug}: related learning path`);
    for(const lang of ['ko','en']) assert.ok(lesson.caseStudy[1][lang].length>100);
    assert.ok(lesson.code && lesson.expected);
  }
});
test('queue capacity is respected and overload is visible',()=>{
  const rows=simulate('queue',{arrival:6,service:3,capacity:8});
  assert.equal(rows.at(-1).dropped,13);
  assert.ok(rows.every(row=>row.depth>=0&&row.depth<=8));
  assert.ok(simulate('queue',{arrival:0,service:3,capacity:8}).every(r=>r.depth===0));
});
test('deadline equality, future metadata and incomplete frames remain distinct',()=>{
  assert.equal(simulate('deadline',{duration:100,deadline:100})[0].status,'race');
  assert.equal(simulate('age',{video:100,metadata:101,maxAge:80})[0].status,'future');
  assert.equal(simulate('age',{video:180,metadata:100,maxAge:80})[0].status,'usable');
  assert.equal(simulate('age',{video:181,metadata:100,maxAge:80})[0].status,'stale');
  assert.equal(simulate('frame',{length:8,received:5})[0].missing,6);
});
test('numeric examples reject invalid domains and preserve diagnostic signals',()=>{
  assert.throws(()=>simulate('cosine',{x:0,y:0}));
  assert.throws(()=>simulate('gnss',{raw:4860}));
  assert.throws(()=>simulate('spacing',{footprint:100,overlap:100,distance:500}));
  assert.equal(simulate('metrics',{tp:0,fp:0,fn:0})[0].precision,null);
  assert.equal(simulate('letterbox',{modelY:200})[0].originalY,180);
  assert.equal(simulate('spike',{peak:100,samples:4})[0].max,100);
  assert.equal(simulate('timer',{work:30,period:100})[2].startMs,260);
  assert.ok(Math.abs(simulate('gnss',{raw:4807.038})[0].decimalDegrees-48.1173)<1e-8);
});
test('every authored model has a valid default input',()=>{
  for(const [slug,model] of Object.entries(models)){
    assert.ok(engineering.some(l=>l.slug===slug));
    assert.ok(simulate(model.kind,Object.fromEntries(model.inputs.map(([key,value])=>[key,value]))).length);
  }
});
test('built bilingual pages, navigation, local links and sitemap are complete',()=>{
  const sitemap=readFileSync('_site/sitemap.xml','utf8');
  for(const prefix of ['', '/en']){
    for(const lesson of engineering){
      const url=`${prefix}/engineering/${lesson.slug}/`;
      const html=readFileSync(`_site${url}index.html`,'utf8');
      assert.ok(sitemap.includes(`https://imbae.github.io${url}`),url);
      assert.ok(html.includes(`lang="${prefix?'en':'ko'}"`));
      assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
      for(const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]+)(?:[?#][^"]*)?"/g)){
        const path=decodeURI(match[1]);
        assert.ok(existsSync(`_site${path}${path.endsWith('/')?'index.html':''}`),`${url} → ${path}`);
      }
    }
    const portfolio=readFileSync(`_site${prefix}/work/index.html`,'utf8');
    for(const project of projects.filter(p=>p.type==='work'||p.featured)){
      const marker=`<article class="pf-project"><h3><a href="${prefix}/${project.type==='work'?'work':'projects'}/${project.slug}/">`;
      assert.equal(portfolio.split(marker).length-1,1,project.slug);
    }
    const redirect=readFileSync(`_site${prefix}/portfolio/index.html`,'utf8');
    assert.ok(redirect.includes(`content="0;url=${prefix}/work/"`));
    assert.ok(!sitemap.includes(`https://imbae.github.io${prefix}/portfolio/`));
  }
});
