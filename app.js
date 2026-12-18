'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const shapes = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM7 3v4m10-4v4M3 10h18',
  bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4.5z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
  moon:'M21 13A9.2 9.2 0 0 1 11 3a9.3 9.3 0 1 0 10 10Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  wifi:'M2 8q10-8 20 0M5 12q7-6 14 0M8.5 16q3.5-3 7 0M12 20v-.45',
  sort:'M8 20V4L4 8m12-4v16l4-4',
  down:'M6 9l6 6 6-6',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
  close:'M5 5l14 14M5 19 19 5',
  external:'M5 19 19 5M6 5h13v13',
  arrow:'M3 12h18l-7-7m7 7-7 7',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 8 6 8M18 5h4q0 8-6 8m-4 2v6m-5 0h10',
  users:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-5 5-5h6q5 0 5 5M17 4a4 4 0 0 1 0 8m2 3q3 1 3 5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]}"/></svg>`;
$$('[data-i]').forEach(i => i.outerHTML=icon(i.dataset.i));
const dialog = $('dialog'), list = $('#list'), order = $('select'), query = $('#query');
const labels = {board:'Афиша хакатонов', calendar:'Календарь сроков', saved:'Избранное'};
const read = key => { try {return JSON.parse(localStorage.getItem('afisha:'+key))} catch {return null} };
const write = (key,value) => {try {localStorage.setItem('afisha:'+key,JSON.stringify(value)); return true} catch {return false}};
const stored = read('saved');
const saved = new Set(Array.isArray(stored)? stored : []);
const filters = new Set();
let tab='board', timeout;
const showNotice = msg => {
  clearTimeout(timeout);
  $('#notice').textContent=msg;
  timeout=setTimeout(()=>$('#notice').textContent='',2500);
};
function theme(dark) {
  document.body.classList.toggle('dark',dark);
  $('#theme').setAttribute('aria-pressed',String(dark));
  $('#theme').innerHTML=icon(dark?'sun':'moon');
}
theme(read('dark')===true);
$('#theme').onclick=()=>{const dark=!document.body.classList.contains('dark');theme(dark);write('dark',dark)};
const stars = $('.stars');
for(let i=1;i<=16;i++) {
  const star=document.createElement('span');
  star.style.cssText=`left:${(i*33.57)%95}%;top:${5+(i*17.3)%82}%;animation-delay:-${i*.47}s`;
  stars.append(star);
}

const display = (iso,opts) => new Date(iso.slice(0,10)+'T12:00Z').toLocaleDateString('ru-RU',{timeZone:'UTC',...opts});
const keyDate = e => e.when || e.month+'-01';
const limit = e => Date.parse((e.end || e.when?.slice(0,10) || e.month+'-28') +
  (!e.end && e.when?.includes('T') ? e.when.slice(10) : 'T23:59:59')+'+06:00');
const slot = e => e.when ? display(e.when,{day:'numeric', month:'short'}).replace('.','') + (e.when.includes('T')?', '+e.when.slice(11):'') : display(keyDate(e),{month:'long'});
const scale = e => [world,national,community].indexOf(e.level);
const byDate = (a,b) => keyDate(a).localeCompare(keyDate(b));
const byScale = (a,b) => scale(a)-scale(b) || byDate(a,b);
const byRank = (a,b) => Number(!!b.uni)-Number(!!a.uni) || byScale(a,b);
const format = e => e.city ? 'Очный финал' : 'Онлайн';
const affiliation = e => e.proof || 'Официальное представительство вуза не подтверждено. До подачи заявки уточните у организаторов, можно ли указать ОмГТУ в результатах или дипломе.';
const mark = e => `<button class="save round" data-save="${e.id}" aria-pressed="${saved.has(e.id)}" aria-label="В избранное — ${e.title}">${icon('bookmark')}</button>`;
const flags = e => `<div class="flags"><span>${icon('globe')}${e.level}</span><span class="${e.city?'hybrid':'online'}">${icon('wifi')}${format(e)}</span></div>`;
const expired = e => limit(e)<Date.now();
function card(e) {
  return `<article class="card">
    <div class="photo">
      <img src="assets/${e.id}.jpg" alt="" loading="lazy">
      <span class="date">${icon('calendar')}${e.dates}</span>
      ${mark(e)}
      ${e.uni?`<span class="priority">${icon('cap')}${e.uni}</span>`:''}
    </div>
    <div class="copy">
      ${flags(e)}
      <h2><button data-open="${e.id}">${e.title}</button></h2>
      <p>${e.desc}</p>
      <div class="facts">
        <span>${icon('trophy')}${e.award}</span>
        <span>${e.uni ? icon('users')+e.team : icon('cap')+'Зачёт вуза не подтверждён'}</span>
        ${e.note?`<span class="warning">${icon('info')}${e.note}</span>`:''}
        ${e.city?`<span class="warning">${icon('info')}Финал очно · ${e.city}</span>`:''}
      </div>
      <div class="bottom"><span>${icon('clock')}${expired(e)?'Срок прошёл':e.action+(e.when?' '+slot(e):'')}</span><b>Подробнее ${icon('arrow')}</b></div>
    </div>
  </article>`;
}
const grid = arr => arr.length?`<div class="grid">${arr.map(card).join('')}</div>`:'';
function calendar(arr){
  let month='', html='';
  for(const e of arr.sort(byDate)) {
    const m=display(keyDate(e),{month:'long',year:'numeric'});
    if(m!==month){month=m;html+='<h2 class="month">'+m+'</h2>'}
    html+=`<article class="row"><div><strong>${slot(e)}</strong><small>${e.action}</small></div>
      <img src="assets/${e.id}.jpg" alt="">
      <div><button data-open="${e.id}">${e.title}</button><small>${e.uni || e.type} · ${format(e)}</small></div>
      ${mark(e)}${icon('arrow')}</article>`;
  }
  return html;
}
function render(){
  const base=events.filter(e=>tab==='saved'?saved.has(e.id):!expired(e));
  const terms=query.value.trim().toLowerCase().split(/\s+/);
  const items=base.filter(e=> (!filters.has('uni')||e.uni) && (!filters.has('world')||e.level===world) &&
    (!filters.has('remote')||!e.city) && terms.every(term=>{
      const text=[e.title,e.desc,e.type,e.level,e.city,e.uni,format(e),e.award].join(' ').toLowerCase();
      return term==='ии'||term==='ai' ? /(^|[^а-яёa-z])(ии|ai)(?![а-яёa-z])/.test(text) : text.includes(term);
    }));
  items.sort({rank:byRank,date:byDate,scale:byScale}[order.value]);
  $('#count').textContent=saved.size||'';
  $('#total').textContent=base.length;
  $('#status').textContent='Найдено событий — '+items.length;
  $('#heading').textContent=labels[tab];
  $('#order').hidden=tab==='calendar';
  $('#order span').textContent=order.selectedOptions[0].textContent;
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all'?!filters.size:filters.has(b.dataset.filter))));
  $$('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  const empty=tab==='saved'&&!base.length;
  if (!items.length){
    list.innerHTML=`<div class="empty">${icon(empty?'bookmark':'search')}<h2>${empty?'Здесь будут избранные события':'Событий не найдено'}</h2><p>${empty?'Нажмите на закладку в углу фотографии, чтобы сохранить событие в этом браузере.':'Попробуйте другие условия или очистите поиск.'}</p><button class="primary" data-reset>${empty?'К афише':'Сбросить фильтры'}</button></div>`;
  } else if(tab==='calendar'){
    list.innerHTML='<p class="hint">Ближайшие сроки по омскому времени (UTC+6). Нажмите на событие, чтобы добавить дату в календарь.</p>'+calendar(items);
  } else {
    const hybrid=items.filter(e=>e.city);
    list.innerHTML=grid(items.filter(e=>!e.city))+(hybrid.length?`<h2 class="month">Онлайн-отбор с очным финалом</h2><p class="hint">Учитывают вуз команды. Для участия в финале понадобится поездка.</p>${grid(hybrid)}`:'');
  }
}
function search(open) {
  $('#searchBox').hidden=!open;
  $('#searchBtn').setAttribute('aria-expanded',String(open));
  if(open)query.focus();
  else {query.value='';render()}
}
function changeTab(name){
  tab=name; filters.clear(); order.value='rank'; search(false);
}
$$('nav button').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  const f=b.dataset.filter;
  if(f==='all')filters.clear();else if(filters.has(f))filters.delete(f);else filters.add(f);
  render();
});
order.onchange=render;
$('#searchBtn').onclick=()=>search($('#searchBox').hidden);
$('#searchBox button').onclick=()=>search(false);
query.oninput=render;
query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();search(false);$('#searchBtn').focus()}};
function downloadDate(e) {
  const clean = d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const date = e.when.includes('T')?'DTSTART:'+clean(new Date(e.when+':00+06:00')):'DTSTART;VALUE=DATE:'+e.when.replaceAll('-','');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hack Afisha//RU','BEGIN:VEVENT',
    'UID:'+e.id+'-'+e.when.slice(0,10)+'@anatoly-sobolev.github.io','DTSTAMP:'+clean(new Date()),date,
    'SUMMARY:'+e.title+' — '+e.action.replace(/ до$/,''),'URL:'+e.links[0][1],'END:VEVENT','END:VCALENDAR',''];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
  a.download=e.id+'.ics'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function modal(html){
  $('#details').innerHTML=html;
  dialog.showModal();
  dialog.scrollTop=0;
}
function detail(e){
  modal(`<img class="banner" src="assets/${e.id}.jpg" alt="">
    <div class="detail">${flags(e)}<h2 id="modalName">${e.title}</h2>
      <div class="summary"><span>${icon('calendar')}${e.dates}</span><span>${icon('users')}${e.team}</span><span>${e.type}</span></div>
      <p>${e.desc}</p>
      ${e.note?`<p class="warning">${e.note}</p>`:''}
      <h3>${icon('cap')}${e.uni||'Участие от вуза не подтверждено'}</h3><p>${affiliation(e)}</p>
      <h3>${icon('globe')}Участие из России</h3><p>${e.admission}</p>
      <h3>${icon('trophy')}Награды</h3><p>${e.prize}</p>
      <h3>${icon('clock')}Сроки по Омску (UTC+6)</h3><p>${e.schedule}</p>
      <div class="links">${e.links.map(([text,url],i)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="${i===0?'primary':''}">${text} ${icon('external')}</a>`).join('')}</div>
      ${e.when&&!expired(e)?`<button id="ics">${icon('calendar')}В календарь · ${e.action} ${slot(e)}</button>`:''}
    </div>`);
  if($('#ics'))$('#ics').onclick=()=>downloadDate(e);
}
const stamp=display(checked,{day:'numeric',month:'long',year:'numeric'});
$('#stamp').textContent='Проверено '+stamp+' · Время по Омску (UTC+6)';
$('#about').onclick=()=>modal(`<div class="detail about">
  <h2 id="modalName">О подборке</h2>
  <p>Афиша для студентов программы ТОП-ИТ ОмГТУ. В ней собраны командные хакатоны, геймджемы и конкурсы, где можно участвовать из России.</p>
  <h3>${icon('cap')}Как учитывается вуз</h3>
  <p>Фильтр «От вуза» оставляет события с подтверждением в правилах. Различаем заявку команды одного вуза, отдельный университетский зачёт и название вуза в дипломе. Признание результата на факультете стоит согласовать заранее.</p>
  <h3>${icon('sort')}Как устроен порядок</h3>
  <p>Сначала идут события, которые можно пройти полностью онлайн. В отдельном разделе — отборы с очным финалом. Внутри раздела выше стоят события с участием от вуза, затем учитывается масштаб и ближайший срок. Русскоязычные джемы без заявленного уровня идут после всероссийских конкурсов.</p>
  <h3>${icon('clock')}Проверено ${stamp}</h3>
  <p>Даты указаны по Омску (UTC+6). Подборка обновляется вручную. Истёкшие сроки автоматически скрываются на афише и остаются в избранном. Правила и доступность выплаты призов могут измениться. Ссылки на организаторов есть у каждого события.</p>
  <p>Избранное хранится в этом браузере. Тематические снимки с Unsplash служат иллюстрациями. Проект студенческий, с университетом не аффилирован.</p>
  <a href="https://github.com/Anatoly-Sobolev/hack-afisha" target="_blank" rel="noopener">Репозиторий и источники ${icon('external')}</a>
</div>`);
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
list.onclick=event=>{
  const b=event.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-reset')){changeTab(tab==='saved'&&!saved.size?'board':tab);return}
  if(b.dataset.open){detail(events.find(e=>e.id===b.dataset.open));return}
  const id=b.dataset.save;
  if(!id)return;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  const ok=write('saved',[...saved]);
  b.setAttribute('aria-pressed',String(saved.has(id)));
  $('#count').textContent=saved.size||'';
  if(tab==='saved')render();
  showNotice(!ok?'Изменения действуют до перезагрузки':saved.has(id)?'Добавлено в избранное':'Удалено из избранного');
};
render();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
