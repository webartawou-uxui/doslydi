// ------------------------------------------------------------ participant: one screen, one step
const DONE = [['yes', 'Так'], ['part', 'Частково'], ['no', 'Ні']];
let P = null;
const fresh = () => ({ uid: 'u' + letters(16), step: -1, who: '', final: '', items: {}, from: 0 });
async function openPerson(id) {
  const trial = params.has('try'); $('#app').innerHTML = `<div class="solo"><div class="sheet"><p class="t2">Відкриваємо тест…</p></div></div>`;
  const r = trial && !fromLink ? await api({ act: 'results', id }) : await ask({ act: 'get', id });
  if (r.error) return $('#app').innerHTML = `<div class="solo"><div class="sheet"><h1 class="h1">${r.error === 'closed' ? 'Тест уже закрито' : r.error === 'none' ? 'Такого тесту немає' : 'Не вдалося відкрити тест'}</h1><p class="lead t2">${r.error === 'closed' ? 'Дякуємо, що завітали. Відповіді більше не збираємо.' : r.error === 'none' ? 'Перевірте посилання або попросіть надіслати його ще раз.' : 'Перевірте інтернет і спробуйте ще раз.'}</p>${r.error === 'net' || r.error === 'server' ? `<div>${btn('primary big', 'Спробувати ще раз', 'p-reload')}</div>` : ''}</div></div>`;
  P = { t: r.test, trial, a: trial ? fresh() : keep.get('draft-' + id, null) || fresh(), state: '' };
  if (!trial && keep.get('sent-' + id, false)) P.state = 'sent';
  document.title = P.t.title || P.t.name; drawPerson();
}
const saveDraft = () => { if (!P.trial) keep.set('draft-' + P.t.id, P.a); };
const stepItem = () => P.t.items[P.a.step], cell = () => { const i = stepItem(); return P.a.items[i.id] = P.a.items[i.id] || { text: '', note: '', done: '', ease: 0, sec: 0, pick: [] }; };
const radios = (l, on, act, cls = 'opts') => `<div class="${cls}" role="radiogroup">${l.map(([v, n]) => `<button class="opt" role="radio" aria-checked="${v === on}" data-act="${act}" data-id="${esc(v)}"><i></i>${esc(n)}</button>`).join('')}</div>`;
const marks = on => `<div class="col g8"><div class="marks" role="radiogroup">${[1, 2, 3, 4, 5].map(n => `<button class="mark" role="radio" aria-checked="${n === on}" data-act="p-ease" data-id="${n}">${n}</button>`).join('')}</div>`;
function drawPerson() {
  const { t, a, state, trial } = P, n = t.items.length, tasks = t.items.filter(i => i.kind === 'task').length;
  const wrap = (body, way = '') => $('#app').innerHTML = `<div class="solo"><header class="bar"><span class="logo">${esc(t.name)}</span>${way}${trial ? '<span class="badge t2">' + icon('eye') + 'Перегляд</span>' : ''}</header><main class="sheet">${body}</main></div>`;
  if (state === 'sent') return wrap(`<span class="ok">${icon('check-circle', 1)}</span><div class="col g12"><h1 class="h0">${trial ? 'Так виглядає кінець тесту' : 'Дякуємо, відповіді надіслано'}</h1><p class="lead t2">${trial ? 'Це був перегляд, тому відповіді не збережено.' : 'Вони допоможуть зробити продукт зручнішим. Сторінку можна закрити.'}</p></div>`);
  if (a.step < 0) return wrap(`<div class="col g12"><h1 class="h0">${esc(t.title)}</h1><p class="lead t2 text">${esc(t.intro)}</p></div>
    <ul class="facts"><li>${icon('list-checks')}<span>${many(n, 'крок', 'кроки', 'кроків')}, приблизно ${many(Math.max(2, tasks * 2 + Math.ceil((n - tasks) / 2)), 'хвилина', 'хвилини', 'хвилин')}</span></li>${web(t.link) && tasks ? `<li>${icon('arrow-square-out')}<span>Проєкт відкриється в новій вкладці. Після завдання поверніться сюди</span></li>` : ''}<li>${icon('lock-simple')}<span>Зберігаємо відповіді, час на завданнях і тип пристрою${t.askName ? '. Ім’я можна не вказувати' : '. Імені не питаємо'}</span></li></ul>
    ${t.askName ? `<label class="field"><span>Як вас звати? <i>Необов’язково</i></span><input class="input" data-in="who" maxlength="60" value="${esc(a.who)}"></label>` : ''}
    <div>${btn('primary big', 'Почати', 'p-start')}</div>`);
  const way = `<div class="way" role="img" aria-label="Крок ${Math.min(a.step + 1, n + 1)}">${Array.from({ length: n + (t.final ? 1 : 0) }, (_, i) => `<i class="${i <= a.step ? 'on' : ''}"></i>`).join('')}</div>`;
  const last = a.step >= n - (t.final ? 0 : 1), foot = `${state === 'fail' ? `<div class="note"><span class="err">${icon('warning-circle', 1)}</span><p class="f">Не вдалося надіслати. Відповіді збережено тут, спробуйте ще раз або скопіюйте їх і надішліть повідомленням.</p>${btn('secondary', 'Скопіювати відповіді', 'p-copy', '', 'copy')}</div>` : ''}<div class="row between g8">${btn('ghost big', 'Назад', 'p-back')}<button class="btn primary big" data-act="p-next" ${state === 'wait' ? 'disabled' : ''}>${last ? state === 'wait' ? 'Надсилаємо…' : state === 'fail' ? 'Надіслати ще раз' : 'Надіслати' : 'Далі'}</button></div>`;
  if (a.step >= n) return wrap(`<div class="col g8"><p class="t2">Наостанок</p><h1 class="h1">${esc(t.final)}</h1></div><label class="field"><span>Ваша думка <i>Необов’язково</i></span><textarea class="input" data-in="final" maxlength="1000">${esc(a.final)}</textarea></label>${foot}`, way);
  const i = stepItem(), x = cell(), url = web(t.link), head = `<div class="col g8"><p class="t2">${i.kind === 'task' ? 'Завдання' : 'Питання'} ${a.step + 1} з ${n}</p><h1 class="h1 text">${esc(i.title)}</h1></div>`;
  if (i.kind === 'task') return wrap(`${head}${url ? `<div><a class="btn secondary big" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon('arrow-square-out')}Відкрити проєкт</a></div>` : ''}
    <div class="field"><span>Вийшло?</span>${radios(DONE, x.done, 'p-done', 'trio')}</div>
    <label class="field"><span>Що знайшли або зробили? <i>Необов’язково</i></span><textarea class="input" data-in="text" maxlength="1000">${esc(x.text)}</textarea></label>
    <div class="field"><span>Наскільки це було легко?</span>${marks(x.ease)}<div class="row between small t2"><span>Дуже важко</span><span>Дуже легко</span></div></div></div>
    <label class="field"><span>Де було незрозуміло? <i>Необов’язково</i></span><textarea class="input" data-in="note" maxlength="1000">${esc(x.note)}</textarea></label>${foot}`, way);
  const body = i.kind === 'scale' ? `${marks(x.ease)}<div class="row between small t2"><span>${esc(i.low || 'Зовсім ні')}</span><span>${esc(i.high || 'Дуже')}</span></div></div>`
    : i.kind === 'choice' ? i.multi ? `<div class="opts">${i.options.map(o => `<button class="opt many" role="checkbox" aria-checked="${x.pick.includes(o)}" data-act="p-many" data-id="${esc(o)}"><i>${icon('check')}</i>${esc(o)}</button>`).join('')}</div>` : radios(i.options.map(o => [o, o]), x.pick[0], 'p-pick')
      : `<textarea class="input" data-in="text" maxlength="1000" aria-label="Відповідь">${esc(x.text)}</textarea>`;
  wrap(head + body + foot, way);
}
const filled = () => { const i = stepItem(), x = cell(); return i.kind === 'task' ? x.done && x.ease : i.kind === 'scale' ? x.ease : i.kind === 'choice' ? x.pick.length : x.text.trim(); };
const stamp = () => { const i = stepItem(); if (i && i.kind === 'task' && P.a.from) cell().sec += (Date.now() - P.a.from) / 1000; P.a.from = Date.now(); };
const move = by => { stamp(); P.a.step += by; P.a.from = Date.now(); P.state = ''; $('#toast').textContent = ''; saveDraft(); drawPerson(); scrollTo(0, 0); };
const device = () => innerWidth <= 720 ? 'Телефон' : innerWidth <= 1100 && matchMedia('(pointer: coarse)').matches ? 'Планшет' : 'Комп’ютер';
async function sendPerson() {
  if (P.state === 'wait') return;
  stamp(); if (P.trial) { P.state = 'sent'; return drawPerson(); }
  P.state = 'wait'; saveDraft(); drawPerson();
  const { step, from, ...a } = P.a, r = await ask({ act: 'send', id: P.t.id, answer: { ...a, device: device() } });
  if (r.ok) { P.state = 'sent'; keep.set('sent-' + P.t.id, true); keep.drop('draft-' + P.t.id); scrollTo(0, 0); } else P.state = 'fail';
  drawPerson();
}
const inWords = () => [P.t.name + ': ' + P.t.title].concat(P.a.who ? ['Ім’я: ' + P.a.who] : [], P.t.items.map((i, n) => { const x = P.a.items[i.id] || { pick: [] }; return `${n + 1}. ${i.title}\n` + (i.kind === 'choice' ? x.pick.join(', ') : i.kind === 'scale' ? x.ease : i.kind === 'text' ? x.text : [`Вийшло: ${(DONE.find(d => d[0] === x.done) || [])[1] || ''}`, `Легкість: ${x.ease}`, `Час: ${Math.round(x.sec)} с`, x.text, x.note && 'Незрозуміло: ' + x.note].filter(Boolean).join('\n')); }), P.a.final ? ['Наостанок: ' + P.a.final] : []).join('\n\n');
const DO_PERSON = {
  'p-reload': () => location.reload(), 'p-start': () => move(1), 'p-back': () => move(-1), 'p-copy': () => copy(inWords(), 'Відповіді скопійовано'),
  'p-next'() { if (stepItem() && !filled()) return toast(stepItem().kind === 'task' ? 'Позначте, чи вийшло і наскільки було легко' : 'Дайте відповідь, щоб іти далі', 1); if (P.a.step >= P.t.items.length - (P.t.final ? 0 : 1)) sendPerson(); else move(1); },
  'p-done': id => pickP(x => x.done = id), 'p-ease': id => pickP(x => x.ease = +id), 'p-pick': id => pickP(x => x.pick = [id]), 'p-many': id => pickP(x => x.pick = x.pick.includes(id) ? x.pick.filter(o => o !== id) : [...x.pick, id])
};
const pickP = f => { f(cell()); saveDraft(); drawPerson(); };
function typePerson(el) { const k = el.dataset.in; if (k === 'who' || k === 'final') P.a[k] = el.value; else cell()[k] = el.value; saveDraft(); }
