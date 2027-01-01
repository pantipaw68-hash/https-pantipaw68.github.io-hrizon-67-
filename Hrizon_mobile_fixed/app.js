const app = document.getElementById('app');
const toast = document.getElementById('toast');

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
const routes = {
  home: 'Home',
  resources: 'Resources',
  'check-in': 'Check-in',
  community: 'Community',
  'self-check': 'Self-check',
  events: 'Events',
  guidelines: 'Guidelines',
  support: 'Get support'
};
let state = {
  user: JSON.parse(localStorage.getItem('wh-user') || 'null'),
  mood: localStorage.getItem('wh-mood') || '',
  energy: localStorage.getItem('wh-energy') || '3',
  checkinSaved: localStorage.getItem('wh-checkin-saved') === 'true',
  answers: {},
  posts: JSON.parse(localStorage.getItem('wh-posts') || 'null') || [
    { id: 1, author: 'Anonymous colleague', initials: 'AC', time: '2 hours ago', text: 'A gentle reminder to take a proper lunch break today. It makes a real difference to my afternoon focus.', likes: 12, comments: ['Thanks for the reminder!'] },
    { id: 2, author: 'Priya Sharma', initials: 'PS', time: 'Yesterday', text: 'Has anyone found a good way to keep boundaries between work and personal time? I would love to hear what works for you.', likes: 8, comments: [] }
  ],
  registrations: JSON.parse(localStorage.getItem('wh-events') || '[]')
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;' }[c]));
}
function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function setPage(title) {
  document.title = `${title} | Hrizon.67`;
}
function go(page) {
  location.hash = page;
}
function loginPage() {
  setPage('Employee sign-in');
  app.innerHTML = `
    <main class="login-page">
      <section class="login-brand">
        <div>
          <div class="brand"><span class="brand-mark">♥</span><span>Hrizon.67</span></div>
          <h1>Your wellbeing matters, every working day.</h1>
          <p>A private space to check in, find support, and build healthier ways of working together.</p>
          <div class="login-points">
            <div class="login-point"><span>✓</span>Private and confidential employee check-ins</div>
            <div class="login-point"><span>✓</span>Practical resources and professional support</div>
            <div class="login-point"><span>✓</span>A supportive community of colleagues</div>
          </div>
        </div>
        <small>© 2026 Hrizon.67 · Human Resources</small>
      </section>
      <section class="login-panel">
        <form class="login-box" id="login-form">
          <div class="eyebrow">Employee portal</div>
          <h2>Welcome back</h2>
          <p>Sign in to access your wellbeing hub.</p>
          <div class="field"><label for="email">Work email</label><input id="email" type="email" value="alex.morgan@company.com" required autocomplete="email"></div>
          <div class="field"><label for="password">Password</label><div class="password-wrap"><input id="password" type="password" value="wellbeing" required autocomplete="current-password"><button type="button" class="show-password" id="show-password">Show</button></div></div>
          <div class="login-row"><label class="check"><input type="checkbox" checked> Remember me</label><a href="#" id="forgot">Forgot password?</a></div>
          <button class="btn btn-primary btn-block" type="submit">Sign in securely</button>
          <div class="login-security">🔒 Your information is private and confidential</div>
        </form>
      </section>
    </main>`;
  document.getElementById('show-password').onclick = e => {
    const input = document.getElementById('password');
    input.type = input.type === 'password' ? 'text' : 'password';
    e.target.textContent = input.type === 'password' ? 'Show' : 'Hide';
  };
  document.getElementById('forgot').onclick = e => { e.preventDefault(); notify('A password reset link can be sent to your work email.'); };
  document.getElementById('login-form').onsubmit = e => {
    e.preventDefault();
    state.user = { name: 'Alex Morgan', department: 'People & Operations', initials: 'AM' };
    localStorage.setItem('wh-user', JSON.stringify(state.user));
    go('home');
  };
}

function shell(content, route) {
  const nav = Object.entries(routes).map(([key,label]) => `<a href="#${key}" class="${route===key?'active':''}">${label}</a>`).join('');
  app.innerHTML = `
    <header class="topbar">
      <a class="brand" href="#home"><span class="brand-mark">♥</span><span>Hrizon.67</span></a>
      <nav class="nav" id="nav">${nav}</nav>
      <div class="profile">
        <div class="profile-copy"><strong>${escapeHtml(state.user.name)}</strong><span>${escapeHtml(state.user.department)}</span></div>
        <div class="avatar">${escapeHtml(state.user.initials)}</div>
        <button class="signout" id="signout">Sign out</button>
      </div>
      <button class="menu-btn" id="menu-btn" aria-label="Toggle navigation">☰</button>
    </header>
    ${content}
    <footer class="footer">Hrizon.67 · Private employee support · © 2026</footer>`;
  document.getElementById('menu-btn').onclick = () => document.getElementById('nav').classList.toggle('open');
  document.getElementById('signout').onclick = () => {
    state.user = null;
    localStorage.removeItem('wh-user');
    go('login');
  };
  document.querySelectorAll('.nav a').forEach(a => a.onclick = () => document.getElementById('nav').classList.remove('open'));
}
function heading(eyebrow,title,description,chip='') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${chip?`<div class="date-chip">${chip}</div>`:''}</div>`;
}
function page(template, route, title) {
  setPage(title);
  shell(`<main class="page">${template}</main>`, route);
}
function home() {
  page(`
    ${heading('My wellbeing','Good morning, Alex','Here is a simple overview of your wellbeing and useful support.','Wednesday, 1 January')}
    <section class="hero">
      <div><h1>Take a moment for yourself today</h1><p>Small, regular check-ins can help you notice what you need and make wellbeing part of your working day.</p></div>
      <div class="hero-stat"><strong>3 / 7</strong><span>days checked in this week</span></div>
    </section>
    <section class="quick-grid">
      ${quickCard('check-in','✓','Daily check-in','Reflect on how you feel','Check in')}
      ${quickCard('resources','▤','Resources','Explore practical wellbeing guidance','Browse')}
      ${quickCard('community','◎','Community','Connect with colleagues','Join')}
      ${quickCard('support','♡','Get support','Access confidential help','Find help')}
    </section>
    <div class="grid grid-2">
      <section class="card">
        <div class="card-title"><h2>Your wellbeing snapshot</h2><a class="text-link" href="#check-in">View check-in →</a></div>
        <div class="grid grid-2" style="gap:12px">
          ${metric('☀','Good','Current mood')}
          ${metric('⚡','Steady','Energy level')}
          ${metric('◷','7 hours','Average sleep')}
          ${metric('◎','3 days','Check-in streak')}
        </div>
      </section>
      <section class="card">
        <div class="card-title"><h2>Recommended for you</h2><a class="text-link" href="#resources">All resources →</a></div>
        <div class="activity">
          ${activity('↗','Managing work stress','8 min read · Article')}
          ${activity('♪','A mindful pause','5 min · Audio')}
          ${activity('◇','Improving work-life balance','12 min · Guide')}
        </div>
      </section>
    </div>
    <section class="notification" style="margin-top:20px"><span>i</span><div><strong>Remember: you are not alone</strong><p>If things feel difficult, confidential support is available through your HR team and employee assistance provider.</p></div></section>
  `,'home','Home');
}
function quickCard(route,icon,title,text,action) {
  return `<a class="quick-card" href="#${route}"><span class="metric-icon">${icon}</span><div><h3>${title}</h3><p>${text}</p></div></a>`;
}
function metric(icon,value,label) { return `<div class="metric"><span class="metric-icon">${icon}</span><div><h3>${value}</h3><p>${label}</p></div></div>`; }
function activity(icon,title,meta) { return `<div class="activity-row"><span class="activity-icon">${icon}</span><div><strong>${title}</strong><span>${meta}</span></div></div>`; }

const resourceItems = [
  {title:'Managing everyday work stress',category:'Stress management',icon:'↗',desc:'Practical techniques to recognise stress and respond with confidence.',meta:'8 min read · Article'},
  {title:'Build healthier work-life boundaries',category:'Work-life balance',icon:'◇',desc:'Simple habits for protecting time, attention and personal energy.',meta:'12 min read · Guide'},
  {title:'A two-minute mindful reset',category:'Mindfulness',icon:'♪',desc:'A short guided audio to help you pause and regain focus.',meta:'5 min · Audio'},
  {title:'Start a supportive conversation',category:'Communication',icon:'◎',desc:'How to ask for help and check in with a colleague thoughtfully.',meta:'7 min read · Article'},
  {title:'Better sleep for busy people',category:'Rest & recovery',icon:'☾',desc:'Create a realistic evening routine that supports restorative sleep.',meta:'10 min read · Guide'},
  {title:'Recognising burnout early',category:'Mental health',icon:'!',desc:'Understand common signs and know which support options to consider.',meta:'6 min read · Article'}
];
function resources() {
  page(`
    ${heading('Explore','Wellbeing resources','Practical, evidence-informed guidance for everyday wellbeing.','Updated this month')}
    <div class="resource-toolbar">
      <div class="search"><input id="resource-search" placeholder="Search resources"></div>
      <select class="filter" id="resource-filter"><option value="all">All topics</option><option>Stress management</option><option>Work-life balance</option><option>Mindfulness</option><option>Communication</option><option>Rest & recovery</option><option>Mental health</option></select>
    </div>
    <div class="grid grid-3" id="resource-grid">${resourceCards(resourceItems)}</div>
  `,'resources','Resources');
  bindResourceButtons();
  document.getElementById('resource-search').oninput = filterResources;
  document.getElementById('resource-filter').onchange = filterResources;
}
function resourceCards(items) {
  return items.map(x => `<article class="card resource-card"><div class="resource-art">${x.icon}</div><div class="resource-content"><span class="tag">${x.category}</span><h3>${x.title}</h3><p>${x.desc}</p><div class="resource-meta">${x.meta}</div><button class="btn btn-light" data-resource="${escapeHtml(x.title)}">Open resource</button></div></article>`).join('');
}
function filterResources() {
  const q = document.getElementById('resource-search').value.toLowerCase();
  const cat = document.getElementById('resource-filter').value;
  const items = resourceItems.filter(x => (cat==='all'||x.category===cat) && `${x.title} ${x.desc} ${x.category}`.toLowerCase().includes(q));
  document.getElementById('resource-grid').innerHTML = resourceCards(items) || '<div class="card"><h2>No resources found</h2><p>Try a different search or topic.</p></div>';
  bindResourceButtons();
}
function bindResourceButtons() { document.querySelectorAll('[data-resource]').forEach(b => b.onclick = () => notify(`Opening “${b.dataset.resource}”`)); }

function checkin() {
  page(`
    ${heading('Daily check-in','How are you feeling today?','A private moment to reflect. Your responses help you recognise patterns.','Takes about 2 minutes')}
    <div class="checkin-layout">
      <section class="card">
        <h2>Choose the feeling that best fits right now</h2>
        <div class="mood-options">
          ${['Very low','Low','Okay','Good','Great'].map((x,i)=>`<button class="mood ${state.mood===x?'selected':''}" data-mood="${x}"><span>${['😞','🙁','😐','🙂','😄'][i]}</span>${x}</button>`).join('')}
        </div>
        <div class="range-wrap"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><strong>Energy level</strong><strong id="energy-value">${state.energy} / 5</strong></div><input id="energy" type="range" min="1" max="5" value="${state.energy}"><div class="range-label"><span>Very low</span><span>High energy</span></div></div>
        <h2 style="margin-top:24px">What has most affected your wellbeing?</h2>
        <div class="radio-list">
          ${['Workload or deadlines','Relationships or communication','Work-life balance','Personal circumstances','Not sure'].map(x=>`<label class="radio-option"><input type="radio" name="factor" value="${x}"> ${x}</label>`).join('')}
        </div>
        <div class="field"><label for="note">Anything you would like to note? (optional)</label><textarea id="note" placeholder="Write freely — this is for your own reflection."></textarea></div>
        <button class="btn btn-primary" id="save-checkin">Save my check-in</button>
      </section>
      <aside class="card side-card">
        <h3>This week</h3><p>Regular check-ins help you spot changes over time.</p>
        <div class="week">${['M','T','W','T','F','S','S'].map((d,i)=>`<div class="day ${i<3?'done':''}">${d}<span>${i<3?'✓':'–'}</span></div>`).join('')}</div>
        <div class="notification"><span>♡</span><div><strong>Keep it gentle</strong><p>There is no “right” answer. Notice how you feel without judging it.</p></div></div>
      </aside>
    </div>
  `,'check-in','Daily check-in');
  document.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => {
    document.querySelectorAll('[data-mood]').forEach(x=>x.classList.remove('selected'));
    b.classList.add('selected'); state.mood=b.dataset.mood;
  });
  document.getElementById('energy').oninput = e => { state.energy=e.target.value; document.getElementById('energy-value').textContent=`${state.energy} / 5`; };
  document.getElementById('save-checkin').onclick = () => {
    if(!state.mood) return notify('Please choose how you feel today.');
    localStorage.setItem('wh-mood',state.mood); localStorage.setItem('wh-energy',state.energy); localStorage.setItem('wh-checkin-saved','true');
    state.checkinSaved=true; notify('Your daily check-in has been saved.');
  };
}

function community() {
  page(`
    ${heading('Community exchange','Connect with colleagues','Share experiences and practical ideas in a respectful, supportive space.','Private employee community')}
    <div class="community-layout">
      <div>
        <section class="card composer">
          <div class="card-title"><h2>Start a conversation</h2><span class="tag">Be kind · Be respectful</span></div>
          <textarea id="post-text" placeholder="What would you like to share or ask?"></textarea>
          <div class="composer-bottom"><label class="check"><input id="anonymous" type="checkbox"> Post anonymously</label><button class="btn btn-primary" id="post-btn">Post message</button></div>
        </section>
        <div id="posts">${postCards()}</div>
      </div>
      <aside>
        <section class="card side-card" style="margin-bottom:18px"><h3>Community guidelines</h3><p>Please keep conversations supportive and confidential.</p><div class="guideline-list"><div class="guideline-item"><strong>Be respectful</strong><span>Listen and avoid judgement.</span></div><div class="guideline-item"><strong>Protect privacy</strong><span>Do not share personal details.</span></div><div class="guideline-item"><strong>Stay supportive</strong><span>Share ideas, not medical advice.</span></div></div></section>
        <section class="notification"><span>i</span><div><strong>Need more support?</strong><p>Community conversations are not monitored as an emergency service. <a class="text-link" href="#support">Get confidential help</a>.</p></div></section>
      </aside>
    </div>
  `,'community','Community Exchange');
  document.getElementById('post-btn').onclick = () => {
    const text=document.getElementById('post-text').value.trim();
    if(!text) return notify('Please write a message before posting.');
    state.posts.unshift({id:Date.now(),author:document.getElementById('anonymous').checked?'Anonymous colleague':state.user.name,initials:document.getElementById('anonymous').checked?'AC':state.user.initials,time:'Just now',text,likes:0,comments:[]});
    localStorage.setItem('wh-posts',JSON.stringify(state.posts)); document.getElementById('posts').innerHTML=postCards(); bindPosts(); document.getElementById('post-text').value=''; notify('Your message has been posted.');
  };
  bindPosts();
}
function postCards() {
  return state.posts.map(p=>`<article class="card post"><div class="post-head"><div class="avatar">${escapeHtml(p.initials)}</div><div><strong>${escapeHtml(p.author)}</strong><span>${escapeHtml(p.time)}</span></div></div><p>${escapeHtml(p.text)}</p><div class="post-actions"><button class="like ${p.liked?'liked':''}" data-like="${p.id}">♡ ${p.likes}</button><button data-comment="${p.id}">◯ ${p.comments.length} comments</button></div><div id="comments-${p.id}" class="${p.comments.length?'':'hidden'}">${p.comments.map(c=>`<div class="notification" style="margin-top:12px"><span>•</span><p>${escapeHtml(c)}</p></div>`).join('')}</div><div class="comment-box hidden" id="comment-form-${p.id}"><input placeholder="Add a supportive comment"><button class="btn btn-light" data-send="${p.id}">Send</button></div></article>`).join('');
}
function bindPosts() {
  document.querySelectorAll('[data-like]').forEach(b=>b.onclick=()=>{const p=state.posts.find(x=>x.id==b.dataset.like);p.liked=!p.liked;p.likes+=p.liked?1:-1;localStorage.setItem('wh-posts',JSON.stringify(state.posts));document.getElementById('posts').innerHTML=postCards();bindPosts();});
  document.querySelectorAll('[data-comment]').forEach(b=>b.onclick=()=>document.getElementById(`comment-form-${b.dataset.comment}`).classList.toggle('hidden'));
  document.querySelectorAll('[data-send]').forEach(b=>b.onclick=()=>{const input=b.previousElementSibling;const text=input.value.trim();if(!text)return;const p=state.posts.find(x=>x.id==b.dataset.send);p.comments.push(text);localStorage.setItem('wh-posts',JSON.stringify(state.posts));document.getElementById('posts').innerHTML=postCards();bindPosts();notify('Comment added');});
}

const questions = [
  'In the past two weeks, have you found it difficult to switch off from work?',
  'Have you felt overwhelmed by your workload or responsibilities?',
  'Have you noticed changes in sleep, concentration or mood?',
  'Have you felt able to ask for help when you needed it?',
  'Do you feel you have enough time for rest and personal life?'
];
function selfCheck() {
  page(`
    ${heading('Stress self-check','A quick wellbeing reflection','This is not a diagnosis. Use the result as a prompt to reflect and seek support if needed.','5 questions')}
    <div class="checkin-layout">
      <section class="card"><div id="questions">${questions.map((q,i)=>`<div class="question"><h3>${i+1}. ${q}</h3><div class="answer-options">${['Never','Sometimes','Often','Very often'].map((a,j)=>`<button class="answer" data-q="${i}" data-a="${j}">${a}</button>`).join('')}</div></div>`).join('')}</div><button class="btn btn-primary" id="calculate">See my reflection</button><div id="score"></div></section>
      <aside class="card side-card"><h3>Understand your result</h3><p>This self-check gives a simple indication of stress load. It does not replace professional advice.</p><div class="notification"><span>i</span><div><strong>Need to talk?</strong><p>If stress is affecting your daily life, confidential support is available.</p></div></div><a class="btn btn-teal" style="margin-top:16px" href="#support">Get support</a></aside>
    </div>
  `,'self-check','Stress Self-check');
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{document.querySelectorAll(`[data-q="${b.dataset.q}"]`).forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.answers[b.dataset.q]=Number(b.dataset.a);});
  document.getElementById('calculate').onclick=()=>{if(Object.keys(state.answers).length<questions.length)return notify('Please answer all five questions.');const score=Object.values(state.answers).reduce((a,b)=>a+b,0);const level=score<=5?'Low current stress load':score<=10?'Moderate current stress load':'High current stress load';document.getElementById('score').innerHTML=`<div class="score-box"><strong>${score}/15</strong><h3>${level}</h3><p>Consider taking a pause, talking to someone you trust, or accessing workplace support.</p></div>`;};
}

const events = [
  {id:1,day:'08',month:'JAN',title:'Mindful mornings: a guided reset',desc:'A calm, practical session to start the day with greater focus.',time:'10:00–10:30',place:'Online · Teams',spots:'18 places available'},
  {id:2,day:'15',month:'JAN',title:'Setting healthy work boundaries',desc:'Explore realistic strategies for protecting time and energy.',time:'14:00–15:00',place:'Learning Studio',spots:'12 places available'},
  {id:3,day:'22',month:'JAN',title:'Workload and wellbeing conversation',desc:'An open workshop for managers and employees.',time:'11:00–12:00',place:'Online · Teams',spots:'24 places available'}
];
function eventsPage() {
  page(`${heading('Workshops & events','Learn and connect','Join practical sessions designed to support healthier working lives.','January 2026')}<div class="grid grid-3">${events.map(e=>`<article class="card event-card"><div class="event-date"><strong>${e.day}</strong><span>${e.month}<br>2026</span></div><div class="event-body"><h3>${e.title}</h3><p>${e.desc}</p><div class="event-meta"><span>◷ ${e.time}</span><span>⌖ ${e.place}</span></div><div class="event-footer"><span class="capacity">${e.spots}</span><button class="btn ${state.registrations.includes(e.id)?'btn-light':'btn-primary'}" data-event="${e.id}">${state.registrations.includes(e.id)?'Registered ✓':'Register'}</button></div></div></article>`).join('')}</div>`,'events','Workshops & Events');
  document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{const id=Number(b.dataset.event);if(state.registrations.includes(id)){state.registrations=state.registrations.filter(x=>x!==id);notify('Registration cancelled.');}else{state.registrations.push(id);notify('You are registered. A calendar reminder has been prepared.');}localStorage.setItem('wh-events',JSON.stringify(state.registrations));eventsPage();});
}

function guidelines() {
  const faqs=[
    ['How is my check-in information used?','Your check-in is stored privately for personal reflection. It should not be used to make employment decisions.'],
    ['What can I share in Community Exchange?','Share general experiences and supportive ideas. Avoid names, confidential client information or personal health details.'],
    ['What should I do if I feel unsafe at work?','Move to a safe place and contact your manager, HR team or emergency services. Use Get support for immediate workplace options.'],
    ['Can I use the platform outside working hours?','Yes. Access is available whenever you need it. Please use emergency services if you require urgent physical or mental health help.']
  ];
  page(`
    ${heading('Guidelines','Using Hrizon.67','Clear expectations for a safe, respectful and confidential platform.','Employee guidance')}
    <section class="card" style="margin-bottom:20px"><h2 style="margin-bottom:14px">Our shared principles</h2><div class="grid grid-3">${[['Respect','Treat colleagues with empathy and without judgement.'],['Privacy','Keep personal and workplace information confidential.'],['Support','Share helpful resources and encourage professional help where needed.']].map(x=>`<div><h3 style="color:var(--navy);font-size:14px">${x[0]}</h3><p style="color:var(--muted);font-size:12px">${x[1]}</p></div>`).join('')}</div></section>
    <h2 style="color:var(--navy);margin:26px 0 14px">Frequently asked questions</h2>
    ${faqs.map((x,i)=>`<div class="accordion ${i===0?'open':''}"><button class="accordion-head">${x[0]}<span>＋</span></button><div class="accordion-body">${x[1]}</div></div>`).join('')}
  `,'guidelines','Guidelines');
  document.querySelectorAll('.accordion-head').forEach(b=>b.onclick=()=>{const a=b.parentElement;a.classList.toggle('open');b.querySelector('span').textContent=a.classList.contains('open')?'−':'＋';});
}

function support() {
  page(`
    ${heading('Get support','You do not have to face this alone','Choose a support route that feels right for you. All options are confidential.','Confidential support')}
    <div class="support-grid">
      ${[['♡','Employee Assistance Programme','Free, confidential counselling and practical advice.','Open EAP portal'],['◎','HR wellbeing team','Speak with a trained wellbeing contact about workplace support.','Contact HR'],['⌖','Your manager','A private conversation about adjustments or workload.','Prepare for a conversation']].map(x=>`<section class="card support-card"><span class="metric-icon">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p><button class="btn btn-primary" data-support="${x[3]}">${x[3]}</button></section>`).join('')}
    </div>
    <section class="crisis"><strong>If you feel unsafe or at immediate risk</strong>Contact local emergency services now or go to the nearest emergency department. For urgent mental health support, call your local crisis line.</section>
    <h2 style="color:var(--navy);margin:28px 0 14px">Prepare a conversation</h2>
    <section class="card"><div class="field"><label for="support-topic">What would you like help with?</label><select id="support-topic"><option>Workload or deadlines</option><option>Stress or mental wellbeing</option><option>Work-life balance</option><option>Workplace conflict</option><option>Health adjustment or accommodation</option></select></div><div class="field"><label for="support-message">Optional message for HR</label><textarea id="support-message" placeholder="Keep this brief — you can discuss details privately."></textarea></div><button class="btn btn-teal" id="request-support">Request confidential contact</button></section>
  `,'support','Get Support');
  document.querySelectorAll('[data-support]').forEach(b=>b.onclick=()=>notify(`${b.dataset.support} request started — a secure contact route is available.`));
  document.getElementById('request-support').onclick=()=>notify('Your confidential request has been prepared. An HR wellbeing contact will follow up.');
}

function router() {
  const route = location.hash.slice(1) || (state.user ? 'home' : 'login');
  if(route==='login') return loginPage();
  if(!state.user) { go('login'); return; }
  if(route==='home') home();
  else if(route==='resources') resources();
  else if(route==='check-in') checkin();
  else if(route==='community') community();
  else if(route==='self-check') selfCheck();
  else if(route==='events') eventsPage();
  else if(route==='guidelines') guidelines();
  else if(route==='support') support();
  else go('home');
}
window.addEventListener('hashchange', router);
document.addEventListener('click', e => {
  if(e.target.closest('[data-resource]')) bindResourceButtons();
});
router();
