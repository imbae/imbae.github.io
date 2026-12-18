import { models, labels, guides, simulate, resultLabels } from './engineering-models.js';
const en=document.documentElement.lang==='en';
const say=(ko,english)=>en?english:ko;
const key='engineering-progress-v1';
let completed=new Set();
let storageAvailable=true;
try {
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(saved)) completed=new Set(saved.filter(x=>typeof x==='string'));
} catch { storageAvailable=false; }
document.querySelectorAll('[data-enhanced]').forEach(el=>el.hidden=false);
const board=document.querySelector('[data-engineering-board]');
if(board){
  const cards=[...board.querySelectorAll('[data-topic]')];
  const search=document.querySelector('#topic-search');
  const category=document.querySelector('#topic-category');
  const progress=document.querySelector('#topic-progress');
  function filter(){
    let count=0;
    for(const card of cards){
      const done=completed.has(card.dataset.topic);
      card.querySelector('[data-topic-state]').textContent=done?say('✓ 완료','✓ Complete'):'';
      card.hidden=!(card.dataset.search.toLowerCase().includes(search.value.trim().toLowerCase())&&(!category.value||category.value===card.dataset.category)&&(!progress.value||(progress.value==='done')===done));
      if(!card.hidden)count++;
    }
    document.querySelector('#search-count').textContent=say(`${count}개 기술 표시`,`${count} topics shown`);
    const total=cards.filter(c=>completed.has(c.dataset.topic)).length;
    document.querySelector('#lab-progress').textContent=say(`${total}/${cards.length} 학습 완료`,`${total}/${cards.length} completed`)+(storageAvailable?'':say(' · 저장소 사용 불가',' · storage unavailable'));
  }
  [search,category,progress].forEach(el=>el.addEventListener('input',filter));filter();
}
const article=document.querySelector('[data-engineering-lesson]');
if(article){
  const slug=article.dataset.engineeringLesson;
  const steps=[...document.querySelectorAll('#trace-steps li')];
  const scenario=document.querySelector('#trace-case');
  const fault=document.querySelector('#trace-fault');
  const previous=document.querySelector('#trace-prev'),next=document.querySelector('#trace-next');
  let position=0;
  function render(){
    steps.forEach((step,index)=>{step.hidden=index>position;step.classList.toggle('is-current',index===position);if(index===position)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');});
    fault.hidden=scenario.value!=='fault'||position<steps.length-1;
    previous.disabled=position===0;next.disabled=position===steps.length-1;
    document.querySelector('#trace-position').textContent=say(`단계 ${position+1} / ${steps.length}`,`Step ${position+1} / ${steps.length}`);
  }
  previous.addEventListener('click',()=>{position=Math.max(0,position-1);render();});
  next.addEventListener('click',()=>{position=Math.min(steps.length-1,position+1);render();});
  scenario.addEventListener('change',()=>{position=0;render();});
  document.querySelector('#trace-reset').addEventListener('click',()=>{position=0;render();});render();
  const choices=[...document.querySelectorAll('[data-correct]')];
  choices.forEach(button=>button.addEventListener('click',()=>{
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const correct=button.dataset.correct==='true';
    const feedback=document.querySelector('#quiz-feedback');
    feedback.dataset.correct=String(correct);
    feedback.textContent=(correct?say('정답입니다. ','Correct. '):say('다시 생각해 보세요. ','Reconsider. '))+document.querySelector('#quiz-explanation').textContent;
  }));
  const complete=document.querySelector('#lesson-complete');complete.checked=completed.has(slug);
  function saveMessage(ok){document.querySelector('#save-status').textContent=ok?say('진도는 이 브라우저에 저장됩니다.','Progress is stored in this browser.'):say('브라우저 저장소를 사용할 수 없어 이번 화면에서만 유지됩니다.','Storage is unavailable; progress lasts only for this page.');}
  saveMessage(storageAvailable);
  complete.addEventListener('change',()=>{
    if(complete.checked)completed.add(slug);else completed.delete(slug);
    try{localStorage.setItem(key,JSON.stringify([...completed]));saveMessage(true);}catch{saveMessage(false);}
  });
  document.querySelector('#copy-code').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(document.querySelector('#lesson-code').textContent);document.querySelector('#copy-status').textContent=say('복사했습니다.','Copied.');}
    catch{document.querySelector('#copy-status').textContent=say('복사 권한이 없습니다. 코드 블록을 선택해 복사하세요.','Clipboard unavailable; select and copy the code block.');}
  });
  const model=models[slug];
  if(model){
    document.querySelector('#numeric-lab').hidden=false;
    document.querySelector('#model-guide').textContent=guides[model.kind][en?1:0];
    const form=document.querySelector('#model-inputs');
    const fields=model.inputs.map(([name,value,min,max,step=1])=>{
      const label=document.createElement('label');label.textContent=labels[name][en?1:0];
      const input=document.createElement('input');Object.assign(input,{type:'number',name,value:String(value),min:String(min),max:String(max),step:String(step),required:true});
      label.append(input);const hint=document.createElement('small');hint.textContent=`${min} … ${max}`;label.append(hint);form.append(label);return input;
    });
    form.addEventListener('submit',event=>event.preventDefault());
    function calculate(){
      const error=document.querySelector('#model-error'),result=document.querySelector('#model-result');
      result.replaceChildren();
      if(fields.some(input=>!input.validity.valid)){error.textContent=say('각 입력의 허용 범위 안에서 숫자를 입력하세요.','Enter numbers within the allowed ranges.');return;}
      try{
        const rows=simulate(model.kind,Object.fromEntries(fields.map(input=>[input.name,Number(input.value)])));
        error.textContent='';
        const table=document.createElement('table');const caption=document.createElement('caption');caption.textContent=say('모형 계산 결과','Model results');table.append(caption);
        const header=document.createElement('tr');for(const key of Object.keys(rows[0])){const th=document.createElement('th');th.scope='col';th.textContent=resultLabels[key]?.[en?1:0]||key;header.append(th);}const head=document.createElement('thead');head.append(header);table.append(head);
        const states={completed:say('완료','Completed'),race:say('완료·마감 경쟁','Deadline race'),timeout:say('시간 초과','Timeout'),future:say('미래 데이터','Future'),stale:say('오래됨','Stale'),usable:say('사용 가능','Usable')};
        const body=document.createElement('tbody');for(const row of rows){const tr=document.createElement('tr');for(const value of Object.values(row)){const td=document.createElement('td');td.textContent=value===null?'—':typeof value==='number'?String(Number(value.toFixed(4))):typeof value==='boolean'?(value?say('예','Yes'):say('아니오','No')):states[value]||String(value);tr.append(td);}body.append(tr);}table.append(body);result.append(table);
      }catch{error.textContent=say('이 입력은 정의되지 않습니다. 0벡터·잘못된 분 값·0 간격 등을 확인하세요.','Undefined input: check zero vectors, invalid minutes or zero spacing.');}
    }
    form.addEventListener('input',calculate);calculate();
  }
}
