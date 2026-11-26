(() => {
  'use strict';

  const panel = document.getElementById('saathiQuiz');
  const view = panel.closest('#quiz');
  const storageKey = 'odia-smart-lab.saathi-quizzes.v1';
  const sample = {
    title: 'ଓଡ଼ିଆ ଅକ୍ଷର ଓ ସଂଖ୍ୟା · Letters and numbers',
    questions: [
      { prompt: '“ଆ” ଧ୍ୱନି ପାଇଁ କେଉଁ ଅକ୍ଷରଟି ବ୍ୟବହାର ହୁଏ?', choices: ['ଅ', 'ଆ', 'ଇ', 'ଈ'], correct: [1], type: 'single', seconds: 20 },
      { prompt: 'ତିନି ସଂଖ୍ୟାକୁ କେଉଁ ଅଙ୍କଟି ଦର୍ଶାଏ?', choices: ['୧', '୨', '୩', '୪'], correct: [2], type: 'single', seconds: 20 },
      { prompt: 'କେଉଁଗୁଡ଼ିକ ସ୍ୱରବର୍ଣ୍ଣ? ସବୁ ସଠିକ୍ ଉତ୍ତର ବାଛ।', choices: ['ଅ', 'କ', 'ଇ', 'ଗ'], correct: [0, 2], type: 'multi', seconds: 25 },
      { prompt: 'ଓଡ଼ିଆ ଅଙ୍କ “୫”ର ଅର୍ଥ ପାଞ୍ଚ।', choices: ['ସତ୍ୟ', 'ମିଥ୍ୟା'], correct: [0], type: 'boolean', seconds: 15 }
    ]
  };
  const questionTypes = {
    single: ['Quiz', 'One correct answer', '1'],
    boolean: ['True / False', 'Choose between two statements', 'T/F'],
    multi: ['Multi-select', 'Choose every correct option', '✓✓'],
    written: ['Type answer', 'Enter a short answer', 'Aa'],
    order: ['Puzzle', 'Put the items in the correct order', '↕']
  };
  const typeNames = Object.fromEntries(Object.entries(questionTypes).map(([key, [name]]) => [key, name]));
  let saved = [];
  try {
    const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(local)) saved = local;
  } catch { /* The sample is available when local storage is unavailable. */ }

  panel.innerHTML = '<div class="sq-shell">'
    + '<div class="sq-header"><div><h1>Classroom Quiz</h1><p lang="or">ଶ୍ରେଣୀ କୁଇଜ୍</p></div><button type="button" data-sq="board">Back to board</button></div>'
    + '<div class="sq-content"></div></div>';
  const content = panel.querySelector('.sq-content');
  panel.querySelector('[data-sq="board"]').onclick = () => document.querySelector('#saathiMenu [data-tab="whiteboard"]').click();

  let quizScreen = 'home';
  let session;
  let interval;
  let deadline;
  let msLeft;
  function button(label, action, primary = false) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.onclick = action;
    if (primary) control.className = 'sq-primary';
    return control;
  }
  function line(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function stopClock() {
    clearInterval(interval);
    interval = null;
  }
  function showHome() {
    quizScreen = 'home';
    stopClock();
    session = null;
    content.innerHTML = '<div class="sq-home-brand"><svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#5b1748" d="M2 12 24 2l22 10-22 10zM10 19v9c0 7 28 7 28 0v-9l-14 7z"/><path stroke="#f5b500" stroke-width="3" d="M42 14v13"/><circle cx="42" cy="30" r="3" fill="#f5b500"/></svg><span>Odia Smart Lab</span></div><div class="sq-home-heading"><h2 lang="or">ସାଥୀ Quiz</h2><p>Learn together, play together</p></div><div class="sq-home-cards"></div><div class="sq-actions sq-entry-links"></div>';
    const cards=content.querySelector('.sq-home-cards');
    const card=(title,description,icon,action,kind)=>{const b=document.createElement('button');b.type='button';b.className='sq-home-card sq-home-'+kind;b.innerHTML='<span class="sq-home-icon" aria-hidden="true">'+icon+'</span><span class="sq-home-copy"><strong></strong><small></small></span>';b.querySelector('strong').textContent=title;b.querySelector('small').textContent=description;b.onclick=action;cards.append(b)};
    card('Play in class','One smart board','<svg viewBox="0 0 120 90"><rect x="12" y="7" width="96" height="58" rx="7" fill="#ad6ac0" stroke="#5b1748" stroke-width="5"/><path d="M52 22v25l20-12z" fill="white"/><circle cx="25" cy="69" r="10" fill="#5b1748" stroke="white" stroke-width="3"/><circle cx="60" cy="69" r="10" fill="#5b1748" stroke="white" stroke-width="3"/><circle cx="95" cy="69" r="10" fill="#5b1748" stroke="white" stroke-width="3"/><path d="M8 89c0-12 7-17 17-17s17 5 17 17" fill="#076bdd"/><path d="M43 89c0-12 7-17 17-17s17 5 17 17" fill="#ffbc00"/><path d="M78 89c0-12 7-17 17-17s17 5 17 17" fill="#24a540"/></svg>',showLibrary,'play');
    card('Create quiz','Make your questions','<svg viewBox="0 0 120 90"><rect x="15" y="5" width="77" height="78" rx="8" fill="#fff" stroke="#6c174e" stroke-width="4"/><path d="m26 24 5 5 9-10M26 48l5 5 9-10" fill="none" stroke="#22a947" stroke-width="5" stroke-linecap="round"/><path d="M49 24h28M49 48h20M49 58h17" stroke="#b5a5af" stroke-width="5" stroke-linecap="round"/><path d="m72 74 20-30 12 8-20 30-15 3z" fill="#ffbd09" stroke="#6c174e" stroke-width="4" stroke-linejoin="round"/><path d="m92 44 4-6q4-5 9-1l4 3q4 3 1 8l-5 5z" fill="#ef4051" stroke="#6c174e" stroke-width="4"/></svg>',()=>showEditor(-1),'create');
    card('My quizzes','Saved on this device','<svg viewBox="0 0 120 90"><path d="M10 24q0-8 8-8h30l8 8h45q8 0 8 8v42q0 8-8 8H18q-8 0-8-8z" fill="#75c8fa" stroke="#34236f" stroke-width="4"/><path d="M12 42q1-7 9-7h84q7 0 5 8l-7 32q-1 7-9 7H19q-8 0-7-8z" fill="#0858c7"/><path d="m61 43 5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="white"/></svg>',showLibrary,'library');
    content.querySelector('.sq-entry-links').append(button('Join with quiz code',showJoin));

  }

  function readQuizCode(value) {
    const code = value.trim();
    if (code.length > 240000 || !/^OSL1\.[0-9A-Za-z+/]+=*$/.test(code)) throw new Error('Invalid format');
    const bytes = Uint8Array.from(atob(code.slice(5)), char => char.charCodeAt(0));
    const deck = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const validText = (value, max) => typeof value === 'string' && value.trim() && value.length <= max;
    if (!deck || !validText(deck.title, 120) || !Array.isArray(deck.questions) ||
        deck.questions.length < 1 || deck.questions.length > 50) throw new Error('Invalid quiz');
    for (const item of deck.questions) {
      if (!item || !Object.prototype.hasOwnProperty.call(typeNames, item.type) || !validText(item.prompt, 240) ||
          !Number.isInteger(item.seconds) || item.seconds < 5 || item.seconds > 180 ||
          !Array.isArray(item.choices) || item.choices.length < (item.type === 'written' ? 1 : 2) || item.choices.length > 4 ||
          item.choices.some(choice => !validText(choice, 100)) ||
          new Set(item.choices).size !== item.choices.length ||
          (item.type === 'boolean' && item.choices.length !== 2) ||
          !Array.isArray(item.correct) || !item.correct.length ||
          new Set(item.correct).size !== item.correct.length ||
          (['single', 'boolean'].includes(item.type) && item.correct.length !== 1) ||
          (['written', 'order'].includes(item.type) && (item.correct.length !== item.choices.length || item.correct.some((value, index) => value !== index))) ||
          item.correct.some(index => !Number.isInteger(index) || index < 0 || index >= item.choices.length)) {
        throw new Error('Invalid question');
      }
    }
    return deck;
  }

  function showJoin() {
    quizScreen = 'join';
    content.innerHTML = '<form class="sq-editor sq-code-panel"><h2>Join a quiz</h2>'
      + '<label>Teacher’s quiz code<textarea rows="3" maxlength="240000" required placeholder="Paste quiz code"></textarea></label>'
      + '<p class="sq-muted">Play at your own pace on this device.</p><p role="status" class="sq-muted"></p><div class="sq-actions"></div></form>';
    const form = content.querySelector('form');
    const play = button('Join quiz', null, true);
    play.type = 'submit';
    form.querySelector('.sq-actions').append(play, button('Quiz home', showHome));
    form.onsubmit = event => {
      event.preventDefault();
      let deck;
      try { deck = readQuizCode(form.querySelector('textarea').value); }
      catch { form.querySelector('[role="status"]').textContent = 'Enter a complete Smart Lab quiz code.'; return; }
      start(deck, 'timed');
    };
  }

  function showShare(deck) {
    quizScreen = 'share';
    content.innerHTML = '<div class="sq-editor sq-code-panel"><h2>Share quiz code</h2><p>Share this code to play independently on another device. This is not a live session.</p>'
      + '<label>Quiz code<textarea rows="4" readonly></textarea></label><p role="status" class="sq-muted"></p><div class="sq-actions"></div></div>';
    const code = content.querySelector('textarea');
    const bytes = new TextEncoder().encode(JSON.stringify(deck));
    code.value = 'OSL1.' + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
    const status = content.querySelector('[role="status"]');
    content.querySelector('.sq-actions').append(button('Copy code', () => {
      code.focus();
      code.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
        status.textContent = 'Quiz code copied.';
      } catch { status.textContent = 'Quiz code selected. Use your device’s Copy action.'; }
    }, true), button('Back to quizzes', showLibrary));
  }


  function showLibrary() {
    quizScreen = 'library';
    stopClock();
    session = null;
    content.innerHTML = '<div class="sq-home-brand"><svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#5b1748" d="M2 12 24 2l22 10-22 10zM10 19v9c0 7 28 7 28 0v-9l-14 7z"/><path stroke="#f5b500" stroke-width="3" d="M42 14v13"/><circle cx="42" cy="30" r="3" fill="#f5b500"/></svg><span>Odia Smart Lab</span></div><div class="sq-setup"><div class="sq-home-heading"><h2>Choose a quiz</h2></div><div class="sq-deck-list" role="group" aria-label="Available quizzes"></div><div class="sq-mode-row" role="group" aria-label="Play mode"><strong>Play mode</strong></div><div class="sq-setup-actions"></div></div>';
    const decks = [sample, ...saved];
    let selected = 0;
    let mode = 'accuracy';
    const list = content.querySelector('.sq-deck-list');
    const edit = button('Edit quiz', () => showEditor(selected - 1));
    decks.forEach((deck, index) => {
      const card = button('', () => {
        selected = index;
        list.querySelectorAll('[data-deck]').forEach(item => item.setAttribute('aria-pressed', String(Number(item.dataset.deck) === index)));
        edit.hidden = index === 0;
      });
      card.dataset.deck = index;
      card.className = 'sq-deck-card';
      card.setAttribute('aria-pressed', String(index === 0));
      const art = line('span', index === 0 ? 'ଅ' : '★', 'sq-deck-art');
      art.setAttribute('aria-hidden', 'true');
      card.append(art, line('strong', deck.title), line('small', deck.questions.length + ' questions'));
      list.append(card);
    });
    const create = button('', () => showEditor(-1));
    create.className = 'sq-deck-card sq-new-deck';
    create.append(line('span', '+', 'sq-deck-art'), line('strong', 'Create quiz'));
    list.append(create);
    const modes = content.querySelector('.sq-mode-row');
    for (const [key, label] of [['accuracy','No timer'], ['timed','Timed']]) {
      const choice = button(label, () => {
        mode = key;
        modes.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
      });
      choice.setAttribute('aria-pressed', String(mode === key));
      modes.append(choice);
    }
    edit.hidden = true;
    content.querySelector('.sq-setup-actions').append(button('Share code', () => showShare(decks[selected])), edit, button('Start quiz  →', () => start(decks[selected], mode), true));
  }

  function questionTypeIcon(type, fallback) {
    const badge = line('span', fallback, 'sq-type-icon');
    badge.setAttribute('aria-hidden', 'true');
    const paths = {
      single: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M12 7h9m-9 10h6"/>',
      boolean: '<path d="m2 10 3 3 6-7m3 6 7 7m0-7-7 7"/>',
      multi: '<path d="m2 6 2 2 4-4m-6 12 2 2 4-4m4-7h9m-9 10h9"/>',
      written: '<path d="m5 15 12-12 4 4L9 19l-6 2zM14 6l4 4"/>',
      order: '<path d="M4 4v16m-3-3 3 3 3-3M11 5h4m-4 7h7m-7 7h10"/>'
    };
    if (paths[type]) badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths[type] + '</svg>';
    return badge;
  }
  function chooseQuestionType(select, current, compact = false) {
    const dialog=document.createElement('dialog');dialog.className=compact ? 'sq-type-picker sq-compact-picker' : 'sq-type-picker';dialog.setAttribute('aria-labelledby','sq-types-title');
    dialog.innerHTML='<div class="sq-picker-head"><div class="sq-picker-brand">ସାଥୀ Quiz <span>· Create Quiz</span></div><button type="button" class="sq-picker-close" aria-label="Close question types">×</button></div><div class="sq-picker-title"><h2 id="sq-types-title">Choose question type</h2><p>Select how students will answer</p></div><div class="sq-type-pages" aria-label="Question type pages"></div><div class="sq-type-dots" role="group" aria-label="Question type pages"></div>';
    const pages=dialog.querySelector('.sq-type-pages'),dots=dialog.querySelector('.sq-type-dots');
    const choices=[['single','Multiple choice','Choose one correct answer','◉'],['boolean','True or false','Decide if a statement is true','✓'],['multi','Multiple answers','Choose all correct answers','☑'],['written','Type answer','Write a short answer','Aa'],['order','Put in order','Arrange in the correct order','↕'],[null,'Picture quiz','Answer using a picture','▧'],[null,'Poll','Share an opinion','▥'],[null,'Match pairs','Match related items','⇄'],[null,'Fill in the blank','Complete a missing word','✎'],[null,'Word cloud','Collect short ideas','☁'],[null,'Audio question','Listen and answer','♪'],[null,'Open response','Share an explanation','✦']];
    const pageSize=8;let index=0;const pageNodes=[];
    for(let offset=0;offset<choices.length;offset+=pageSize){const grid=document.createElement('div');grid.className='sq-type-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Question types page '+(pageNodes.length+1));
      for(const [key,name,detail,icon] of choices.slice(offset,offset+pageSize)){const tile=button('',()=>{if(!key)return;dialog.close();select(key)});tile.className='sq-type-tile';tile.setAttribute('aria-label',name+'. '+detail+(key?'':'. Coming soon'));if(!key)tile.disabled=true;if(key===current)tile.dataset.current='true';tile.append(questionTypeIcon(key, icon),line('strong',name),line('span',key?detail:'Coming soon','sq-type-detail'));grid.append(tile)}
      pages.append(grid);pageNodes.push(grid);
    }
    const indicators=pageNodes.map((_,i)=>{const dot=button('',()=>pages.scrollTo({left:i*pages.clientWidth,behavior:'smooth'}));dot.className='sq-type-dot';dot.setAttribute('aria-label','Go to page '+(i+1)+' of '+pageNodes.length);dots.append(dot);return dot});
    function update(){index=pages.clientWidth?Math.max(0,Math.min(pageNodes.length-1,Math.round(pages.scrollLeft/pages.clientWidth))):0;indicators.forEach((dot,i)=>{dot.setAttribute('aria-pressed',String(i===index));if(i===index)dot.setAttribute('aria-current','page');else dot.removeAttribute('aria-current')})}
    pages.addEventListener('scroll',update,{passive:true});dialog.querySelector('.sq-picker-close').onclick=()=>dialog.close();dialog.addEventListener('keydown',event=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();let next=Math.max(0,Math.min(pageNodes.length-1,index+(event.key==='ArrowRight'?1:-1)));pages.scrollTo({left:next*pages.clientWidth,behavior:'smooth'})});
    panel.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();update();
  }
  function editorQuestion(deckForm, item, chosenType = 'single') {
    const row = document.createElement('fieldset');
    row.className = 'sq-edit-question';
    row.innerHTML = '<legend>Question</legend><label>Question text<input class="sq-prompt" placeholder="What would you like to ask?" required maxlength="240"></label>'
      + '<div class="sq-editor-options"><div class="sq-type-field"><span>Question type</span></div>'
      + '<label>Time limit (seconds)<input class="sq-seconds" type="number" min="5" max="180" required></label></div>'
      + '<div class="sq-editor-choices"></div>';
    row.querySelector('.sq-prompt').value = item?.prompt || '';
    let type = item?.type || chosenType;
    const changeType = button(typeNames[type], () => chooseQuestionType(key => {
      if (type === key) return;
      type = key;
      resetType();
    }, type));
    changeType.setAttribute('aria-label', 'Change question type. ' + typeNames[type]);
    row.querySelector('.sq-type-field').append(changeType);
    row.querySelector('.sq-seconds').value = item?.seconds || 20;
    const choices = row.querySelector('.sq-editor-choices');
    for (let index = 0; index < 4; index++) {
      const option = document.createElement('div');
      option.className = 'sq-edit-choice';
      const label = document.createElement('label');
      label.append(line('span', '', 'sq-option-label'));
      const input = document.createElement('input');
      input.maxLength = 100;
      input.value = item?.choices[index] || '';
      label.append(input);
      const mark = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = item?.correct.includes(index) || false;
      check.onchange = () => {
        if (type !== 'multi' && check.checked) {
          choices.querySelectorAll('input[type="checkbox"]').forEach(other => { if (other !== check) other.checked = false; });
        }
      };
      check.setAttribute('aria-label', 'Mark option ' + String.fromCharCode(65 + index) + ' correct');
      mark.title = check.getAttribute('aria-label');
      mark.append(check, line('span', '✓'));
      option.append(label, mark);
      choices.append(option);
    }
    const options = [...choices.children];
    function resetType() {
      row.dataset.type = type;
      choices.dataset.hint = type === 'order' ? 'Enter answers in the correct order' : type === 'written' ? 'Accepted answers' : 'Tick the correct ' + (type === 'multi' ? 'answers' : 'answer');
      changeType.textContent = (type === 'single' ? 'Multiple choice' : typeNames[type]) + '  ▾';
      changeType.setAttribute('aria-label', 'Change question type. ' + typeNames[type]);
      const boolean = type === 'boolean';
      options.forEach((option, index) => {
        option.hidden = boolean && index > 1;
        const answer = option.querySelector('input');
        option.lastElementChild.hidden = type === 'written' || type === 'order';
        option.querySelector('.sq-option-label').textContent = type === 'written' ? 'Accepted answer ' + (index + 1)
          : type === 'order' ? 'Correct position ' + (index + 1) : 'Option ' + String.fromCharCode(65 + index);
        if (boolean && index < 2 && !answer.value.trim()) answer.value = ['True', 'False'][index];
      });
      if (type !== 'multi') {
        const checked = options.filter(option => !option.hidden && option.querySelector('input[type="checkbox"]').checked);
        checked.slice(1).forEach(option => { option.querySelector('input[type="checkbox"]').checked = false; });
      }
    }
    resetType();
    deckForm.append(row);
    return row;
  }

  function showEditor(savedIndex) {
    quizScreen = 'editor';
    const existing = saved[savedIndex];
    content.innerHTML = '<form class="sq-editor sq-studio"><h2>' + (existing ? 'Edit quiz' : 'Create quiz') + '</h2>'
      + '<label>Quiz title<input class="sq-title" placeholder="Name your quiz" maxlength="120" required></label><div class="sq-deck-form"></div>'
      + '<p role="status" class="sq-muted"></p><div class="sq-actions"></div></form>';
    const form = content.querySelector('form');
    form.querySelector('.sq-title').value = existing?.title || '';
    const questions = form.querySelector('.sq-deck-form');
    const nav = document.createElement('div');
    nav.className = 'sq-editor-nav';
    questions.before(nav);
    let current = 0;
    const prev = button('‹', () => display(current - 1));
    const next = button('›', () => display(current + 1));
    prev.setAttribute('aria-label', 'Previous question');
    next.setAttribute('aria-label', 'Next question');
    const count = line('strong', '');
    const repeat = button('+', () => addQuestion(questions.children[current].dataset.type));
    repeat.className = 'sq-repeat';
    repeat.title = 'Add another question of this type';
    repeat.setAttribute('aria-label', repeat.title);
    const remove = button('Remove', () => {
      questions.children[current].remove();
      display(Math.min(current, questions.children.length - 1));
    });
    remove.setAttribute('aria-label', 'Remove current question');
    const section = button('Answers →', () => setSection(form.dataset.section !== 'answers'));
    section.className = 'sq-edit-section';
    function setSection(answers) {
      form.dataset.section = answers ? 'answers' : 'question';
      section.textContent = answers ? '← Question' : 'Answers →';
    }
    function display(index) {
      current = index;
      Array.from(questions.children).forEach((row, i) => { row.hidden = i !== current; });
      count.textContent = 'Question ' + (questions.children.length ? current + 1 : 0) + ' / ' + questions.children.length;
      prev.disabled = current <= 0;
      next.disabled = current >= questions.children.length - 1;
      remove.disabled = questions.children.length <= 1;
      repeat.disabled = !questions.children.length || questions.children.length >= 50;
      section.disabled = !questions.children.length;
      setSection(false);
    }
    nav.append(prev, count, next, repeat, remove, section);
    function addQuestion(type) {
      editorQuestion(questions, null, type);
      display(questions.children.length - 1);
    }
    existing?.questions.forEach(item => editorQuestion(questions, item));
    display(0);
    if (!existing) chooseQuestionType(addQuestion);
    form.noValidate = true;
    const save = button('Save quiz', () => {}, true);
    save.type = 'submit';
    form.querySelector('.sq-actions').append(save, button('Add question', () => {
      if (questions.children.length < 50) chooseQuestionType(addQuestion, null, true);
      else form.querySelector('[role="status"]').textContent = 'A quiz can have up to 50 questions.';
    }));
    form.onsubmit = event => {
      event.preventDefault();
      const status = form.querySelector('[role="status"]');
      const title = form.querySelector('.sq-title').value.trim();
      if (!title) {
        setSection(false);
        form.querySelector('.sq-title').focus();
        status.textContent = 'Enter a quiz title.';
        return;
      }
      const deck = { title, questions: [] };
      if (!questions.children.length) { status.textContent = 'Add at least one question.'; return; }
      for (const row of questions.children) {
        const prompt = row.querySelector('.sq-prompt').value.trim();
        const type = row.dataset.type;
        const seconds = Number(row.querySelector('.sq-seconds').value);
        const item = { prompt, type, seconds, choices: [], correct: [] };
        for (const option of row.querySelectorAll('.sq-edit-choice:not([hidden])')) {
          const [input, check] = option.querySelectorAll('input');
          const value = input.value.trim();
          if (!value) continue;
          if (check.checked || type === 'written' || type === 'order') item.correct.push(item.choices.length);
          item.choices.push(value);
        }
        if (!row.querySelector(".sq-seconds").validity.valid || !prompt || item.choices.length < (type === 'written' ? 1 : 2) || new Set(item.choices).size !== item.choices.length || !item.correct.length) {
          display(Array.from(questions.children).indexOf(row));
          setSection(Boolean(prompt) && row.querySelector('.sq-seconds').validity.valid);
          status.textContent = 'Complete the title, question text and correct answers. Quiz and Puzzle need at least two distinct options.';
          return;
        }
        deck.questions.push(item);
      }
      const updated = [...saved];
      if (existing) updated[savedIndex] = deck;
      else updated.push(deck);
      try { localStorage.setItem(storageKey, JSON.stringify(updated)); }
      catch { status.textContent = 'Could not save this quiz on this device. Your editor is still open.'; return; }
      saved = updated;
      showLibrary();
      content.querySelectorAll('[data-deck]')[existing ? savedIndex + 1 : saved.length].click();
    };
  }

  function start(deck, mode) {
    session = { deck, mode, index: 0, score: 0, answers: [], selected: new Set(), locked: false };
    showQuestion();
  }
  function tick() {
    if (!session || session.locked) return;
    msLeft = Math.max(0, deadline - Date.now());
    const timer = content.querySelector('.sq-time');
    const label = Math.ceil(msLeft / 1000) + 's';
    if (timer.textContent !== label) timer.textContent = label;
    if (!msLeft) submit(true);
  }
  function startClock() {
    deadline = Date.now() + msLeft;
    interval = setInterval(tick, 150);
    tick();
  }
  function showQuestion() {
    quizScreen = 'question';
    stopClock();
    session.selected.clear();
    session.typed = '';
    session.locked = false;
    const { deck, index, score, mode } = session;
    const item = deck.questions[index];
    content.innerHTML = '<div class="sq-round"><div class="sq-meta"></div><progress class="sq-progress" aria-label="Quiz progress"></progress>'
      + '<div class="sq-question"></div><div class="sq-answer-grid"></div><p role="status" class="sq-feedback"></p><div class="sq-actions"></div></div>';
    const meta = content.querySelector('.sq-meta');
    meta.append(line('span', (index + 1) + ' / ' + deck.questions.length), line('span', 'Points ' + score));
    if (mode === 'timed') meta.append(line('span', '', 'sq-time'));
    const progress = content.querySelector('progress');
    progress.max = deck.questions.length;
    progress.value = index + 1;
    content.querySelector('.sq-question').append(line('p', typeNames[item.type], 'sq-muted'), line('h2', item.prompt));
    const actions = content.querySelector('.sq-actions');
    const send = button('Submit answer', () => submit(false), true);
    send.disabled = true;
    const grid = content.querySelector('.sq-answer-grid');
    const order = item.choices.map((_, index) => index);
    if (item.type === 'order') order.push(order.shift());
    if (item.type === 'written') {
      const input = document.createElement('input');
      input.className = 'sq-written';
      input.placeholder = 'Type your answer';
      input.setAttribute('aria-label', 'Type your answer');
      input.maxLength = 100;
      input.oninput = () => { session.typed = input.value.trim(); send.disabled = !session.typed; };
      grid.append(input);
    } else order.forEach(index => {
      const choice = item.choices[index];
      const answer = button('', () => {
        if (item.type !== 'multi' && item.type !== 'order') session.selected.clear();
        if (session.selected.has(index)) session.selected.delete(index);
        else session.selected.add(index);
        [...grid.children].forEach((tile, i) => {
          const option = order[i];
          tile.setAttribute('aria-pressed', String(session.selected.has(option)));
          if (item.type === 'order') tile.firstElementChild.textContent = session.selected.has(option) ? String([...session.selected].indexOf(option) + 1) : '–';
        });
        send.disabled = item.type === 'order' ? session.selected.size !== order.length : !session.selected.size;
      });
      answer.setAttribute('aria-pressed', 'false');
      answer.dataset.option = String(index);
      answer.append(line('span', item.type === 'order' ? '–' : String.fromCharCode(65 + index), 'sq-choice-key'), line('span', choice));
      grid.append(answer);
    });
    actions.append(send, button('End quiz', showResults));
    msLeft = item.seconds * 1000;
    if (mode === 'timed') startClock();
  }
  function submit(timedOut) {
    if (!session || session.locked) return;
    if (session.mode === 'timed') msLeft = Math.max(0, deadline - Date.now());
    timedOut ||= session.mode === 'timed' && msLeft === 0;
    stopClock();
    session.locked = true;
    const item = session.deck.questions[session.index];
    const selected = [...session.selected];
    const normalize = value => value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    const matched = item.type === 'written' ? item.choices.some(answer => normalize(answer) === normalize(session.typed))
      : item.type === 'order' ? item.correct.every((index, position) => index === selected[position])
      : selected.length === item.correct.length && item.correct.every(index => session.selected.has(index));
    const correct = !timedOut && matched;
    const points = !correct ? 0 : session.mode === 'accuracy' ? 1 : Math.round(500 + 500 * msLeft / (item.seconds * 1000));
    session.score += points;
    session.answers.push({ item, selected, typed: session.typed, correct, timedOut, points });
    [...content.querySelector('.sq-answer-grid').children].forEach(tile => {
      tile.disabled = true;
      if (item.type === 'written' || item.type === 'order') return;
      const index = Number(tile.dataset.option);
      if (item.correct.includes(index)) tile.dataset.result = 'correct';
      else if (session.selected.has(index)) tile.dataset.result = 'incorrect';
    });
    content.querySelector('.sq-meta').children[1].textContent = 'Points ' + session.score;
    const answerText = item.correct.map(index => item.choices[index]).join(', ');
    const feedback = content.querySelector('.sq-feedback');
    feedback.dataset.result = correct ? 'correct' : 'incorrect';
    content.querySelector('.sq-round').classList.add('sq-reviewed');
    feedback.textContent = (timedOut ? 'Time is up. ' : correct ? 'Correct! +' + points + '. ' : 'Incorrect. ') + 'Correct answer: ' + answerText;
    const last = session.index + 1 === session.deck.questions.length;
    const next = button(last ? 'See results' : 'Next question', last ? showResults : () => {
      session.index++;
      showQuestion();
    }, true);
    content.querySelector('.sq-actions').replaceChildren(next, button('End quiz', showResults));
    next.focus({ preventScroll: true });
  }
  function showResults() {
    quizScreen = 'results';
    stopClock();
    session.locked = true;
    const { deck, score, answers } = session;
    const correct = answers.filter(answer => answer.correct).length;
    content.innerHTML = '<div class="sq-results"><div class="sq-actions"></div><ol class="sq-review"></ol></div>';
    const results = content.firstElementChild;
    const percentage=answers.length?Math.round(correct/answers.length*100):0;
    const summary=document.createElement('div');summary.className='sq-result-summary';
    const ring=document.createElement('div');ring.className='sq-result-ring';ring.style.setProperty('--accuracy',percentage+'%');ring.append(line('strong',correct+' / '+answers.length),line('span','correct'));
    const metrics=document.createElement('div');metrics.className='sq-result-metrics';metrics.append(line('strong',percentage+'%'),line('span','Accuracy · '+score.toLocaleString()+' points'));summary.append(ring,metrics);
    results.prepend(line('h2', answers.length===deck.questions.length?'Quiz complete!':'Quiz ended'),line('p',deck.title),summary,line('p',answers.length+' of '+deck.questions.length+' questions answered'));
    results.querySelector('.sq-actions').append(button('Play again', () => start(deck, session.mode), true), button('Choose quiz', showLibrary));
    for (const answer of answers) {
      const row = document.createElement('li');row.dataset.correct=String(answer.correct);
      row.append(line('strong', answer.item.prompt),
        line('p', 'Your answer: ' + (answer.timedOut ? 'Time expired' : (answer.typed || answer.selected.map(index => answer.item.choices[index]).join(', ')))),
        line('p', 'Correct answer: ' + answer.item.correct.map(index => answer.item.choices[index]).join(', ') + ' · +' + answer.points));
      results.querySelector('ol').append(row);
    }
  }

  window.saathiQuizBack = () => {
    if (view.classList.contains('hidden') || quizScreen === 'home') return false;
    if (quizScreen === 'share') showLibrary();
    else if (quizScreen === 'results' && session?.answers.length) {
      const last = session.answers.pop();
      session.score -= last.points;
      session.index = session.answers.length;
      showQuestion();
    } else if (quizScreen === 'question' && session?.index > 0) {
      if (session.locked && session.answers.length > session.index) {
        const current = session.answers.pop();
        session.score -= current.points;
      }
      const previous = session.answers.pop();
      if (previous) session.score -= previous.points;
      session.index = Math.max(0, session.index - 1);
      showQuestion();
    } else if (quizScreen === 'results' || quizScreen === 'question') showLibrary();
    else showHome();
    return true;
  };

  new MutationObserver(() => {
    if (!session || session.locked || session.mode !== 'timed') return;
    if (view.classList.contains('hidden') && interval !== null) {
      msLeft = Math.max(0, deadline - Date.now());
      stopClock();
    } else if (!view.classList.contains('hidden') && interval === null) {
      startClock();
    }
  }).observe(view, { attributes: true, attributeFilter: ['class'] });
  showHome();
})();
