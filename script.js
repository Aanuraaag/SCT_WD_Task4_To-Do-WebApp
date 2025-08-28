
  const els = {
    theme: document.getElementById('theme'),
    add:   document.getElementById('add'),
    task:  document.getElementById('task'),
    when:  document.getElementById('when'),
    list:  document.getElementById('list'),
    bar:   document.getElementById('bar'),
    pct:   document.getElementById('pct'),
    streak:document.getElementById('streak'),
    reset: document.getElementById('reset')
  };

  // Minimal working JS (add / complete / edit / delete) with spacing preserved
  let streak = +localStorage.getItem('streak') || 0;
  let lastDone = localStorage.getItem('lastDone') || null;
  let data = JSON.parse(localStorage.getItem('tasks') || '[]');

  function render(){
    els.list.innerHTML = '';
    data.forEach((t,i)=> els.list.appendChild(taskItem(t,i)));
    updateProgress();
    save();
  }

  function taskItem(t, i){
    const li = document.createElement('li');

    const span = document.createElement('span');
    span.className = 'task-text' + (t.done ? ' completed':'');
    span.textContent = t.text + (t.time ? ` (${t.time})` : '');

    const actions = document.createElement('div'); actions.className='actions';

    const doneBtn = btn('✓','btn btn-success', () => { t.done=!t.done; checkStreak(t.done); render(); });
    const editBtn = btn('✏','btn btn-ghost', () => {
      const nt = prompt('Edit task', t.text);
      if(nt){ t.text = nt.trim(); render(); }
    });
    const delBtn  = btn('🗑','btn btn-danger', () => { data.splice(i,1); render(); });

    actions.append(doneBtn, editBtn, delBtn);
    li.append(span, actions);
    return li;
  }

  function btn(txt, cls, fn){ const b=document.createElement('button'); b.textContent=txt; b.className=cls; b.onclick=fn; return b; }

  function add(){
    const text = els.task.value.trim();
    if(!text) return alert('Enter a task');
    data.push({text, time: els.when.value, done:false});
    els.task.value=''; els.when.value='';
    render();
  }

  function updateProgress(){
    const total = data.length;
    const done  = data.filter(t=>t.done).length;
    const p = total ? Math.round(done/total*100) : 0;
    els.bar.style.width = p + '%';
    els.pct.textContent = `${p}% Completed`;
    els.streak.textContent = `🔥 Streak: ${streak} days`;
  }

  function checkStreak(justCompleted){
    if(!justCompleted) return;
    const today = new Date().toDateString();
    if(today !== lastDone){ streak++; lastDone=today; }
  }

  function save(){
    localStorage.setItem('tasks', JSON.stringify(data));
    localStorage.setItem('streak', streak);
    if(lastDone) localStorage.setItem('lastDone', lastDone);
  }

  // Events
  els.add.addEventListener('click', add);
  els.task.addEventListener('keydown', e=>{ if(e.key==='Enter') add(); });

  els.theme.addEventListener('click', ()=>{
    document.body.classList.toggle('dark');
    els.theme.textContent = document.body.classList.contains('dark') ? '☀ Light Mode' : '🌙 Dark Mode';
  });

  els.reset.addEventListener('click', ()=>{
    if(confirm('Reset streak?')){ streak=0; lastDone=null; updateProgress(); save(); }
  });

  // Boot
  render();
