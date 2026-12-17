(() => {
  const lesson = document.querySelector('[data-algorithm-lesson]');
  if (!lesson) return;
  const en = document.documentElement.lang === 'en';
  const $ = (id) => document.getElementById(id);
  let values = [8, 3, 6, 3, 9], target = 3, index = -1, done = false, found = false, timer = null;
  const text = (ko, english) => en ? english : ko;
  function pause() {
    clearInterval(timer); timer = null;
    $('auto-search').textContent = text('자동 재생', 'Auto play');
    $('auto-search').setAttribute('aria-pressed', 'false');
  }
  function render() {
    $('search-cells').replaceChildren(...values.map((value, i) => {
      const cell = document.createElement('div'); cell.className = 'algo-cell';
      cell.dataset.state = found && i === index ? 'found' : i <= index ? 'checked' : 'unchecked';
      const number = document.createElement('strong'); number.textContent = value;
      const label = document.createElement('small'); label.textContent = `index ${i}`;
      cell.append(number, label);
      cell.setAttribute('aria-label', text(`인덱스 ${i}, 값 ${value}, `, `Index ${i}, value ${value}, `) + text({found:'발견',checked:'확인함',unchecked:'비교 전'}[cell.dataset.state],cell.dataset.state));
      return cell;
    }));
    $('comparison-count').textContent = index + 1;
    $('current-index').textContent = index < 0 ? '—' : index;
    $('search-result').textContent = done ? (found ? index : -1) : '—';
    $('search-phase').textContent = done ? (found ? 'FOUND' : 'NOT FOUND') : index < 0 ? 'READY' : 'SEARCHING';
    $('step-search').disabled = done; $('auto-search').disabled = done;
  }
  function reset() {
    pause(); index = -1; done = false; found = false;
    $('search-log').replaceChildren();
    $('search-message').textContent = text(`찾을 값은 ${target}. 첫 번째 비교를 시작해 보세요.`, `Target: ${target}. Start the first comparison.`);
    render();
  }
  function step() {
    if (done) return;
    index++;
    found = values[index] === target;
    done = found || index === values.length - 1;
    const comparison = `[${index}] ${values[index]} ${found ? '=' : '≠'} ${target}`;
    const entry = document.createElement('li'); entry.textContent = comparison; $('search-log').append(entry);
    $('search-message').textContent = comparison + ' · ' + (found
      ? text(`발견! 첫 번째 일치 인덱스 ${index}를 반환하고 멈춥니다.`, `Found! Return the first matching index ${index} and stop.`)
      : done ? text('모든 원소를 확인했습니다. 값이 없으므로 -1을 반환합니다.', 'Every element checked. Return -1: no match.')
      : text('일치하지 않아요. 다음 칸을 확인합니다.', 'No match. Check the next box.'));
    if (done) pause(); render();
  }
  $('search-inputs').addEventListener('submit', (event) => {
    event.preventDefault();
    const items = $('array-input').value.split(',').map(v => v.trim());
    const rawTarget = $('target-input').value.trim();
    const valid = v => /^-?\d+$/.test(v) && Number(v) >= -999 && Number(v) <= 999;
    if (items.length > 12 || !items.every(valid) || !valid(rawTarget)) {
      pause(); $('input-error').textContent = text('배열에는 정수 1~12개, 찾을 값에는 정수 1개를 입력하세요. 범위는 -999~999입니다.', 'Enter 1–12 array integers and one target integer, all from -999 to 999.'); return;
    }
    $('input-error').textContent = ''; values = items.map(Number); target = Number(rawTarget); reset();
  });
  $('step-search').addEventListener('click', () => { pause(); step(); });
  $('reset-search').addEventListener('click', () => { $('input-error').textContent = ''; reset(); });
  $('auto-search').addEventListener('click', () => {
    if (timer) { pause(); return; }
    step();
    if (!done) {
      timer = setInterval(step, 850);
      $('auto-search').textContent = text('일시 정지', 'Pause'); $('auto-search').setAttribute('aria-pressed', 'true');
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  $('size-slider').addEventListener('input', (event) => {
    const n = Number(event.target.value);
    $('size-output').textContent = n; $('linear-cost').textContent = n; $('square-cost').textContent = n * n;
    $('linear-bar').style.width = `${n / 4096 * 100}%`; $('square-bar').style.width = `${n * n / 4096 * 100}%`;
  });
  const quizzes = [...lesson.querySelectorAll('.algo-quiz')];
  const correct = new Set();
  function progress() { $('quiz-progress').textContent = text(`이해도 확인: ${correct.size} / ${quizzes.length} 문제 정답`, `Knowledge check: ${correct.size} / ${quizzes.length} correct`); }
  quizzes.forEach((quiz, i) => quiz.querySelectorAll('[data-choice]').forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      quiz.querySelectorAll('[data-choice]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      const passed = button.dataset.choice === quiz.dataset.answer;
      if (passed) correct.add(i); else correct.delete(i);
      const feedback = quiz.querySelector('.algo-feedback'); feedback.dataset.correct = passed;
      feedback.textContent = passed ? text('정답입니다! 해설에서 이유를 확인하세요.', 'Correct! Open the explanation to check your reasoning.') : text('다시 생각해 보세요. 실습에서 재현하거나 힌트가 되는 해설을 읽어보세요.', 'Try again. Reproduce it in the lab or read the explanation for a hint.');
      progress();
    });
  }));
  reset(); progress();
})();
