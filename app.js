'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const shapes = {
  archive:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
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
const dialog = $('dialog'), list = $('#list'), order = $('#order select'), query = $('#query');
const region = $('#location select'), category = $('#category select'), availability = $('#availability select');
const labels = {board:'Афиша хакатонов', calendar:'Календарь сроков', saved:'Избранное', archive:'Архив событий'};
const defaultIntro = $('#subtitle').innerHTML;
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
const cutoff = iso => Date.parse(iso + (iso.includes('T') ? ':59' : 'T23:59:59') + '+06:00');
const deadlineTime = e => e.when ? cutoff(e.when) : Infinity;
const limit = e => cutoff(e.end || e.when || e.month+'-28');
const cutoffPassed = e => deadlineTime(e) < Date.now();
const canJoin = e => !cutoffPassed(e) && !expired(e) && !e.admissionUnknown && (!e.entryFrom || Date.now() >= Date.parse(e.entryFrom+(e.entryFrom.includes('T')?':00':'T00:00:00')+'+06:00'));
const isSoon = e => canJoin(e) && deadlineTime(e) - Date.now() <= 7 * 86400000;
function categories(e) {
  const keys = new Set();
  if (/хакатон|марафон разработки/i.test(e.type)) keys.add('hack');
  if (/геймджем/i.test(e.type)) keys.add('jam');
  if (/оптимизац|моделирование|алгоритм|машинное обучение|соревнование по ии/i.test(e.type) || e.tags?.includes('algo')) keys.add('algo');
  if (/кибер|ctf/i.test(e.type)) keys.add('cyber');
  if (/олимпиада/i.test(e.type)) keys.add('olymp');
  if (!keys.size) keys.add('project');
  return keys;
}
const matchesAvailability = e => availability.value==='join' ? canJoin(e) : availability.value==='soon' ? isSoon(e) : availability.value==='closed' ? cutoffPassed(e) || expired(e) : true;
const art = e => 'assets/'+(e.image || e.id)+'.jpg';
const slot = e => e.when ? display(e.when,{day:'numeric', month:'short'}).replace('.','') + (e.when.includes('T')?', '+e.when.slice(11):'') : display(keyDate(e),{month:'long'});
const scale = e => [world,national,'Межвузовский','Региональный',community].indexOf(e.level);
const byDate = (a,b) => keyDate(a).localeCompare(keyDate(b));
const byScale = (a,b) => scale(a)-scale(b) || byDate(a,b);
const byRank = (a,b) => Number(!!b.uni)-Number(!!a.uni) || byScale(a,b);
const inOmsk = e => e.city==='Омск';
const remote = e => !!e.alsoOnline || (!e.city && !e.pastFormat);
const eligible = e => remote(e) || inOmsk(e);
const format = e => e.pastFormat || (e.alsoOnline ? 'Онлайн или очно' : !e.city ? 'Онлайн' : inOmsk(e) ? 'Очно' : 'Очный финал');
function inRegion(e){
  if(!region.value)return true;
  if(region.value==='world')return e.level===world;
  if(region.value==='ru')return !!e.place && e.level!==world;
  return e.place===region.value;
}
const affiliation = e => e.proof || 'Официальное представительство вуза не подтверждено. До подачи заявки уточните у организаторов, можно ли указать ОмГТУ в результатах или дипломе.';
const mark = e => `<button class="save round" data-save="${e.id}" aria-pressed="${saved.has(e.id)}" aria-label="В избранное — ${e.title}">${icon('bookmark')}</button>`;
const flags = e => `<div class="flags"><span>${icon('globe')}${e.level}</span><span class="${remote(e)?'online':'hybrid'}">${icon(remote(e)?'wifi':'pin')}${format(e)}</span></div>`;
const expired = e => limit(e)<Date.now();
const eventDates = e => expired(e) && !/20\d\d/.test(e.dates) ? e.dates+' '+keyDate(e).slice(0,4) : e.dates;
const context = e => `<div class="context">${e.place?icon('pin')+e.place+' · ':''}${e.type}</div>`;
const deadline = e => expired(e)?'В архиве':!eligible(e)?'Потребуется поездка':cutoffPassed(e)?(/заявк|регистрац/i.test(e.action)?'Приём заявок завершён':'Контрольная дата прошла'):e.action+(e.when?' '+slot(e):'');
function card(e) {
  return `<article class="card">
    <div class="photo">
      <img src="${art(e)}" alt="" loading="lazy">
      <span class="date">${icon('calendar')}${eventDates(e)}</span>
      ${mark(e)}
      ${e.uni?`<span class="priority">${icon('cap')}${e.uni}</span>`:''}
    </div>
    <div class="copy">
      ${flags(e)}
      <h2><button data-open="${e.id}">${e.title}</button></h2>
      ${context(e)}
      <p>${e.desc}</p>
      <div class="facts">
        <span>${icon('trophy')}${e.award}</span>
        <span>${e.uni ? icon('users')+e.team : icon('cap')+'Зачёт вуза не подтверждён'}</span>
        ${e.note?`<span class="warning">${icon('info')}${e.note}</span>`:''}
        ${e.city&&!inOmsk(e)?`<span class="warning">${icon('info')}Финал очно · ${e.city}</span>`:''}
      </div>
      <div class="bottom"><span>${icon(expired(e)?'archive':'clock')}${deadline(e)}</span><b>Подробнее ${icon('arrow')}</b></div>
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
      <img src="${art(e)}" alt="">
      <div><button data-open="${e.id}">${e.title}</button><small>${[e.uni||e.type,e.place,format(e)].filter(Boolean).join(' · ')}</small></div>
      ${mark(e)}${icon('arrow')}</article>`;
  }
  return html;
}
function visible(e){
  if(tab==='archive')return expired(e);
  if(tab==='saved')return saved.has(e.id);
  if(tab==='calendar')return eligible(e) && !expired(e) && !cutoffPassed(e);
  return eligible(e) && !expired(e);
}
function sections(items){
  const grouped = items.filter(e=>!e.practice);
  const practice = items.filter(e=>e.practice);
  return grid([...grouped.filter(remote),...grouped.filter(e=>!remote(e))])
    +(practice.length?`<h2 class="month">Для практики</h2><p class="hint">Дополнительные задания и индивидуальные соревнования онлайн.</p>${grid(practice)}`:'');
}
let nextUpdate;
function render(){
  const base=events.filter(visible);
  clearTimeout(nextUpdate);
  const next = Math.min(...events.flatMap(e=>[limit(e),deadlineTime(e),deadlineTime(e)-7*86400000]).filter(d=>d>=Date.now()));
  if(Number.isFinite(next))nextUpdate=setTimeout(render,Math.max(1,Math.min(next-Date.now()+1,2147483647)));
  if(dialog.open && $('#ics') && [events.find(e=>e.id===dialog.dataset.event)].some(e=>e&&(expired(e)||cutoffPassed(e))))$('#ics').remove();
  const terms=normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const items=base.filter(e=>inRegion(e) && (!category.value||categories(e).has(category.value)) && matchesAvailability(e) && (!filters.has('uni')||e.uni) && (!filters.has('omsk')||inOmsk(e)) &&
    (!filters.has('remote')||remote(e)) && terms.every(term=>{
      const text=normalize([e.title,e.desc,e.type,e.level,e.place,e.city,e.uni,format(e),e.award,e.proof,e.keywords,eventDates(e),keyDate(e).slice(0,4)].join(' '));
      return term==='ии'||term==='ai' ? /(^|[^а-яёa-z])(ии|ai)(?![а-яёa-z])/.test(text) : text.includes(term);
    }));
  items.sort({rank:byRank,date:byDate,scale:byScale,recent:(a,b)=>-byDate(a,b)}[order.value]);
  $('#count').textContent=saved.size||'';
  $('#total').textContent=base.length;
  $('#status').textContent=items.length===base.length ? 'Событий: '+base.length : 'Показано '+items.length+' из '+base.length;
  $('#resetFilters').hidden=!hasFilters();
  $('#clearQuery').hidden=!query.value;
  $('#heading').textContent=labels[tab];
  $('#subtitle').innerHTML=tab==='archive'?'Прошедшие события и закрытые наборы без подтверждённой даты окончания. <br>Правила, кейсы и результаты прошлых сезонов.':defaultIntro;
  [region,category,availability].forEach(select=>{
    select.parentElement.querySelector('span').textContent=select.selectedOptions[0].textContent;
    select.parentElement.classList.toggle('selected',!!select.value);
  });
  $('#availability').hidden=tab==='archive'||tab==='calendar';
  $('#order').hidden=tab==='calendar';
  $('#order span').textContent=order.selectedOptions[0].textContent;
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all'?!hasFilters():filters.has(b.dataset.filter))));
  $$('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  const empty=tab==='saved'&&!base.length;
  if (!items.length){
    list.innerHTML=`<div class="empty">${icon(empty?'bookmark':'search')}<h2>${empty?'Здесь будут избранные события':'Событий не найдено'}</h2><p>${empty?'Нажмите на закладку в углу фотографии, чтобы сохранить событие в этом браузере.':'Попробуйте другие условия или очистите поиск.'}</p><button class="primary" data-reset>${empty?'К афише':'Сбросить фильтры'}</button></div>`;
  } else if(tab==='calendar'){
    list.innerHTML='<p class="hint">Ближайшие сроки по омскому времени (UTC+6). Нажмите на событие, чтобы добавить дату в календарь.</p>'+calendar(items);
  } else {
    list.innerHTML=tab==='board' && order.value==='rank' ? sections(items) : grid(items);
  }
}
const normalize = value => value.toLowerCase().replaceAll('ё','е');
const hasFilters = () => filters.size || region.value || category.value || availability.value || query.value.trim();
function clearFilters() {
  filters.clear(); region.value=''; category.value=''; availability.value=''; query.value='';
}
function updateLink(){
  const hash=tab==='board'?(filters.has('omsk')?'omsk':''):tab;
  history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
}
function changeTab(name,local=false){
  tab=name;
  if(local)filters.add('omsk');
  if(tab==='archive'||tab==='calendar')availability.value='';
  order.value=tab==='archive'?'recent':'rank'; render();
  updateLink();
}
$$('nav button').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  const f=b.dataset.filter;
  if(f==='all')clearFilters();
  else if(filters.has(f))filters.delete(f);
  else filters.add(f);
  render();updateLink();
});
order.onchange=render;
region.onchange=category.onchange=availability.onchange=render;
$('#resetFilters').onclick=()=>{clearFilters();render();updateLink()};
$('#clearQuery').onclick=()=>{query.value='';render();query.focus()};
query.oninput=render;
query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();query.value='';render()}};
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
  dialog.dataset.event=e.id;
  modal(`<img class="banner" src="${art(e)}" alt="">
    <div class="detail">${flags(e)}<h2 id="modalName">${e.title}</h2>
      ${expired(e)?'<p class="archived">В архиве</p>':cutoffPassed(e)?'<p class="archived">'+deadline(e)+'</p>':''}
      <div class="summary"><span>${icon('calendar')}${eventDates(e)}</span><span>${icon('users')}${e.team}</span><span>${e.type}</span></div>
      ${e.place?`<p>Организаторы · ${e.place}</p>`:''}
      <p>${e.desc}</p>
      ${e.note?`<p class="warning">${e.note}</p>`:''}
      <h3>${icon('cap')}${e.uni||'Участие от вуза не подтверждено'}</h3><p>${affiliation(e)}</p>
      <h3>${icon('globe')}Участие из России</h3><p>${e.admission}</p>
      <h3>${icon('trophy')}Награды</h3><p>${e.prize}</p>
      <h3>${icon('clock')}Сроки по Омску (UTC+6)</h3><p>${e.schedule}</p>
      <div class="links">${e.links.map(([text,url],i)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="${i===0?'primary':''}">${text} ${icon('external')}</a>`).join('')}</div>
      ${e.when&&eligible(e)&&!expired(e)&&!cutoffPassed(e)?`<button id="ics">${icon('calendar')}В календарь · ${e.action} ${slot(e)}</button>`:''}
    </div>`);
  if($('#ics'))$('#ics').onclick=()=>downloadDate(e);
}
const stamp=display(checked,{day:'numeric',month:'long',year:'numeric'});
$('#stamp').textContent='Проверено '+stamp+' · Время по Омску (UTC+6)';
$('#about').onclick=()=>modal(`<div class="detail about">
  <h2 id="modalName">О подборке</h2>
  <p>Афиша для студентов программы ТОП-ИТ ОмГТУ. В ней собраны командные хакатоны, геймджемы и конкурсы, где можно участвовать из России.</p>
  <h3>${icon('cap')}Как учитывается вуз</h3>
  <p>Фильтр «От вуза» показывает, где можно выступить от организации, подать команду одного вуза или попасть в рейтинг университетов. В карточке указано, что именно подтверждают правила. Признание результата на факультете стоит согласовать заранее.</p>
  <h3>${icon('sort')}Как устроен порядок</h3>
  <p>Сначала идут командные события, которые можно пройти полностью онлайн. Затем — очные соревнования в Омске и задания для практики. В каждой группе приоритет получают команды вузов, затем учитываются масштаб и ближайший срок.</p>
  <p>«География» показывает, где работают организаторы. Фильтр «В Омске» находит площадки в городе. Совместите его с «Можно онлайн», чтобы найти омские события с удалённым участием.</p>
  <h3>${icon('archive')}Что попадает в архив</h3>
  <p>При известной дате окончания событие остаётся в афише до неё, даже если набор уже закрыт. Иначе карточка уходит в архив после последней подтверждённой контрольной даты. В архиве сохранены и прошлые сезоны с выездными финалами.</p>
  <h3>${icon('clock')}Проверено ${stamp}</h3>
  <p>Даты указаны по Омску (UTC+6). Новые события добавляются вручную. Архив обновляется автоматически. Закладки сохраняются после окончания приёма заявок. Ссылки на организаторов есть у каждого события.</p>
  <p>Избранное хранится в этом браузере. Тематические снимки с Unsplash служат иллюстрациями. Проект студенческий, с университетом не аффилирован.</p>
  <a href="https://github.com/Anatoly-Sobolev/hack-afisha" target="_blank" rel="noopener">Репозиторий и источники ${icon('external')}</a>
</div>`);
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
list.onclick=event=>{
  const b=event.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-reset')){clearFilters();changeTab(tab==='saved'&&!saved.size?'board':tab);return}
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
function openSection(){
  const hash=location.hash.slice(1);
  if(dialog.open)dialog.close();
  if(hash!=='omsk')filters.delete('omsk');
  changeTab(Object.hasOwn(labels,hash)?hash:'board',hash==='omsk');
}
openSection();
window.addEventListener('hashchange',openSection);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
