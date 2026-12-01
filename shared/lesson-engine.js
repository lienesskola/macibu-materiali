(()=>{'use strict';const D=window.LESSON,root=document.getElementById('lesson');if(!D||!Array.isArray(D.sections)){root.textContent='Materiāla saturs nav pieejams.';return;}const Q=D.sections.flatMap(s=>s.tasks);const key='lienes-lesson:'+D.id+':'+D.version;let storage=true;let st={pos:0,done:{},tries:{},reflection:'',finished:false};try{const old=JSON.parse(localStorage.getItem(key));if(old&&Number.isInteger(old.pos)&&old.pos>=0&&old.pos<=Q.length&&old.done&&old.tries)st=old;}catch(e){storage=false;}function save(){try{localStorage.setItem(key,JSON.stringify(st))}catch(e){storage=false;}}function el(t,c,txt){let e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e}function add(p,t,c,txt){let e=el(t,c,txt);p.append(e);return e}function btn(p,txt,fn,secondary=false){let b=add(p,'button',secondary?'secondary':'',txt);b.type='button';b.onclick=fn;return b}function norm(s){return String(s).normalize('NFC').toLocaleLowerCase('lv').trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ')}function sectionAt(i){let start=0;for(const s of D.sections){if(i<start+s.tasks.length)return {s,start};start+=s.tasks.length;}return {s:D.sections.at(-1),start:Q.length-D.sections.at(-1).tasks.length}}function unlocked(){let i=0;while(i<Q.length&&st.done[Q[i].id])i++;return i}st.pos=Math.min(st.pos,unlocked());function go(i){st.pos=i;save();render();window.scrollTo(0,0)}function render(){root.replaceChildren();let a=add(root,'a','', '← Atpakaļ uz mācību bibliotēku');a.href=D.back||'../../';add(root,'p','meta',D.subject+' · '+D.grade+'. klase');add(root,'h1','',D.title);let goals=add(root,'section','panel');add(goals,'h2','','Sasniedzamais rezultāts');const ul=add(goals,'ul');D.goals.forEach(x=>add(ul,'li','',x));const n=Q.filter(q=>st.done[q.id]).length;add(root,'p','muted',`Izpildīti ${n} no ${Q.length} uzdevumiem`);const bar=add(root,'div','progress');bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuenow',n);bar.setAttribute('aria-valuemax',Q.length);bar.setAttribute('aria-valuemin','0');add(bar,'div').style.width=(n/Q.length*100)+'%';const nav=add(root,'nav','nav');let offset=0;D.sections.forEach((s,i)=>{let ix=offset;const b=btn(nav,`${i+1}. ${s.short}`,()=>go(ix),true);b.disabled=ix>unlocked();if(st.pos<Q.length&&sectionAt(st.pos).start===ix)b.setAttribute('aria-current','step');offset+=s.tasks.length});const end=btn(nav,'Pašvērtējums',()=>go(Q.length),true);end.disabled=unlocked()<Q.length;if(!storage)add(root,'p','muted','Šajā pārlūkā progress var netikt saglabāts pēc aizvēršanas.');if(st.pos===Q.length){finish();sources();return}const {s,start}=sectionAt(st.pos);const q=Q[st.pos];let theory=add(root,'section','panel');add(theory,'p','meta',s.level||'');add(theory,'h2','',s.title);add(theory,'div','theory',s.theory);if(s.calendar){let grid=add(theory,'div','calendar');s.calendar.forEach(([a,b])=>{let cell=add(grid,'div');add(cell,'b','',a);add(cell,'span','small',b)})}const p=add(root,'section','panel');add(p,'p','muted',`Uzdevums ${st.pos+1}/${Q.length} · sadaļā ${st.pos-start+1}/${s.tasks.length}`);add(p,'h2','',q.prompt);if(q.quote)add(p,'div','poem',q.quote);let controls=[];let read;let check;
if(q.kind==='single'||q.kind==='multi'){q.options.forEach((v,i)=>{let l=add(p,'label','option');let inp=add(l,'input');inp.type=q.kind==='single'?'radio':'checkbox';inp.name='answer';inp.value=String(i);add(l,'span','',v);controls.push(inp)});read=()=>controls.filter(x=>x.checked).map(x=>Number(x.value));check=a=>a.length===q.answer.length&&a.every(x=>q.answer.includes(x));}else if(q.kind==='text'){const l=add(p,'label','',q.label||'Ieraksti atbildi');const inp=add(l,'input');inp.type='text';inp.autocomplete='off';controls=[inp];read=()=>inp.value;check=a=>q.answer.some(v=>norm(v)===norm(a));}else if(q.kind==='match'){q.pairs.forEach(([name],i)=>{const l=add(p,'label','pair');add(l,'span','',name);let inp=add(l,'select');let op=add(inp,'option','','Izvēlies…');op.value='';q.choices.forEach(v=>{let o=add(inp,'option','',v);o.value=v});controls.push(inp)});read=()=>controls.map(c=>c.value);check=a=>a.every((v,i)=>v===q.pairs[i][1]);}else if(q.kind==='order'){q.items.forEach((_,i)=>{const l=add(p,'label','pair');add(l,'span','',`${i+1}. vieta`);const inp=add(l,'select');let o=add(inp,'option','','Izvēlies…');o.value='';q.choices.forEach(v=>{let o=add(inp,'option','',v);o.value=v});controls.push(inp)});read=()=>controls.map(c=>c.value);check=a=>a.every((v,i)=>v===q.items[i]);}else{add(p,'p','','Neatbalstīts uzdevuma veids.');return}const f=add(p,'div','feedback');f.setAttribute('role','status');f.hidden=true;let row=add(p,'div','actions');let checked=!!st.done[q.id];const verify=btn(row,'Pārbaudīt',()=>{let a=read();if((Array.isArray(a)&&(!a.length||a.includes('')))||(!Array.isArray(a)&&!a.trim())){show('Aizpildi atbildi vai visus laukus.','bad');return;}st.tries[q.id]=(st.tries[q.id]||0)+1;if(check(a)){st.done[q.id]={answer:a};save();checked=true;lock();show('Pareizi! '+q.explain,'good');let n=Q.filter(x=>st.done[x.id]).length;root.querySelector('.progress div').style.width=n/Q.length*100+'%';bar.setAttribute('aria-valuenow',n);bar.previousElementSibling.textContent=`Izpildīti ${n} no ${Q.length} uzdevumiem`;}else{save();show('Vēl nav pareizi. '+(q.retry||'Pārlasi atgādni un mēģini vēlreiz.'),'bad');}});const hint=btn(row,'Padoms',()=>show(q.hint||'Pārlasi atgādni.',''),true);const next=btn(row,'Turpināt →',()=>go(st.pos+1));next.disabled=!checked;function show(txt,kind){f.hidden=false;f.className='feedback '+kind;f.textContent=txt}function lock(){controls.forEach(c=>c.disabled=true);verify.disabled=true;hint.disabled=true;next.disabled=false;}if(checked){let a=st.done[q.id].answer;if(q.kind==='text')controls[0].value=a;else if(q.kind==='single'||q.kind==='multi')controls.forEach((c,i)=>c.checked=a.includes(i));else controls.forEach((c,i)=>c.value=a[i]);lock();show('Uzdevums izpildīts. '+q.explain,'good');}if(st.pos>0)btn(row,'← Iepriekšējais',()=>go(st.pos-1),true);sources();}
function sources(){if(!D.sources?.length)return;const d=add(root,'details','panel sources');add(d,'summary','','Avoti un turpmākai izpētei');let ul=add(d,'ul');D.sources.forEach(x=>{let a=add(add(ul,'li'),'a','',x.label);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer'});}

function finish() {
  const p = add(root, 'section', 'panel');

  add(p, 'h2', '', 'Noslēgums un pašvērtējums');

  const first = Q.filter(q => st.tries[q.id] === 1).length;
  const attempts = Q.reduce(
    (sum, q) => sum + (st.tries[q.id] || 0), 0
  );

  add(p, 'p', '',
    `Visi ${Q.length} uzdevumi izpildīti. Ar pirmo mēģinājumu: ${first}/${Q.length}. Tas ir mācīšanās pārskats, nevis atzīme.`
  );

  add(p, 'p', 'muted',
    `Kopējais mēģinājumu skaits: ${attempts}`
  );

  add(p, 'p', '', D.finalPrompt ||
    'Paskaidro, ko apguvi un kas vēl jānostiprina.'
  );

  const l = add(p, 'label', '',
    'Radošais darbs un pašvērtējums: ko apguvu, kas vēl jānostiprina?'
  );

  const ta = add(l, 'textarea');
  ta.value = st.reflection;

  ta.oninput = () => {
    st.reflection = ta.value;
    save();
  };

  const out = add(p, 'div', 'feedback report');
  out.hidden = true;

  let row = add(p, 'div', 'actions');

  btn(row, 'Izveidot pārskatu', () => {
    if (!ta.value.trim()) {
      out.hidden = false;
      out.textContent =
        'Vispirms ieraksti radošo darbu un pašvērtējumu.';
      copy.disabled = true;
      return;
    }

    st.finished = true;
    save();
    out.hidden = false;

    out.textContent = `${D.title} · ${D.grade}. klase
Izpildīti: ${Q.length}/${Q.length}
Ar pirmo mēģinājumu: ${first}/${Q.length}
Mēģinājumu skaits: ${attempts}
Radošais darbs un pašvērtējums:
${ta.value.trim()}
Atvērto uzdevumu izvērtē skolotājs.`;

    copy.disabled = false;
  });

  const copy = btn(row, 'Kopēt pārskatu', async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      copy.textContent = 'Nokopēts';
    } catch (e) {
      const range = document.createRange();
      range.selectNodeContents(out);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copy.textContent = 'Atlasīts — nospied Ctrl+C';
    }
  }, true);

  copy.disabled = true;

  if (D.id === '7-gadskartas') {
    add(p, 'h2', '', 'Rezultāta iesniegšana');

    add(p, 'p', 'muted',
      'Testa režīms. Paredzēts tikai skolotājai.'
    );

    const label = add(p, 'label', '', 'Skolēna testa kods');
    const codeInput = add(label, 'input');
    codeInput.type = 'password';
    codeInput.autocomplete = 'off';
const accessLabel = add(p, 'label', '',
  'Slepenais piekļuves kods'
);

const accessInput = add(accessLabel, 'input');
accessInput.type = 'password';
accessInput.autocomplete = 'off';
    const status = add(p, 'p', 'muted');
    status.setAttribute('role', 'status');

    btn(p, 'Nosūtīt testa rezultātu', () => {
      const reflection = ta.value.trim();
      const code = codeInput.value.trim();
      const accessCode = accessInput.value.trim();

if (!/^[a-f0-9]{32}$/.test(accessCode)) {
  status.textContent =
    'Ievadi derīgu slepeno piekļuves kodu.';
  return;
}
      const completed = Q.filter(q => st.done[q.id]).length;

      if (completed !== Q.length) {
        status.textContent = 'Vispirms izpildi visus uzdevumus.';
        return;
      }

      if (!reflection || reflection.length > 4000) {
        status.textContent =
          'Ieraksti pašvērtējumu līdz 4000 rakstzīmēm.';
        return;
      }

      if (code !== 'TEST-03') {
        status.textContent = 'Ievadi derīgu testa kodu.';
        return;
      }

      const form = document.createElement('form');

      form.method = 'POST';
      form.action = 'https://script.google.com/macros/s/AKfycbwUvFzyCclmHh_-xBcmfyMILNlKjcRABhZbDjg0eOEwTwHgYOl8tv99T9T-7fMV9P__/exec';
      form.target = '_blank';
      form.setAttribute('rel', 'noopener');
      form.style.display = 'none';

      const data = {
        code: code,
        accessCode: accessCode,
        materialId: D.id,
        completed: completed,
        total: Q.length,
        first: first,
        attempts: attempts,
        reflection: reflection
      };

      Object.entries(data).forEach(([name, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = String(value);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
      form.remove();

      codeInput.value = '';
accessInput.value = '';
      status.textContent =
        'Pārbaudi rezultāta apstiprinājumu jaunajā cilnē.';
    });
  }

  btn(row, 'Sākt no jauna', () => {
    if (confirm('Dzēst šī materiāla progresu?')) {
      st = {
        pos: 0,
        done: {},
        tries: {},
        reflection: '',
        finished: false
      };
      go(0);
    }
  }, true);
}

render();
})();
