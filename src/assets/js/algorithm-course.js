import { trace } from './algorithm-traces.js';
const root=document.querySelector('[data-course-lesson]');
if(root){
  const en=document.documentElement.lang==='en',lang=en?'en':'ko';
  const data=JSON.parse(document.getElementById('course-data').textContent);
  const $=id=>document.getElementById(id),t=(ko,english)=>en?english:ko;
  let frames=[],position=0,timer=null;
  const stop=()=>{clearInterval(timer);timer=null;$('course-play').textContent=t('자동 재생','Auto play');$('course-play').setAttribute('aria-pressed','false');};
  function graph(frame){
    const heap=data.kind==='heap',linked=data.kind==='linked';
    const edges=frame.state.edges||(heap?frame.values.flatMap((_,i)=>i?[[Math.floor((i-1)/2),i,1]]:[]):linked?frame.values.flatMap((_,i)=>i<frame.values.length-1?[[i,i+1,1]]:[]):null);
    $('course-graph').replaceChildren();if(!edges)return;
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 260');svg.setAttribute('role','img');
    const title=document.createElementNS(ns,'title');title.textContent=t('정점과 방향 간선. 현재 정점은 라임색입니다.','Vertices and directed edges. The active vertex is lime.');svg.append(title);
    const points=frame.state.edges?[[65,120],[230,40],[230,210],[410,120],[550,120]]:frame.values.map((_,i)=>heap?[300+(i-(2**Math.floor(Math.log2(i+1))-1)-(2**Math.floor(Math.log2(i+1))-1)/2)*500/2**Math.floor(Math.log2(i+1)),35+Math.floor(Math.log2(i+1))*70]:[45+i*510/Math.max(1,frame.values.length-1),130]);
    edges.forEach(([u,v,w])=>{const[x,y]=points[u],[xx,yy]=points[v],angle=Math.atan2(yy-y,xx-x);const line=document.createElementNS(ns,'line');line.setAttribute('x1',x+22*Math.cos(angle));line.setAttribute('y1',y+22*Math.sin(angle));line.setAttribute('x2',xx-27*Math.cos(angle));line.setAttribute('y2',yy-27*Math.sin(angle));line.setAttribute('stroke','#8c9a79');line.setAttribute('stroke-width','2');svg.append(line);const arrow=document.createElementNS(ns,'path'),ax=xx-26*Math.cos(angle),ay=yy-26*Math.sin(angle);arrow.setAttribute('d',`M${ax-9*Math.cos(angle-.45)},${ay-9*Math.sin(angle-.45)} L${ax},${ay} L${ax-9*Math.cos(angle+.45)},${ay-9*Math.sin(angle+.45)}`);arrow.setAttribute('stroke','#c8f53e');arrow.setAttribute('fill','none');svg.append(arrow);if(data.kind==='dijkstra'){const label=document.createElementNS(ns,'text');label.setAttribute('x',(x+xx)/2);label.setAttribute('y',(y+yy)/2-10);label.setAttribute('fill','#f5f2ec');label.textContent=w;svg.append(label);}});
    points.forEach(([x,y],i)=>{const circle=document.createElementNS(ns,'circle');circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r',22);circle.setAttribute('fill',frame.active.includes(i)?'#c8f53e':'#27321c');circle.setAttribute('stroke','#a6b58e');svg.append(circle);const label=document.createElementNS(ns,'text');label.setAttribute('x',x);label.setAttribute('y',y+5);label.setAttribute('text-anchor','middle');label.setAttribute('fill',frame.active.includes(i)?'#111':'#f5f2ec');label.textContent=frame.values[i];svg.append(label);});$('course-graph').append(svg);
  }
  function render(){
    const f=frames[position];graph(f);
    $('course-cells').replaceChildren(...f.values.map((value,i)=>{const cell=document.createElement('div');cell.className='algo-cell course-cell';cell.dataset.state=f.active.includes(i)?'found':'unchecked';const number=document.createElement('strong');number.textContent=value;const label=document.createElement('small');label.textContent=(f.active.includes(i)?'● ':'')+`[${i}]`;cell.append(number,label);return cell;}));
    if(!f.values.length)$('course-cells').textContent=t('∅ 비어 있음','∅ Empty');
    $('course-state').replaceChildren(...Object.entries(f.state).filter(([key])=>key!=='edges').map(([key,value])=>{const row=document.createElement('div'),label=document.createElement('strong'),content=document.createElement('code');label.textContent=key;content.textContent=typeof value==='object'?JSON.stringify(value):String(value);row.append(label,content);return row;}));
    $('course-message').textContent=f[lang];$('course-position').value=position;$('course-position-label').textContent=`${position} / ${frames.length-1}`;
    $('course-prev').disabled=position===0;$('course-next').disabled=position===frames.length-1;$('course-play').disabled=position===frames.length-1;
    $('course-log').replaceChildren(...frames.slice(0,position+1).map(frame=>{const li=document.createElement('li');li.textContent=frame[lang];return li;}));
    if(position===frames.length-1)stop();
  }
  function reset(){stop();const preset=data.presets[Number($('course-preset').value)];frames=trace(data.kind,preset.input,preset.parameter);position=0;$('course-position').max=frames.length-1;render();}
  $('course-preset').addEventListener('change',reset);$('course-reset').addEventListener('click',reset);
  $('course-next').addEventListener('click',()=>{stop();position=Math.min(position+1,frames.length-1);render();});$('course-prev').addEventListener('click',()=>{stop();position=Math.max(0,position-1);render();});
  $('course-position').addEventListener('input',event=>{stop();position=Number(event.target.value);render();});
  $('course-play').addEventListener('click',()=>{if(timer){stop();return;}timer=setInterval(()=>{position=Math.min(position+1,frames.length-1);render();},750);$('course-play').textContent=t('일시 정지','Pause');$('course-play').setAttribute('aria-pressed','true');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  const quizzes=[...root.querySelectorAll('.algo-quiz')],correct=new Set();
  const score=()=>{$('course-score').textContent=t(`이해도 확인: ${correct.size} / ${quizzes.length} 문제 정답`,`Knowledge check: ${correct.size} / ${quizzes.length} correct`);};
  quizzes.forEach((q,i)=>q.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{q.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const ok=button.dataset.choice===q.dataset.answer;if(ok)correct.add(i);else correct.delete(i);const feedback=q.querySelector('.algo-feedback');feedback.dataset.correct=ok;feedback.textContent=ok?t('정답입니다. 해설과 자신의 이유를 비교해 보세요.','Correct. Compare your reasoning with the explanation.'):t('다시 생각해 보세요. 실습에서 상태를 확인하고 해설을 읽어보세요.','Try again. Check the lab state and read the explanation.');score();})));
  reset();score();
}
