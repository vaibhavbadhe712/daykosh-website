'use strict';
const $ = (query, root=document) => root.querySelector(query);
const $$ = (query, root=document) => Array.from(root.querySelectorAll(query));
const {screens, icons, rows} = kit;
const icon = name => '<i aria-hidden="true" data-icon="'+name+'">'+icons[name]+'</i>';
$$('i[data-icon]').forEach(el => {el.setAttribute('aria-hidden','true');el.innerHTML=icons[el.dataset.icon]});
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const demo = $('#demo'), info = $('#info'), stage = $('#stage'), picker = $('#screen-menu');
const sectionLinks = $$('#nav a');
const nav = $('#nav'), menu = $('.menu');
function toggleMenu(open) {
  nav.classList.toggle('visible',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.innerHTML=icon(open?'close':'menu');
}
if(menu)menu.onclick=()=>toggleMenu(!nav?.classList.contains('visible'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu) && nav?.classList.contains('visible')) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav?.classList.contains('visible')){toggleMenu(false);menu.focus()}});
function currentSection(){
  const active=sectionLinks.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.31).at(-1)||sectionLinks[0];
  sectionLinks.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',currentSection,{passive:true});
currentSection();

// One renderer for the design preview, the interactive demo and the tour.
function layer(node, interactive){
  const el=document.createElement('span');
  const {w,h,x,y,r,c,name,to}=node;
  el.className='node';
  Object.assign(el.style,{width:w?w+'px':'max-content',height:h+'px',left:x+'px',top:y+'px',borderRadius:r+'px'});
  if(node.type==='text'){
    el.textContent=name;
    const heading=node.z>=18 && node.b>=700;
    Object.assign(el.style,{font:node.b+' '+node.z+'px/'+h+'px '+(heading?'Montserrat':'Inter'),color:c,textAlign:node.align.toLowerCase(),letterSpacing:node.z>=18?'-.02em':'-.006em'});
    if(name==='DayKosh')el.style.letterSpacing='-.055em';
  }else if(node.type==='icon'){
    el.innerHTML=icons[name].replace('currentColor',c).replace('width="24"','width="'+w+'"').replace('height="24"','height="'+h+'"');
  }else if(node.type==='arc'){
    el.classList.add('ring');
    el.style.borderRadius='50%';
    el.style.background='conic-gradient('+c+' '+node.p*100+'%,'+node.bg+' 0)';
    el.style.mask='radial-gradient(farthest-side,transparent calc(100% - '+node.stroke+'px),black calc(100% - '+(node.stroke-.7)+'px))';
  }else{
    el.style.background=Array.isArray(c)?'linear-gradient(131deg,'+c.join(',')+')':c;
    if(c==='#FFFFFF'&&r>=15&&w>145)el.style.boxShadow='0 3px 12px #1a1a2e0b';
  }
  if(interactive && to && to!==current && screens[to]){
    el.classList.add('hot');
    el.tabIndex=0;el.setAttribute('role','button');
    el.setAttribute('aria-label',name.replaceAll('-',' ')+' · '+titles[to]);
    el.dataset.to=to;
  }
  node.children.forEach(child=>el.append(layer(child,interactive)));
  return el;
}
const observer=new ResizeObserver(entries=>entries.forEach(entry=>{
  if(entry.contentRect.width)entry.target.style.setProperty('--scale',entry.contentRect.width/400)
}));
function render(target,id){
  const el=layer(screens[id],target===stage);
  el.classList.add('mock');el.dataset.id=id;
  target.replaceChildren(el);observer.observe(target);
  // Use the untransformed layout size for devices on angled surfaces.
  if(target.clientWidth)target.style.setProperty('--scale',parseFloat(getComputedStyle(target).width)/400);
  if(motion && !target.closest('.showcase'))el.animate([{opacity:.52,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:310,easing:'cubic-bezier(.18,.8,.24,1)'});
}
let current='home',trail=[];
const customTitles={agenda:'Day overview',custom:'Choose dashboard cards',customOff:'Hide expenses',clean:'Updated overview',history:'Reminder history',doneR:'Reminder complete',savedR:'Reminder saved',snoozed:'Reminder snoozed',off:'Next enabled alarm',asnooze:'Alarm snoozed',work:'Week view',live:'Shift in progress',month:'Monthly timesheet',sent:'Entry submitted',exported:'Report saved',breakdown:'Monthly spending',spend:'Add expense',split:'Equal split',exact:'Exact split',settled:'Payment recorded',newE:'New event',paid:'Paid bills',focus:'Tasks',habits:'Habits',taskDone:'Task complete',logged:'Habit logged',privacy:'App privacy'};
const titles=Object.fromEntries(Object.entries(screens).map(([id,o])=>[id,customTitles[id]||o.name]));
function populatePicker(){
for(const group of rows){
  const opts=document.createElement('optgroup');opts.label=screens[group[0]].section.split('/').at(-1).trim();
  group.forEach(id=>opts.append(new Option(titles[id],id)));picker.append(opts)
}
}
populatePicker();
function go(id,remember=true){
  if(!screens[id])return;
  if(remember && id!==current)trail.push(current);
  current=id;
  picker.value=id;$('#back').disabled=!trail.length;
  render(stage,id);$('.demo .announce').textContent=titles[id];
}
let screenRequest;
async function loadDemo(id){
  if (!screens.home) {
    if (!screenRequest) {
      screenRequest = new Promise((resolve,reject)=>{
        const file = document.createElement('script');
        file.src='screens.js';
        file.onload=()=>{
          for(const [key,screen] of Object.entries(screens)) titles[key]=customTitles[key]||screen.name;
          populatePicker();
          resolve();
        };
        file.onerror=reject;
        document.head.append(file);
      });
    }
    try { await screenRequest } catch {
      screenRequest=null;
      document.querySelector('#info-title').textContent='Demo unavailable';
      document.querySelector('#info-content').textContent='Check your connection, then try opening the demo again.';
      if(!info.open)info.showModal();
      return;
    }
  }
  if(demo.open)return;

  pauseTour();trail=[];demo.showModal();go(id,false);
}
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-demo]');
  if(trigger)loadDemo(trigger.dataset.demo);
  const modal=e.target.closest('dialog');
  if(modal && e.target.closest('[data-dismiss]'))modal.close();
  if(e.target===modal && modal){
    const r=modal.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)modal.close()
  }
});
stage.onclick=e=>{const target=e.target.closest('[data-to]');if(target)go(target.dataset.to)};
stage.onkeydown=e=>{
  const t=e.target.closest('[data-to]');
  if(t && (e.key==='Enter'||e.key===' ')){
    e.preventDefault();go(t.dataset.to);$('.hot',stage)?.focus({preventScroll:true})
  }
};
picker.onchange=()=>go(picker.value);
$('#home').onclick=()=>go('home');
$('#back').onclick=()=>{if(trail.length)go(trail.pop(),false)};
$('#hints').onclick=e=>e.currentTarget.setAttribute('aria-pressed',String(stage.classList.toggle('hints')));
demo.addEventListener('close',()=>{stage.classList.remove('hints');$('#hints').setAttribute('aria-pressed','false')});
if($('.showcase'))render($('.showcase .display'),'home');
$$('[data-example]').forEach(el=>render(el,el.dataset.example));

const tools=[
  {name:'Reminders',icon:'bell',color:'#dc5418',soft:'#fff0e7',views:['rem','tune'],headline:'A reminder that fits the task.',story:'An invoice needs a nudge tomorrow. A weekly call needs a regular slot. Give each reminder its own schedule.',points:['Choose a priority, category and labels','Set early alerts or repeat until complete','Snooze or reschedule when plans change']},
  {name:'Alarms',icon:'alarm-clock',color:'#7544da',soft:'#f0eaff',views:['alarms','editA'],headline:'Wake up on your schedule.',story:'Set a weekday alarm for work and a slower start for Sunday. Your next enabled alarm stays in view.',points:['Choose individual weekdays or a single date','Adjust the sound, vibration and gradual volume','Set the snooze length that works for you']},
  {name:'Timesheets',icon:'briefcase-business',color:'#2278e7',soft:'#e8f2ff',views:['work','month'],headline:'Know where your hours went.',story:'Check in as work starts, subtract your break and see your total at check-out. Missed a day? Fill it in from the monthly log.',points:['Track work time and overtime','Record leave, holidays and overnight shifts','Export a monthly PDF or CSV report']},
  {name:'Expenses',icon:'wallet',color:'#118660',soft:'#e2f8ef',views:['money','group'],headline:'Keep the split simple.',story:'Log a lunch you paid for or a shared weekend away. See your own spending alongside the balances for each group.',points:['Record personal and shared expenses','Choose the payer and divide the bill equally','Log settlements to update who owes whom']},
  {name:'Calendar',icon:'calendar-days',color:'#da456c',soft:'#ffeaf1',views:['calendar','day'],headline:'See the whole day together.',story:'Find a free afternoon without checking three different lists. Events, reminders and bills appear in your planner.',points:['Move between a monthly view and daily plans','Add meeting times, locations and notes','Jump back to today with one tap']},
  {name:'Bills',icon:'credit-card',color:'#cc7503',soft:'#fff2d8',views:['bills','bill'],headline:'See bills before they’re due.',story:'Keep an eye on rent, subscriptions and credit cards. Check the remaining total before your next payday.',points:['Add a monthly bill or a single due date','Set an alert before the payment is due','Mark a bill paid to update the remaining total']},
  {name:'Tasks',icon:'list-checks',color:'#6252d4',soft:'#eeedff',views:['focus','task'],headline:'Give the next step a name.',story:'Break a larger project into subtasks. Pick the priority, keep the details close and check things off as you go.',points:['Organize today’s work by category','Keep notes with each task','Follow progress across open and completed tasks']},
  {name:'Habits',icon:'flame',color:'#e05a24',soft:'#fff0e8',views:['habits','habit'],headline:'Make a little progress visible.',story:'Build a habit around a quick walk or twenty minutes of reading. Log it once and see the week take shape.',points:['Set a personal goal and reminder time','Review your last seven days','Follow your streak as it grows']}
];
function theme(item){return '--tone:'+item.color+';--soft:'+item.soft}
const rail=$('.tools');
if(rail)tools.forEach((t,i)=>{
  const b=document.createElement('button');b.className='tool';b.style.cssText=theme(t);
  b.innerHTML=icon(t.icon)+t.name;b.onclick=()=>{chooseTool(i);const section=$('#features'); if(section.getBoundingClientRect().top>$('.mast').offsetHeight+5 || section.getBoundingClientRect().top<0)section.scrollIntoView({block:'start',behavior:motion?'smooth':'instant'})};
  rail.append(b);
});
function chooseTool(index){
  const item=tools[index];
  $('#read-guide').href=item.name.toLowerCase();
  $('#read-guide').setAttribute('aria-label','Read the '+item.name.toLowerCase()+' guide');
  $$('.tool').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)));
  $('.feature-wrap').style.cssText=theme(item);
  $('#feature-topic').textContent=item.name;$('#feature-topic').style.color=item.color;
  $('#feature-title').textContent=item.headline;$('#feature-intro').textContent=item.story;
  $('#feature-points').innerHTML=item.points.map(point=>'<li>'+icon('circle-check')+point+'</li>').join('');
  const use=$('#feature-action');use.innerHTML=icon('play')+'Preview '+item.name.toLowerCase();use.dataset.demo=item.views[0];
  [$('#feature-first'),$('#feature-second')].forEach((b,i)=>{
    b.dataset.demo=item.views[i];b.setAttribute('aria-label','Preview '+titles[item.views[i]]);
    render($('.display',b),item.views[i]);
  });
  if(motion)$('.feature-info').animate([{opacity:.4,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:300})
}
if(rail)chooseTool(0);
const moments=[
  ['6:30 AM','Start the morning','Check the next alarm and choose a wake-up sound for workdays.','alarms',1],
  ['9:00 AM','Clock in for work','Start a shift and see which earlier days need a time entry.','live',2],
  ['1:15 PM','Split lunch with friends','Record a shared meal and see each person’s share.','expense',3],
  ['8:30 PM','Close the day','Log a reading session and see how the week is going.','habit',7]
];
let active=0,timer=null,last=0;
const play=$('#autoplay'),track=$('.track div');
function pauseTour(){
  if(!play)return;
  if(timer!==null)clearInterval(timer);timer=null;
  play.innerHTML=icon('play')+'Play tour';play.setAttribute('aria-pressed','false');
}
function showMoment(idx){
  active=idx;last=performance.now();track.style.width=((idx+1)/moments.length*100)+'%';
  $$('.step').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
  const id=moments[idx][3];$('.tour-phone').dataset.demo=id;render($('.tour-phone .display'),id);
}
if(play)moments.forEach(([time,title,desc,id,t],i)=>{
  const b=document.createElement('button');b.className='step';b.style.cssText=theme(tools[t]);
  b.innerHTML=icon(tools[t].icon)+'<span><em>'+time+'</em><b>'+title+'</b><span>'+desc+'</span></span>';
  b.onclick=()=>{pauseTour();showMoment(i)};$('.steps').append(b);
});
if(play)showMoment(0);
if(play)play.onclick=()=>{
  if(timer!==null){pauseTour();return}
  if(active===moments.length-1)showMoment(0);last=performance.now();
  play.innerHTML=icon('pause')+'Pause tour';play.setAttribute('aria-pressed','true');
  timer=setInterval(()=>{
    const fraction=(performance.now()-last)/4800;
    track.style.width=(100*(active+Math.min(fraction,1))/moments.length)+'%';
    if(fraction>=1){if(active===moments.length-1)pauseTour();else showMoment(active+1)}
  },120)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTour()});
$$('[data-info]').forEach(b=>b.onclick=()=>{
  pauseTour();
  $('#info-title').textContent='About DayKosh';
  $('#info-content').innerHTML='<p>DayKosh is a free offline planner for Android and iOS by independent developer Vaibhav Badhe. It brings the small decisions of a workday into one place, from the first alarm to an evening habit.</p><p>The app is currently in development. This preview shows the intended experience with fictional examples. The released app may differ.</p><p><a href="https://www.linkedin.com/in/vaibhavbadhe-flutter/" target="_blank" rel="noopener noreferrer">Contact Vaibhav on LinkedIn</a></p>';
  info.showModal()
});

// Allow the same contact address to be used in a mail app or copied offline.
const copyButton = $('.copy-address');
const copyNotice = $('.copy-notice');
let clearNotice;
copyButton.addEventListener('click',async()=>{
  const address = $('.contact-email a span');
  let copied = false;
  try{
    await navigator.clipboard.writeText(address.textContent);
    copied = true;
  }catch{
    const sel = window.getSelection(), range = document.createRange();
    range.selectNodeContents(address);
    sel.removeAllRanges();
    sel.addRange(range);
    try{copied = document.execCommand('copy')}catch{}
    if(copied)sel.removeAllRanges();
  }
  copyNotice.textContent = copied ? 'Email copied' : 'Email selected. Use Copy to save it.';
  clearTimeout(clearNotice);
  clearNotice = setTimeout(()=>copyNotice.textContent='',copied?2200:5400);
});
