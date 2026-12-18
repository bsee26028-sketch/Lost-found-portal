/* FindIt Pro — Campus Lost & Found Portal (static demo, data in localStorage) */
const CFG = { ADMIN_USER: 'admin', ADMIN_PASS: 'Admin@123' };   // demo admin login — change here
const K = { items:'fi2_items', claims:'fi2_claims', users:'fi2_users', session:'fi2_session' };
const STATUSES = ['Submitted','Under Review','Published','Matched','Resolved','Rejected'];
const CATS = ['Electronics','Documents','Accessories','Personal Items','Other'];
const ICONS = {Electronics:'🎧',Documents:'🪪',Accessories:'🎒','Personal Items':'🧴',Other:'📦'};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const today = () => new Date().toISOString().slice(0,10);
const now = () => new Date().toISOString();
const fmt = t => { const d = new Date(t); return isNaN(d) ? t : d.toLocaleString([], {dateStyle:'medium', timeStyle:'short'}); };
function hash(s){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(16)}

/* ---------- seed data ---------- */
const tl = (d, s, n) => ({ts: d + 'T09:00:00', status: s, note: n});
const mk = (id,type,name,category,location,date,description,reporter,icon,tone,status,extra={}) => ({
  id, ref:'FI-2026-' + String(id).padStart(4,'0'), type, name, category, location, date, description,
  reporterName: reporter, reporterContact: extra.contact || '', reporterEmail: extra.email || '', icon, tone, status,
  timeline: [tl(date,'Submitted','Report received.'), ...(status!=='Submitted' ? [tl(date,status,'Status updated by admin.')] : [])], adminNote:''
});
const seedItems = () => [
 mk(1,'Lost','Black Wireless Headphones','Electronics','Central Library','2026-12-16','Black over-ear headphones in a soft carrying case. Possibly left near the study tables.','Ayesha Khan','🎧','','Published',{contact:'0300-1111111',email:'demo@student.edu'}),
 mk(2,'Found','Student ID Card','Documents','Cafeteria','2026-12-17','A student ID card was found near the cafeteria entrance. The owner should verify identifying details.','Hamza Ali','🪪','green','Published',{contact:'hamza@campus.edu'}),
 mk(3,'Lost','Blue Water Bottle','Personal Items','Engineering Block','2026-12-15','Reusable blue bottle with a small sticker on the side.','Sara Ahmed','🧴','gold','Published',{contact:'sara@campus.edu'}),
 mk(4,'Found','Set of Keys','Accessories','Parking Area','2026-12-17','A small set of keys with a metal keychain. Found near the main parking area.','Usman Raza','🔑','green','Published',{contact:'0312-2222222'}),
 mk(5,'Lost','Scientific Calculator','Electronics','Room EE-204','2026-12-14','Scientific calculator with a grey cover. Name may be written on the back.','Bilal Shah','🧮','','Published',{contact:'bilal@campus.edu'}),
 mk(6,'Found','Grey Backpack','Accessories','Sports Complex','2026-12-13','Grey backpack found after afternoon activities. Please describe contents to claim.','Mariam Noor','🎒','green','Matched',{contact:'mariam@campus.edu'}),
 mk(7,'Lost','USB Flash Drive','Electronics','Computer Lab','2026-12-12','Small silver USB drive containing class project files.','Daniyal','💾','gold','Published',{contact:'daniyal@campus.edu'}),
 mk(8,'Found','Notebook','Other','Lecture Hall 3','2026-12-11','A ruled notebook with handwritten course notes. Found on a front desk.','Zainab','📓','green','Resolved',{contact:'zainab@campus.edu'}),
 mk(9,'Lost','Black Leather Wallet','Accessories','Main Gate','2026-12-18','Black leather wallet with student card and some cash.','Demo Student','👛','gold','Under Review',{contact:'demo@student.edu',email:'demo@student.edu'})
];
const seedUsers = () => [{id:1,name:'Demo Student',email:'demo@student.edu',pass:hash('Student@123'),created:now()}];

let items = load(K.items, null) || seedItems();
let claims = load(K.claims, []);
let users = load(K.users, null) || seedUsers();
let session = load(K.session, null);
const persist = () => { localStorage.setItem(K.items, JSON.stringify(items)); localStorage.setItem(K.claims, JSON.stringify(claims)); localStorage.setItem(K.users, JSON.stringify(users)); };
persist();

/* ---------- helpers ---------- */
const isAdmin = () => session && session.role === 'admin';
const isClient = () => session && session.role === 'client';
const me = () => isClient() ? users.find(u => u.email === session.email) : null;
const badge = s => `<span class="badge b-${String(s).replace(/\s/g,'').toLowerCase()}">${esc(s)}</span>`;
const isPublic = x => x.status === 'Published' || x.status === 'Matched' || x.status === 'Resolved';
const nextId = () => Math.max(0, ...items.map(i => i.id)) + 1;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}
function openModal(html){$('#modalBox').innerHTML=html;$('#modal').classList.add('show')}
function closeModal(){$('#modal').classList.remove('show')}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
const go = h => { location.hash = h; };
const timeline = list => `<ul class="timeline">${list.slice().reverse().map(t=>`<li><b>${esc(t.status)}</b> ${t.note?'— '+esc(t.note):''}<small>${fmt(t.ts)}</small></li>`).join('')}</ul>`;
const catOptions = (all) => (all?'<option value="all">All categories</option>':'') + CATS.map(c=>`<option>${c}</option>`).join('');

/* ---------- navigation ---------- */
function renderNav(){
  const r = currentRoute();
  const l = (h, t, cls='') => `<a href="#/${h}" class="${cls} ${r===h?'active':''}">${t}</a>`;
  let html = l('home','Home') + l('browse','Browse Items') + l('report','Report Item') + l('track','Track Report');
  if (isAdmin()) html += l('admin','Admin Dashboard') + `<a href="#" onclick="A.logout();return false">Logout</a>`;
  else if (isClient()) html += l('my','My Account') + `<a href="#" onclick="A.logout();return false">Logout</a>`;
  else html += l('login','Login','') + l('register','Sign Up','cta');
  $('#navlinks').innerHTML = html; $('#navlinks').classList.remove('open');
}
$('#menuBtn').onclick = () => $('#navlinks').classList.toggle('open');
const currentRoute = () => (location.hash.replace(/^#\/?/,'') || 'home').split('?')[0];

/* ---------- views ---------- */
const views = {};

function card(x){
  return `<div class="item"><div class="art ${x.tone||''}"><span class="pill ${x.type==='Lost'?'lost':''}">${x.type}</span>${x.icon||'📦'}</div>
  <div class="item-body"><h3>${esc(x.name)}</h3><div class="meta"><span>📍 ${esc(x.location)}</span><span>📅 ${esc(x.date)}</span><span>${esc(x.category)}</span></div>
  <p>${esc(x.description.length>95?x.description.slice(0,95)+'…':x.description)}</p>
  <div class="item-foot">${badge(x.status)}<button class="linkbtn" onclick="A.details(${x.id})">View details →</button></div></div></div>`;
}

views.home = () => {
  const pub = items.filter(isPublic);
  $('#view').innerHTML = `
  <section class="hero"><div class="container hero-grid"><div>
    <div class="eyebrow">Campus Lost &amp; Found</div><h1>Lost something? Found something? Let's reunite it.</h1>
    <p>Report lost belongings, list found items, and track every step of your report — from submission to return.</p>
    <form class="hero-search" onsubmit="return A.heroSearch(event)"><input id="heroQ" placeholder="Search for headphones, ID card, keys…"><button class="btn btn-primary">Search</button></form>
    <div class="hero-actions"><a class="btn btn-primary" href="#/report">Report an item</a><a class="btn btn-light" href="#/track">Track my report</a></div>
  </div><div class="hero-panel"><div style="font-size:34px;font-weight:850;letter-spacing:-1px">FindIt</div><p style="font-size:14px;margin:4px 0 20px">Live campus statistics</p>
    <div class="statline"><div><strong>${items.length}</strong><span>Total reports</span></div><div><strong>${items.filter(x=>x.type==='Found'&&isPublic(x)&&x.status!=='Resolved').length}</strong><span>Found items</span></div><div><strong>${items.filter(x=>x.status==='Resolved').length}</strong><span>Reunited</span></div></div></div></div></section>
  <div class="container wrap">
    <div class="section-head"><div><h2>Latest listings</h2><p>Recently approved reports from across campus.</p></div><a class="btn btn-outline" href="#/browse">View all</a></div>
    <div class="grid">${pub.slice().sort((a,b)=>b.id-a.id).slice(0,6).map(card).join('')}</div>
    <div class="section-head" style="margin-top:46px"><div><h2>How it works</h2></div></div>
    <div class="steps" style="margin-top:0">
      <div class="step"><div class="n">1</div><h4>Report</h4><p>Anyone can submit a lost or found report — no account needed.</p></div>
      <div class="step"><div class="n">2</div><h4>Review</h4><p>Campus admins verify the report and publish it.</p></div>
      <div class="step"><div class="n">3</div><h4>Match</h4><p>Owners and finders send identification requests.</p></div>
      <div class="step"><div class="n">4</div><h4>Track</h4><p>Log in or use your tracking ID to follow the status.</p></div>
    </div>
  </div>`;
};

const F = {q:'', type:'all', cat:'all'};
views.browse = () => {
  $('#view').innerHTML = `<div class="container wrap"><div class="section-head"><div><h2>Browse items</h2><p>Only admin-approved reports are shown publicly. Contact details stay private.</p></div><a class="btn btn-primary" href="#/report">+ Report item</a></div>
  <div class="filters"><input class="control" id="fq" placeholder="Search item, description, location…" value="${esc(F.q)}" oninput="A.filter()">
  <select class="control" id="ft" onchange="A.filter()"><option value="all">All reports</option><option value="Lost">Lost items</option><option value="Found">Found items</option></select>
  <select class="control" id="fc" onchange="A.filter()">${catOptions(true)}</select></div><div class="grid" id="grid"></div></div>`;
  $('#ft').value = F.type; $('#fc').value = F.cat; drawGrid();
};
function drawGrid(){
  const q = F.q.toLowerCase();
  const list = items.filter(isPublic).filter(x => (F.type==='all'||x.type===F.type) && (F.cat==='all'||x.category===F.cat) &&
    (!q || [x.name,x.description,x.location,x.category].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.id-a.id);
  $('#grid').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">No matching items found. Try a different search or filter.</div>';
}

views.report = () => {
  const u = me();
  $('#view').innerHTML = `<div class="container wrap"><div class="section-head"><div><h2>Report an item</h2><p>${u?'Reporting as '+esc(u.name)+'.':'No account needed — you will receive a tracking ID. <a href="#/login">Log in</a> to keep all reports in your account.'}</p></div></div>
  <div class="card"><form class="form two" onsubmit="return A.submitReport(event)">
   <div><label>Report type</label><select class="control" id="r_type"><option>Lost</option><option>Found</option></select></div>
   <div><label>Category</label><select class="control" id="r_cat">${catOptions()}</select></div>
   <div><label>Item name *</label><input class="control" id="r_name" required maxlength="80" placeholder="e.g. Black wallet"></div>
   <div><label>Location *</label><input class="control" id="r_loc" required maxlength="80" placeholder="e.g. Central Library"></div>
   <div><label>Date *</label><input class="control" type="date" id="r_date" required value="${today()}" max="${today()}"></div>
   <div><label>Your name *</label><input class="control" id="r_by" required maxlength="60" value="${esc(u?u.name:'')}"></div>
   <div class="full"><label>Contact (email or phone) *</label><input class="control" id="r_contact" required maxlength="80" value="${esc(u?u.email:'')}"><div class="hint">Only campus admins can see this. Use the same contact later to track your report.</div></div>
   <div class="full"><label>Description *</label><textarea class="control" id="r_desc" required maxlength="500" placeholder="Colour, brand, marks, contents… (don't include passwords or ID numbers)"></textarea></div>
   <div class="full"><button class="btn btn-primary">Submit report</button></div></form></div></div>`;
};

views.track = () => {
  $('#view').innerHTML = `<div class="container wrap"><div class="narrow"><div class="section-head"><div><h2>Track a report</h2><p>Enter your tracking ID and the contact you used.</p></div></div>
  <div class="card"><form class="form" onsubmit="return A.doTrack(event)"><div><label>Tracking ID</label><input class="control" id="t_ref" placeholder="FI-2026-0009" required></div>
  <div><label>Contact (email or phone)</label><input class="control" id="t_contact" required></div><button class="btn btn-primary">Check status</button></form></div><div id="trackResult" style="margin-top:18px"></div></div></div>`;
};

views.login = () => {
  $('#view').innerHTML = `<div class="container wrap"><div class="narrow"><div class="card"><h2 style="margin-top:0;color:var(--navy)">Client login</h2><p class="muted" style="font-size:14px">View your reports, status updates and claim requests.</p>
  <div id="authMsg"></div><form class="form" onsubmit="return A.clientLogin(event)"><div><label>Email</label><input class="control" id="l_email" type="email" required></div>
  <div><label>Password</label><input class="control" id="l_pass" type="password" required></div><button class="btn btn-primary btn-block">Log in</button></form>
  <p style="font-size:13px;text-align:center">No account? <a href="#/register">Sign up</a> · <a href="#/admin-login">Admin login</a></p>
  <div class="creds"><b>Demo client:</b> <code>demo@student.edu</code> / <code>Student@123</code></div></div></div></div>`;
};
views.register = () => {
  $('#view').innerHTML = `<div class="container wrap"><div class="narrow"><div class="card"><h2 style="margin-top:0;color:var(--navy)">Create client account</h2>
  <div id="authMsg"></div><form class="form" onsubmit="return A.register(event)"><div><label>Full name</label><input class="control" id="g_name" required maxlength="60"></div>
  <div><label>Email</label><input class="control" id="g_email" type="email" required></div>
  <div><label>Password (min 6 characters)</label><input class="control" id="g_pass" type="password" minlength="6" required></div><button class="btn btn-primary btn-block">Sign up</button></form>
  <p style="font-size:13px;text-align:center">Already registered? <a href="#/login">Log in</a></p></div></div></div>`;
};
views['admin-login'] = () => {
  $('#view').innerHTML = `<div class="container wrap"><div class="narrow"><div class="card"><h2 style="margin-top:0;color:var(--navy)">Admin login</h2><p class="muted" style="font-size:14px">Authorised campus staff only.</p>
  <div id="authMsg"></div><form class="form" onsubmit="return A.adminLogin(event)"><div><label>Username</label><input class="control" id="a_user" autocomplete="off" required></div>
  <div><label>Password</label><input class="control" id="a_pass" type="password" required></div><button class="btn btn-primary btn-block">Log in as admin</button></form>
  <div class="creds"><b>Demo admin:</b> username <code>${CFG.ADMIN_USER}</code> · password <code>${CFG.ADMIN_PASS}</code></div></div></div></div>`;
};

views.my = () => {
  if (!isClient()) return go('/login');
  const u = me(); const mine = items.filter(x => x.reporterEmail === u.email || x.reporterContact === u.email).sort((a,b)=>b.id-a.id);
  const myClaims = claims.filter(c => c.email === u.email).sort((a,b)=>b.id-a.id);
  $('#view').innerHTML = `<div class="container wrap"><div class="section-head"><div><h2>Welcome, ${esc(u.name)}</h2><p>Your reports and their current status.</p></div><a class="btn btn-primary" href="#/report">+ New report</a></div>
  <div class="stats four"><div class="metric"><strong>${mine.length}</strong><span>My reports</span></div><div class="metric"><strong>${mine.filter(x=>['Submitted','Under Review'].includes(x.status)).length}</strong><span>Awaiting review</span></div>
  <div class="metric"><strong>${mine.filter(x=>['Published','Matched'].includes(x.status)).length}</strong><span>Published / matched</span></div><div class="metric"><strong>${mine.filter(x=>x.status==='Resolved').length}</strong><span>Resolved</span></div></div>
  <h3>My reports</h3>${mine.length?mine.map(x=>`<div class="rcard"><div class="rcard-head"><div><h4>${esc(x.name)}</h4><div class="muted" style="font-size:12px">${x.type} · ${esc(x.location)} · ${esc(x.date)} · ID <b>${x.ref}</b></div></div>${badge(x.status)}</div>${timeline(x.timeline)}${x.adminNote?`<div class="alert info" style="margin:10px 0 0"><b>Admin note:</b> ${esc(x.adminNote)}</div>`:''}</div>`).join(''):'<div class="empty">No reports yet. Use “Report Item” to submit one.</div>'}
  <h3 style="margin-top:30px">My claim / identification requests</h3>${myClaims.length?`<div class="table-wrap"><table><tr><th>Item</th><th>Message</th><th>Sent</th><th>Status</th></tr>${myClaims.map(c=>`<tr><td>${esc((items.find(i=>i.id===c.itemId)||{}).name||'Removed item')}</td><td>${esc(c.message)}</td><td>${fmt(c.ts)}</td><td>${badge(c.status)}</td></tr>`).join('')}</table></div>`:'<div class="empty">No claim requests yet.</div>'}</div>`;
};

let adminTab = 'overview'; const AF = {q:'', status:'all', type:'all'};
views.admin = () => {
  if (!isAdmin()) return go('/admin-login');
  const pend = claims.filter(c=>c.status==='Pending').length;
  const tabs = [['overview','Overview'],['reports','Reports ('+items.length+')'],['claims','Claims ('+pend+' pending)'],['users','Clients ('+users.length+')']];
  let body = '';
  if (adminTab==='overview') {
    const max = Math.max(1, ...STATUSES.map(s=>items.filter(i=>i.status===s).length));
    body = `<div class="stats"><div class="metric"><strong>${items.length}</strong><span>Total reports</span></div><div class="metric"><strong>${items.filter(x=>['Submitted','Under Review'].includes(x.status)).length}</strong><span>Need review</span></div>
    <div class="metric"><strong>${items.filter(x=>x.type==='Lost').length}</strong><span>Lost</span></div><div class="metric"><strong>${items.filter(x=>x.type==='Found').length}</strong><span>Found</span></div><div class="metric"><strong>${pend}</strong><span>Pending claims</span></div></div>
    <div class="split"><div class="card bars"><h3 style="margin-top:0">Reports by status</h3>${STATUSES.map(s=>{const n=items.filter(i=>i.status===s).length;return `<div class="bar"><span>${s}</span><div class="track"><div class="fill" style="width:${n/max*100}%"></div></div><b>${n}</b></div>`}).join('')}</div>
    <div class="card"><h3 style="margin-top:0">Needs your attention</h3>${items.filter(x=>['Submitted','Under Review'].includes(x.status)).map(x=>`<p style="margin:10px 0;font-size:14px"><b>${esc(x.name)}</b> ${badge(x.status)}<br><button class="linkbtn" onclick="A.adminView(${x.id})">Review →</button></p>`).join('')||'<p class="muted">All caught up 🎉</p>'}</div></div>
    <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-outline" onclick="A.exportCSV()">↓ Export CSV</button><button class="btn btn-danger" onclick="A.resetDemo()">Reset demo data</button></div>`;
  } else if (adminTab==='reports') {
    body = `<div class="filters"><input class="control" id="aq" placeholder="Search name, reporter, ref…" value="${esc(AF.q)}" oninput="A.afilter()"><select class="control" id="as" onchange="A.afilter()"><option value="all">All statuses</option>${STATUSES.map(s=>`<option>${s}</option>`).join('')}</select><select class="control" id="at" onchange="A.afilter()"><option value="all">Lost &amp; Found</option><option>Lost</option><option>Found</option></select></div>
    <div class="table-wrap"><table><thead><tr><th>Ref</th><th>Item</th><th>Type</th><th>Reporter</th><th>Contact</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody id="arows"></tbody></table></div>`;
  } else if (adminTab==='claims') {
    body = claims.length?`<div class="table-wrap"><table><tr><th>Item</th><th>Claimant</th><th>Contact</th><th>Message</th><th>Sent</th><th>Status</th><th>Actions</th></tr>${claims.slice().sort((a,b)=>b.id-a.id).map(c=>`<tr><td>${esc((items.find(i=>i.id===c.itemId)||{}).name||'Removed')}</td><td>${esc(c.name)}</td><td>${esc(c.contact)}</td><td>${esc(c.message)}</td><td>${fmt(c.ts)}</td><td>${badge(c.status)}</td><td class="actions">${c.status==='Pending'?`<button class="btn btn-green btn-sm" onclick="A.claimStatus(${c.id},'Approved')">Approve</button><button class="btn btn-danger btn-sm" onclick="A.claimStatus(${c.id},'Declined')">Decline</button>`:''}</td></tr>`).join('')}</table></div>`:'<div class="empty">No claim requests yet.</div>';
  } else {
    body = `<div class="table-wrap"><table><tr><th>Name</th><th>Email</th><th>Registered</th><th>Reports</th></tr>${users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${fmt(u.created)}</td><td>${items.filter(i=>i.reporterEmail===u.email).length}</td></tr>`).join('')}</table></div>`;
  }
  $('#view').innerHTML = `<div class="container wrap"><div class="section-head"><div><h2>Admin dashboard</h2><p>Review, approve and manage every report submitted by visitors.</p></div></div>
  <div class="tabs">${tabs.map(t=>`<button class="${adminTab===t[0]?'active':''}" onclick="A.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>${body}</div>`;
  if (adminTab==='reports') drawAdminRows();
};
function drawAdminRows(){
  const q = AF.q.toLowerCase();
  const list = items.filter(x => (AF.status==='all'||x.status===AF.status)&&(AF.type==='all'||x.type===AF.type)&&(!q||[x.name,x.ref,x.reporterName,x.reporterContact,x.location].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.id-a.id);
  $('#arows').innerHTML = list.map(x=>`<tr><td><b>${x.ref}</b></td><td>${esc(x.name)}<small>${esc(x.location)}</small></td><td>${x.type}</td><td>${esc(x.reporterName)}</td><td>${esc(x.reporterContact)}</td><td>${esc(x.date)}</td><td>${badge(x.status)}</td>
  <td class="actions"><button class="btn btn-outline btn-sm" onclick="A.adminView(${x.id})">Manage</button><button class="btn btn-danger btn-sm" onclick="A.remove(${x.id})">Delete</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted" style="text-align:center;padding:30px">No reports match.</td></tr>';
  $('#as').value = AF.status; $('#at').value = AF.type;
}

/* ---------- actions ---------- */
const A = window.A = {
  heroSearch(e){e.preventDefault();F.q=$('#heroQ').value;F.type='all';F.cat='all';go('/browse');return false},
  filter(){F.q=$('#fq').value;F.type=$('#ft').value;F.cat=$('#fc').value;drawGrid()},
  afilter(){AF.q=$('#aq').value;AF.status=$('#as').value;AF.type=$('#at').value;drawAdminRows()},
  tab(t){adminTab=t;views.admin()},

  submitReport(e){e.preventDefault();
    const u = me(), cat = $('#r_cat').value, id = nextId();
    const x = {id, ref:'FI-2026-'+String(id).padStart(4,'0'), type:$('#r_type').value, name:$('#r_name').value.trim(), category:cat, location:$('#r_loc').value.trim(), date:$('#r_date').value,
      description:$('#r_desc').value.trim(), reporterName:$('#r_by').value.trim(), reporterContact:$('#r_contact').value.trim(), reporterEmail:u?u.email:'', icon:ICONS[cat]||'📦',
      tone:$('#r_type').value==='Found'?'green':'', status:'Submitted', timeline:[{ts:now(),status:'Submitted',note:'Report received and waiting for admin review.'}], adminNote:''};
    items.push(x); persist();
    $('#view').innerHTML = `<div class="container wrap"><div class="narrow"><div class="card"><div class="alert ok"><b>Report submitted!</b> Admins will review it shortly.</div>
      <p>Your tracking ID:</p><h2 style="letter-spacing:1px;color:var(--navy);margin:6px 0">${x.ref}</h2><p class="muted" style="font-size:13px">Save this ID. Use it with your contact (<b>${esc(x.reporterContact)}</b>) on the Track page${u?', or see it in My Account':''}.</p>
      <div class="actions" style="margin-top:14px"><a class="btn btn-primary" href="#/track">Track report</a><a class="btn btn-light" href="#/report">Submit another</a></div></div></div></div>`;
    return false},

  doTrack(e){e.preventDefault();
    const ref = $('#t_ref').value.trim().toUpperCase(), c = $('#t_contact').value.trim().toLowerCase();
    const x = items.find(i => i.ref === ref && (i.reporterContact.toLowerCase()===c || (i.reporterEmail||'').toLowerCase()===c));
    $('#trackResult').innerHTML = x ? `<div class="rcard"><div class="rcard-head"><div><h4>${esc(x.name)}</h4><div class="muted" style="font-size:12px">${x.type} · ${esc(x.location)} · ${x.ref}</div></div>${badge(x.status)}</div>${timeline(x.timeline)}${x.adminNote?`<div class="alert info" style="margin:10px 0 0"><b>Admin note:</b> ${esc(x.adminNote)}</div>`:''}</div>` : '<div class="alert err">No report found with that ID and contact. Please check both and try again.</div>';
    return false},

  register(e){e.preventDefault();
    const email=$('#g_email').value.trim().toLowerCase();
    if(users.some(u=>u.email===email)){$('#authMsg').innerHTML='<div class="alert err">An account with this email already exists.</div>';return false}
    users.push({id:Date.now(),name:$('#g_name').value.trim(),email,pass:hash($('#g_pass').value),created:now()});persist();
    session={role:'client',email};localStorage.setItem(K.session,JSON.stringify(session));toast('Account created. Welcome!');go('/my');return false},
  clientLogin(e){e.preventDefault();
    const email=$('#l_email').value.trim().toLowerCase(), u=users.find(u=>u.email===email&&u.pass===hash($('#l_pass').value));
    if(!u){$('#authMsg').innerHTML='<div class="alert err">Incorrect email or password.</div>';return false}
    session={role:'client',email};localStorage.setItem(K.session,JSON.stringify(session));toast('Logged in.');go('/my');return false},
  adminLogin(e){e.preventDefault();
    if($('#a_user').value.trim()===CFG.ADMIN_USER&&$('#a_pass').value===CFG.ADMIN_PASS){session={role:'admin'};localStorage.setItem(K.session,JSON.stringify(session));toast('Welcome, admin.');go('/admin')}
    else $('#authMsg').innerHTML='<div class="alert err">Invalid admin username or password.</div>';return false},
  logout(){session=null;localStorage.removeItem(K.session);toast('Logged out.');go('/home')},

  details(id){const x=items.find(i=>i.id===id);if(!x)return;
    openModal(`<h2>${esc(x.name)}</h2><p class="muted" style="margin:0">${x.type} item · ${esc(x.category)} · ${badge(x.status)}</p><div class="bigicon">${x.icon||'📦'}</div>
    <div class="kv"><p><b>Location:</b> ${esc(x.location)}</p><p><b>Date:</b> ${esc(x.date)}</p><p><b>Description:</b> ${esc(x.description)}</p><p><b>Reported by:</b> ${esc(x.reporterName)}</p></div>
    <div class="modal-actions"><button class="btn btn-light" onclick="closeModal()">Close</button>${x.status!=='Resolved'?`<button class="btn btn-primary" onclick="A.claimForm(${x.id})">${x.type==='Lost'?'I found this item':'This is mine / I can identify it'}</button>`:''}</div>`)},
  claimForm(id){const u=me();
    openModal(`<h2>Send request</h2><p class="muted" style="margin-top:0">Admins will verify and contact you.</p><form class="form" onsubmit="return A.sendClaim(event,${id})">
    <div><label>Your name</label><input class="control" id="c_name" required value="${esc(u?u.name:'')}"></div><div><label>Contact (email or phone)</label><input class="control" id="c_contact" required value="${esc(u?u.email:'')}"></div>
    <div><label>Identifying details</label><textarea class="control" id="c_msg" required placeholder="Describe marks, contents or where/when you found it…"></textarea></div>
    <div class="modal-actions"><button type="button" class="btn btn-light" onclick="closeModal()">Cancel</button><button class="btn btn-primary">Send request</button></div></form>`);return false},
  sendClaim(e,id){e.preventDefault();const u=me();
    claims.push({id:Date.now(),itemId:id,name:$('#c_name').value.trim(),contact:$('#c_contact').value.trim(),message:$('#c_msg').value.trim(),email:u?u.email:'',status:'Pending',ts:now()});persist();closeModal();toast('Request sent to admins.');return false},

  adminView(id){if(!isAdmin())return;const x=items.find(i=>i.id===id);if(!x)return;
    openModal(`<h2>${esc(x.name)}</h2><p class="muted" style="margin:0">${x.ref} · ${x.type} · ${esc(x.category)}</p>
    <div class="kv" style="margin-top:12px"><p><b>Location:</b> ${esc(x.location)} · <b>Date:</b> ${esc(x.date)}</p><p><b>Description:</b> ${esc(x.description)}</p>
    <p><b>Reporter:</b> ${esc(x.reporterName)}</p><p><b>Contact:</b> ${esc(x.reporterContact)} ${x.reporterEmail?'<span class="badge b-published">Client account</span>':'<span class="badge">Guest</span>'}</p></div>
    <div class="form two" style="margin-top:12px"><div><label>Update status</label><select class="control" id="m_status">${STATUSES.map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select></div>
    <div><label>Note visible to reporter</label><input class="control" id="m_note" maxlength="160" value="${esc(x.adminNote)}" placeholder="e.g. Collect from Security Office"></div></div>
    ${timeline(x.timeline)}<div class="modal-actions"><button class="btn btn-light" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="A.saveStatus(${x.id})">Save changes</button></div>`)},
  saveStatus(id){const x=items.find(i=>i.id===id),s=$('#m_status').value,n=$('#m_note').value.trim();
    if(s!==x.status||n!==x.adminNote){x.timeline.push({ts:now(),status:s,note:n||'Status updated by admin.'});}
    x.status=s;x.adminNote=n;persist();closeModal();render();toast('Report updated.')},
  remove(id){if(!confirm('Delete this report permanently?'))return;items=items.filter(i=>i.id!==id);claims=claims.filter(c=>c.itemId!==id);persist();render();toast('Report deleted.')},
  claimStatus(id,s){const c=claims.find(c=>c.id===id);c.status=s;persist();render();toast('Claim '+s.toLowerCase()+'.')},
  exportCSV(){const cols=['ref','type','name','category','location','date','description','reporterName','reporterContact','status','adminNote'];
    const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    const csv=[cols.join(',')].concat(items.map(i=>cols.map(c=>q(i[c])).join(','))).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='findit-reports.csv';a.click()},
  resetDemo(){if(!confirm('Reset ALL reports, claims and client accounts to the sample data?'))return;items=seedItems();claims=[];users=seedUsers();persist();render();toast('Demo data restored.')}
};
window.closeModal = closeModal;

/* ---------- router ---------- */
function render(){
  const r = currentRoute(); renderNav();
  if (r==='admin' && !isAdmin()) return go('/admin-login');
  (views[r] || views.home)(); window.scrollTo(0,0);
}
window.addEventListener('hashchange', render);
render();
