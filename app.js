(async()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const para=s=>String(s??'').split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
const url=u=>/^\s*javascript:/i.test(u||'')?'#':esc(u||'#');
const load=async f=>{try{return await(await fetch(f+'.json',{cache:'no-store'})).json()}catch(e){return null}};
const [S,N,E]=await Promise.all([load('settings'),load('news'),load('events')]);
const app=$('#app');
if(!S){app.innerHTML='<p class="maint">Could not load settings.json. Check that the file exists in the repo.</p>';return}
const T=S.theme||{},site=S.site||{},root=document.documentElement.style;
const vars={bg:'--bg',text:'--text',accent:'--accent',accent2:'--accent2',highlight:'--highlight',paper:'--paper',grain:'--grain'};
Object.entries(vars).forEach(([k,v])=>T[k]!==undefined&&T[k]!==''&&root.setProperty(v,T[k]));
if(T.radius!==undefined)root.setProperty('--radius',T.radius+'px');
[['headingFont','--hf','sans-serif'],['bodyFont','--bf','sans-serif'],['handFont','--hand','cursive']].forEach(([k,v,fb])=>T[k]&&root.setProperty(v,`'${T[k]}',${fb}`));
const fam=[T.headingFont,T.handFont].filter(Boolean).map(f=>'family='+f.replace(/ /g,'+'));
if(T.bodyFont)fam.push('family='+T.bodyFont.replace(/ /g,'+')+':wght@400;700');
if(fam.length)document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam.join('&')}&display=swap">`);
document.title=site.title||'Campaign';
if(site.favicon)document.head.insertAdjacentHTML('beforeend',`<link rel="icon" href="${url(site.favicon)}">`);
document.body.classList.add('frame-'+(T.frame||'tape'));
if(T.motion===false)document.body.classList.add('nomotion');
if(S.maintenance?.enabled&&!/preview/.test(location.search)){app.innerHTML=`<div class="maint"><div><h1>${esc(site.candidate)}</h1><p>${esc(S.maintenance.message)}</p></div></div>`;return}

const img=(s,alt='',c='')=>s?`<img class="${c}" src="${url(s)}" alt="${esc(alt)}" loading="lazy">`:`<div class="ph ${c}">${esc(alt||'Photo')}</div>`;
const btn=b=>`<a class="btn ${b.style==='outline'?'out':''}" href="${url(b.link)}">${esc(b.label)}</a>`;
const photo=p=>`<figure class="photo ${p.size||'m'}" style="--tilt:${+p.tilt||0}deg">${img(p.image,p.caption)}${p.caption?`<figcaption>${esc(p.caption)}</figcaption>`:''}</figure>`;
const secs=(S.sections||[]).filter(s=>s.enabled);

function hero(){const h=S.hero||{},im=h.images||[],bg=h.bgColor?`background:${esc(h.bgColor)};`:'';
 const txt=`<div class="hero-txt"><p class="hand">${esc(site.party)}</p><h1>${esc(h.headline)}</h1><p class="sub">${esc(h.subtext)}</p><div class="btns">${(h.buttons||[]).map(btn).join('')}</div></div>`;
 if(h.mode==='collage')return `<header class="hero collage al-${h.align||'left'}" style="${bg}"><div class="wrap-in">${txt}<div class="pile">${im.map(photo).join('')}${h.stamp?`<span class="stamp">${esc(h.stamp)}</span>`:''}</div></div></header>`;
 const sl=h.mode==='single'?im.slice(0,1):im;
 return `<header class="hero full al-${h.align||'left'}" style="${bg}--ov:${h.overlay??.35}">${sl.map((p,i)=>`<div class="slide${i?'':' on'}" style="${p.image?`background-image:url('${url(p.image)}')`:''}"></div>`).join('')}<div class="shade"></div>${txt}${h.mode==='carousel'&&sl.length>1?`<div class="dots">${sl.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</header>`}

const field=f=>{const n=esc(f.name),l=esc(f.label),r=f.required?' required':'';
 if(f.type==='textarea')return `<label>${l}<textarea name="${n}"${r}></textarea></label>`;
 if(f.type==='select')return `<label>${l}<select name="${n}"${r}><option value="">Choose</option>${(f.options||'').split(',').map(o=>`<option>${esc(o.trim())}</option>`).join('')}</select></label>`;
 if(f.type==='checkbox')return `<label class="chk"><input type="checkbox" name="${n}"${r}> ${l}</label>`;
 return `<label>${l}<input type="${esc(f.type||'text')}" name="${n}"${r}></label>`};
const form=(id)=>{const F=(S.forms||{})[id]||{};return `<p>${esc(F.intro)}</p><form class="form" data-f="${id}">${(F.fields||[]).map(field).join('')}<button class="btn">${esc(F.button||'Send')}</button><p class="msg" role="status"></p></form>`};
const ics=e=>{const d=new Date(e.date),z=x=>x.toISOString().replace(/[-:]|\.\d{3}/g,'');return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${z(d)}\nDTEND:${z(new Date(+d+36e5))}\nSUMMARY:${e.title}\nLOCATION:${e.location||''}\nEND:VEVENT\nEND:VCALENDAR`)};
const fmt=d=>{const x=new Date(d);return isNaN(x)?esc(d||''):x.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};

const R={
about(){const A=S.about||{};return `<div class="two"><div>${para(A.body)}${A.quote?`<blockquote>${esc(A.quote)}</blockquote>`:''}</div>${photo({image:A.photo,caption:site.candidate,tilt:2,size:'l'})}</div>${(S.stats||[]).length?`<div class="stats">${S.stats.map(s=>`<div><b>${esc(s.number)}</b>${esc(s.label)}</div>`).join('')}</div>`:''}`},
priorities(){return `<div class="grid">${(S.priorities||[]).map(p=>`<div class="card"><div class="ico">${esc(p.icon)}</div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div>`},
quotes(){return `<div class="grid">${(S.quotes||[]).map(q=>`<div class="note">“${esc(q.text)}”<br>${esc(q.name)}</div>`).join('')}</div>`},
news(){const L=[...(N?.items||[])].sort((a,b)=>new Date(b.date)-new Date(a.date));return `<div class="grid">${L.map(n=>`<article class="card">${n.image?img(n.image,n.title):''}<span class="meta">${fmt(n.date)}${n.category?' | '+esc(n.category):''}</span><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>${n.body?`<details><summary>Read more</summary>${para(n.body)}</details>`:''}${n.link?`<a href="${url(n.link)}">Full story</a>`:''}</article>`).join('')||'<p>No news yet.</p>'}</div>`},
events(){const L=(E?.items||[]).filter(e=>!(new Date(e.date)<Date.now())||e.keep_past).sort((a,b)=>new Date(a.date)-new Date(b.date));return `<div class="grid">${L.map(e=>`<article class="card">${e.image?img(e.image,e.title):''}<span class="meta">${fmt(e.date)}</span><h3>${esc(e.title)}</h3><p>${esc(e.location)}</p><p>${esc(e.text)}</p><div class="btns">${e.rsvp?`<a class="btn" href="${url(e.rsvp)}">RSVP</a>`:''}${e.map?`<a class="btn out" href="${url(e.map)}">Map</a>`:''}${isNaN(new Date(e.date))?'':`<a class="btn out" download="event.ics" href="${ics(e)}">Add to calendar</a>`}</div></article>`).join('')||'<p>No upcoming events. Check back soon.</p>'}</div>`},
gallery(){return `<div class="grid">${(S.gallery||[]).map((g,i)=>photo({...g,tilt:i%2?2:-2})).join('')}</div>`},
volunteer(){return form('volunteer')},join(){return form('join')},
donate(){const D=S.donate||{},m=D.mode||'both',B=D.bank||{},c=(v)=>`<button class="btn out copy" data-c="${esc(v)}">Copy</button>`;
 return `<p>${esc(D.intro)}</p>${m!=='link'?`<dl class="bank"><dt>Bank</dt><dd>${esc(B.bank)}</dd><dt>Account name</dt><dd>${esc(B.name)}</dd><dt>Account number</dt><dd>${esc(B.number)} ${B.number?c(B.number):''}</dd></dl><p>${esc(B.note)}</p>`:''}${m!=='bank'&&D.link?.url?`<div class="btns"><a class="btn" href="${url(D.link.url)}">${esc(D.link.label||'Donate now')}</a></div>`:''}`},
faq(){return (S.faq||[]).map(f=>`<details><summary>${esc(f.q)}</summary>${para(f.a)}</details>`).join('')}
};
const wrap=s=>`<section id="${esc(s.id)}" class="sec" style="${s.bg?`--sbg:${esc(s.bg)};`:''}${s.color?`--stxt:${esc(s.color)};`:''}${s.image?`background-image:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),url('${url(s.image)}');--stxt:#fff;`:''}"><div class="wrap"><h2>${esc(s.title)}</h2>${(R[s.id]||(()=>''))()}</div></section>`;

const C=S.countdown||{},K=S.clock||{},tk=S.ticker||{},ft=S.footer||{},sh=S.share||{};
const hasJoin=secs.some(s=>s.id==='join'),hasDon=secs.some(s=>s.id==='donate');
app.innerHTML=`${S.banner?.enabled?`<div class="banner">${esc(S.banner.text)} ${S.banner.link?`<a href="${url(S.banner.link)}">${esc(S.banner.link_label||'Learn more')}</a>`:''}</div>`:''}
<div class="top"><div class="wrap"><a class="brand" href="#">${site.logo?img(site.logo,site.candidate):''}${esc(site.candidate)}</a><nav>${secs.map(s=>`<a href="#${esc(s.id)}">${esc(s.nav||s.title)}</a>`).join('')}</nav></div></div>
${hero()}
${C.enabled||K.enabled?`<div class="bar">${C.enabled?`<span>${esc(C.label)}</span><div class="cd" id="cd"></div>`:''}${K.enabled?`<span id="clk"></span>`:''}</div>`:''}
${tk.enabled?`<div class="ticker" style="--sp:${tk.speed||25}s"><span>${esc(tk.text)}</span></div>`:''}
${secs.map(wrap).join('')}
<footer><div class="wrap"><div><strong>${esc(site.candidate)}</strong><br>${esc(site.party)}<br>${esc(ft.contact)}</div><div>${(ft.links||[]).map(l=>`<a href="${url(l.url)}">${esc(l.label)}</a>`).join('')}${sh.enabled?`<a href="https://wa.me/?text=${encodeURIComponent((sh.text||'')+' '+location.href.split('?')[0])}">Share on WhatsApp</a>`:''}</div><small>${esc(ft.legal)}</small></div></footer>
${S.sticky?.enabled&&(hasJoin||hasDon)?`<div class="sticky">${hasJoin?'<a class="btn" href="#join">Join</a>':''}${hasDon?'<a class="btn out" href="#donate">Donate</a>':''}</div>`:''}`;

const sl=$$('.hero .slide'),h=S.hero||{};
if(h.mode==='carousel'&&sl.length>1&&T.motion!==false){let i=0;const d=$$('.dots i');setInterval(()=>{sl[i].classList.remove('on');d[i].classList.remove('on');i=(i+1)%sl.length;sl[i].classList.add('on');d[i].classList.add('on')},(h.interval||5)*1000)}
if(C.enabled){const t=new Date(C.target),el=$('#cd');const tick=()=>{let s=Math.floor((t-Date.now())/1e3);if(isNaN(s))return el.textContent='Set a valid date in the admin';if(s<=0)return el.textContent=C.end_text||'Today';const p=[['days',86400],['hours',3600],['mins',60],['secs',1]];el.innerHTML=p.map(([l,n])=>{const v=Math.floor(s/n);s%=n;return `<div><b>${v}</b><small>${l}</small></div>`}).join('')};tick();setInterval(tick,1000)}
if(K.enabled){const el=$('#clk');const tick=()=>{try{el.textContent=new Date().toLocaleString('en-GB',{timeZone:K.timezone||'Africa/Lagos',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch(e){el.textContent='Bad timezone'}};tick();setInterval(tick,1000)}
document.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c)navigator.clipboard?.writeText(c.dataset.c).then(()=>{c.textContent='Copied';setTimeout(()=>c.textContent='Copy',1500)})});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-f]');if(!f)return;e.preventDefault();
 const F=S.forms[f.dataset.f],msg=$('.msg',f),data={};new FormData(f).forEach((v,k)=>data[k]=v);$$('input[type=checkbox]',f).forEach(c=>data[c.name]=c.checked?'Yes':'No');
 if(!F.endpoint){msg.textContent='This form is not connected yet. Add an endpoint in the admin.';return}
 try{const j=F.format!=='form';await fetch(F.endpoint,{method:'POST',mode:j?'cors':'no-cors',headers:j?{'Content-Type':'application/json',Accept:'application/json'}:{'Content-Type':'application/x-www-form-urlencoded'},body:j?JSON.stringify(data):new URLSearchParams(data)});msg.textContent=F.success||'Thank you.';f.reset()}catch(x){msg.textContent='Something went wrong. Please try again.'}});
})();
