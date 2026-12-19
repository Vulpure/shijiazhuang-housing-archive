// 2026-12-20 · 石家庄住宅档案公共导航，仅使用经过筛选的公开数据。
(async () => {
  'use strict';
  const host = document.getElementById('residence-portal');
  const {cities,contact,errors,offline} = await window.archiveReady;
  const home = !!host.dataset.home, root = host.dataset.root || './';
  const ui = home ? host : host.attachShadow({mode:'open'});
  const byId = id => document.getElementById(id);
  const find = selector => ui.querySelector(selector);
  const safe = value => String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const symbols = {
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    right:'<path d="m9 5 7 7-7 7"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    out:'<path d="M6 18 18 6M6 6h12v12"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    close:'<path d="m5 5 14 14M5 19 19 5"/>',
    sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2.5M1 12h2.5M12 23v-2.5M23 12h-2.5M4.2 4.2 6 6m12 12 1.8 1.8m0-15.6L18 6M6 18l-1.8 1.8"/>',
    file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5"/>',
    folder:'<path d="M2 6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20"/>',
    chat:'<path d="M9 16H7l-4 2 1-4a6.5 6.5 0 0 1-2-4.8C2 5.8 5.5 3 10 3c4 0 7.3 2.3 7.8 5.3"/><path d="M22 14.5a5 5 0 0 1-1.4 3.5l.8 3-3.6-1.4-2.1.3c-3.6 0-6.3-2.4-6.3-5.4S12.1 9 15.7 9 22 11.5 22 14.5Z"/><path d="M7 8h.2m4.8 0h.2m1.4 6h.1m4 0h.1" stroke-width="2.3"/>',
    cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
    buildings:'<path d="M2 21h20M4 21V3h10v18m0-13h6v13M8 7h2m-2 4h2m-2 4h2m7-3v1m0 3v1"/>',
    unit:'<path d="M4 21h16M6 21V4l12-2v19M9.5 12v1"/>',
    home:'<path d="M3 10l9-8 9 8v11h-7v-7h-4v7H3z"/>',
    verify:'<path d="m12 2 9 4c0 7-1 12-9 16C4 18 3 13 3 6z"/><path d="m8 12 3 3 5-6"/>',
    more:'<path d="M5 6h14M5 12h14M5 18h14"/>',
    check:'<path d="m4 12 5 5L20 6"/>'
  };
  const icon = k => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${symbols[k]}</svg>`;
  const all = cities.flatMap(city=>city.areas.flatMap(area=>area.estates.map(e=>({...e,city,area}))));
  const estate = id=>all.find(e=>e.id===id);
  const params = new URLSearchParams(location.search);
  const current = estate(host.dataset.estate);
  const requested = estate(params.get('estate'));
  let city = current?.city||requested?.city||cities.find(c=>c.id===params.get('city'))||cities[0];
  let district = city?.areas.find(a=>a.id===params.get('district'))?.id||'';
  let view = params.get('view')==='list'?'list':'cards';
  const cityLink = (c,a)=>root+'index.html'+(c?'?city='+c.id:'')+(a?'&amp;district='+a.id:'');
  const external = (url,name)=>`<a class="out" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(name)} ${icon('out')}</a>`;
  const primary=e=>e.docs[0];
  const hasContact=!!(contact.wechat||contact.qr||contact.links.length);
  const aboutButton=`<button data-action="about">关于我们</button>`;
  const thanksLink=`<a class="thanks-link" href="${root}sponsors.html">赞助商与鸣谢支持</a>`;
  const contactButton=`<button class="contact" data-action="contact">${icon('chat')}<span>联系与关注</span></button>`;
  const profileButton=(e,text='基础档案')=>`<button class="profile-btn" data-profile="${e.id}">${icon('file')}${text}</button>`;
  function reportLink(e){
    const doc=primary(e);
    if(!doc)return '';
    const name=doc.pdf?'查看资料':e.report||(e.stats?'日照与月照':'查看报告');
    return `<a class="primary" href="${root+doc.href}">${icon(e.stats?'sun':'file')}${safe(name)}${icon('arrow')}</a>`;
  }
  function stats(e) {
    return e.stats ? `<div class="numbers">
      <span>${icon('buildings')}<b>${e.stats.buildings}</b> 栋住宅</span>
      <span>${icon('unit')}<b>${e.stats.units}</b> 个单元</span>
      <span>${icon('home')}<b>${e.stats.rooms}</b> 个房号</span>
    </div>`:'';
  }
  function nav() {
    ui.innerHTML=`${home?'':'<link rel="stylesheet" href="'+root+'assets/site.css">'}
    <div class="mast ${home?'':'inside'}"><nav class="wrap" aria-label="网站导航">
      <a class="logo" href="${cityLink(city)}"><img width="38" height="38" alt="" src="${root}assets/mark.svg">石家庄住宅档案</a>
      <button class="city" data-action="cities" aria-label="切换城市，当前${safe(city?.name)}">${icon('pin')}<span>${safe(city?.name||'选择城市')}</span>${icon('down')}</button>
      <div class="links">
        ${home?'<a class="directory-link active" href="#directory">小区目录</a>':'<button class="directory-link" data-action="navigate">小区目录</button>'}
        ${aboutButton}${thanksLink}${contactButton}
      </div>
      <a class="give" href="${root}appreciate.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.7 12.5C-2 6.5 6.4-.6 12 5.8 17.6-.6 26 6.5 20.3 12.5Z"/></svg>赞赏</a>
      <button class="mobile-menu" data-action="menu" aria-label="打开菜单">${icon('more')}</button>
    </nav></div>
    ${current?`<div class="crumb"><div class="wrap">
      <a href="${cityLink(city,current.area)}">${icon('back')}返回${safe(current.area.name)}目录</a>
      <div>${profileButton(current)}${current.docs.length>1||current.folders.length?'<button data-action="files">小区资料</button>':''}
      ${current.stats&&byId('room')?'<button data-action="share">分享房号</button>':''}</div>
    </div></div>`:''}
    <dialog aria-labelledby="popup-title"><div class="dialog-title"><h2 id="popup-title"></h2>
      <button class="close" data-action="close" aria-label="关闭">${icon('close')}</button></div>
      <div class="dialog-body"></div></dialog>`;
  }
  nav();
  const dlg=find('dialog');
  function open(title,body) {
    find('#popup-title').textContent=title;
    find('.dialog-body').innerHTML=body;
    find('.dialog-body').scrollTop=0;
    if(!dlg.open)dlg.showModal();
    find('.close').focus({preventScroll:true});
  }
  function contactBody(){
    return `<div class="contacts">
      ${contact.qr?`<img class="qr" src="${root+contact.qr}" alt="添加微信的二维码"><p>用微信扫一扫，或长按识别二维码</p>`:''}
      ${contact.wechat?`<div class="wechat">微信号 <strong>${safe(contact.wechat)}</strong><button data-copy="${safe(contact.wechat)}">复制微信号</button></div>`:''}
      ${contact.links.map(l=>external(l.url,l.name)).join('')}
      ${hasContact?'':'<p>暂未公布微信号和平台主页。</p>'}
    </div>`;
  }
  function about(){
    open('关于我们',`<h3>石家庄住宅档案 · 雾月工作室</h3>
      <p>「石家庄住宅档案」由雾月工作室创作和运营。我们相信技术普惠，希望把专业视角带给每个人，尽可能弥合信息差。</p>
      <h3>给每一位普通买房人</h3>
      <p>售楼处写的小区名，在政府网站上该搜什么？同一栋楼里，冬天哪一户能多晒一会儿太阳？这是买房人每天都会遇到的具体问题。我们把散落的公示和图纸整理成一份份可以查证的住宅档案。</p>
      <h3>先核对资料，再去现场看房</h3>
      <p>你可以用推广名、标准地名或地址查找已收录的小区，沿原始链接核对开发企业和规划许可。在有日照模型的小区，选中楼栋、单元和房号，切换季节、时间与窗向，看看遮挡来自哪里，再带着问题去核对窗位和周围楼栋。</p>
      <h3>我们知道多少，就写多少</h3>
      <p>每份档案都有自己的资料日期和范围。房号表反映采集时的记录，不能说明现在还有哪些房子可买。窗位、未建楼栋与光照受模型假设限制，实际天气、玻璃和装修也会改变室内感受。我们不提供房产经纪服务。</p>
      <p class="notice">模拟仅供参考，不能据此认定法定日照是否达标。项目信息以最新官方公示为准，实况请现场核实。</p>
      <h3>联系与关注</h3>${contactBody()}
      <p class="fine">首页照片由 ${external('https://commons.wikimedia.org/wiki/File:Zhengtai_Railway_Shijiazhuang_Station.jpg','E2568')} 于 2024 年 6 月 10 日拍摄于石家庄正太车站，采用 ${external('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')}。</p>`);
  }
  function documents(e){
    const line=d=>`<a class="doc" href="${root+d.href}">${icon('file')}<span>${safe(d.name)}</span>${icon('right')}</a>`;
    const block=dir=>{
      const prefix=dir?dir+'/':'';
      const items=e.docs.filter(d=>d.dir===dir).map(line).join('');
      const sub=e.folders.filter(f=>f.startsWith(prefix)&&!f.slice(prefix.length).includes('/'));
      return items+sub.map(f=>`<details open><summary>${safe(f.slice(prefix.length))}</summary>${block(f)}</details>`).join('')||'<p>暂无公开资料</p>';
    };
    return `<div class="documents">${block('')}</div>`;
  }
  function profile(e) {
    const row=(k,v)=>v?`<div><dt>${k}</dt><dd>${safe(v)}</dd></div>`:'';
    open('基础档案',`<div class="profile-title"><h3>${safe(e.name)}</h3><span>${safe([e.city.province,e.city.name,e.area.name].filter(Boolean).join(' · '))}</span></div>
      <dl>${row('公示名',e.alias)}${row('位置',e.location)}${row('开发企业',e.developer)}${row('档案核对',e.updated)}</dl>
      ${e.intro?`<p>${safe(e.intro)}</p>`:''}
      ${stats(e)}${e.stats?`<p class="fine">${safe([primary(e)?.version,'房号表',e.roomDate].filter(Boolean).join(' · '))}　非实时房源</p>`:''}
      ${e.sources.length?`<h3>${safe(e.city.name.replace(/市$/,''))}市住建局公示</h3>`:''}
      ${e.sources.map(s=>`<div class="permit">${external(s.url,s.name)}<p>${safe(s.address)}</p>${s.permit?`<p>工程规划许可　<span>${safe(s.permit)}</span></p>`:''}</div>`).join('')}
      ${e.docs.length>1||e.folders.length||!primary(e)?'<h3>小区资料</h3>'+documents(e):''}
      <p class="notice">资料和模拟结果仅供参考，请以官方公示为准。</p>
      ${current?.id===e.id&&location.href.split(/[?#]/)[0]===new URL(root+(primary(e)?.href||''),location.href).href?'':reportLink(e)}`);
  }
  function showCities(){
    const provinces=[...new Set(cities.map(c=>c.province))];
    open('选择城市',provinces.map(p=>`<h3>${safe(p||'其他城市')}</h3><div class="choices">${cities.filter(c=>c.province===p).map(c=>
      `<a href="${cityLink(c)}" class="choice ${city===c?'selected':''}">${safe(c.name)} ${c.code!==c.name?'<small>'+safe(c.code)+'</small>':''}${city===c?icon('check'):''}</a>`).join('')}</div>`).join('')||'<p>暂无城市档案</p>');
  }
  function navigate(){
    open('小区目录',cities.map(c=>`<h3><a href="${cityLink(c)}">${safe(c.name)}${icon('right')}</a></h3>${c.areas.map(a=>`<div class="nav-area">
      <a href="${cityLink(c,a)}">${safe(a.name)}</a>${a.estates.map(e=>`<button data-profile="${e.id}">${safe(e.name)}${icon('right')}</button>`).join('')}</div>`).join('')}`).join(''));
  }
  async function copy(button) {
    try{ await navigator.clipboard.writeText(button.dataset.copy);button.textContent='已复制'; }
    catch {const box=document.createElement('input');box.readOnly=true;box.value=button.dataset.copy;button.replaceWith(box);box.focus();box.select();}
  }
  function share(){
    const room=['building','unit','floor','room'].map(id=>byId(id).value).join('/');
    const url=new URL(root+'index.html',location.href);
    url.searchParams.set('estate',current.id);url.searchParams.set('room',room);
    open('分享房号',`<p>${safe(current.name)} · ${safe(byId('building').selectedOptions[0].text)} · ${safe(byId('unit').value)}单元 ${safe(byId('room').value)}室</p>
      <p class="fine">链接定位到所选房号，不包含临时模拟设置。${['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:'?'当前为本机预览，链接仅在本机有效。':''}</p>
      <button class="primary" data-copy="${safe(url.href)}">复制房号链接</button>`);
  }
  const actions={about,cities:showCities,navigate,close:()=>dlg.close(),share,
    contact:()=>open('联系与关注',contactBody()),
    files:()=>open(current.name+' · 资料',documents(current)),
    menu:()=>open('网站导航',`<div class="menu"><button data-action="navigate">小区目录</button>${aboutButton}${thanksLink}${contactButton}</div>`)};
  ui.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.action)actions[button.dataset.action]();
    if(button?.dataset.profile)profile(estate(button.dataset.profile));
    if(button?.dataset.copy)copy(button);
    if(event.target===dlg){
      const r=dlg.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dlg.close();
    }
  });
  if(!home){
    const guide=byId('support-guide');
    if(guide&&contact.support){
      const anchor=document.createElement('a');anchor.href=contact.support;anchor.rel='noopener noreferrer';anchor.target='_blank';
      anchor.textContent='查看工作室的赞赏说明 ↗';anchor.className='out';guide.replaceChildren(anchor);
    }
    // 保持原报告的选户逻辑。链接失效时明确说明，避免把默认户误认为目标房号。
    if(params.has('room') && current?.stats && typeof inventory!=='undefined' && typeof address==='function'){
      const [b,u,f,r]=params.get('room').split('/');
      const target=Object.hasOwn(inventory,b)&&inventory[b].find(q=>q.unit===u&&String(q.f)===f&&q.room===r);
      if(target)address(target);
      else open('房号未找到','<p>该房号不在本版报告中，当前显示默认房号。请重新选择。</p>');
    }
    return;
  }
  if(requested&&primary(requested)&&!primary(requested).pdf){
    const url=new URL(root+primary(requested).href,location.href);
    if(params.has('room'))url.searchParams.set('room',params.get('room'));
    location.replace(url.href);
    return;
  }
  const query=byId('query'), results=byId('results'), filters=byId('filters');
  query.value=params.get('q')||'';
  byId('headline').textContent=(city?.name||'')+'住宅档案';
  document.title=byId('headline').textContent+' · 雾月工作室';
  byId('status').textContent=offline?'本地文件仅显示原有入口。上传后，网站将自动读取新增档案。':errors.join(' · ');
  if(!city){byId('results').textContent='暂时无法读取住宅档案，请稍后刷新。';return;}
  filters.innerHTML=[{id:'',name:'全部区域'},...(city?.areas||[])].map(a=>
      `<button data-area="${a.id}">${safe(a.name)}</button>`).join('');
  function card(e) {
    const link=primary(e)?.href;
    const linked=(content,style)=>link?`<a class="${style}" aria-label="进入${safe(e.name)}" href="${root+link}">${content}</a>`:
      `<button class="${style}" data-profile="${e.id}">${content}</button>`;
    const cover=e.cover?`<img alt="${safe(e.name)}${safe(e.coverNote||'')}" src="${root+e.cover}">${e.coverNote?`<span>${icon('cube')}${safe(e.coverNote)}</span>`:''}`:icon('buildings');
    return `<article>${linked(cover,'cover')}
      <div class="info">
        <div class="title-row"><h3>${linked(safe(e.name),'estate-name')}</h3><span class="area-tag">${safe(e.area.name)}</span></div>
        ${e.alias?`<p class="alias">公示名　${safe(e.alias)}</p>`:''}
        <p class="address">${icon('pin')}${safe(e.location||e.city.name+' · '+e.area.name)}</p>
        ${stats(e)}
      </div>
      <div class="actions">${reportLink(e)}${profileButton(e,e.docs.length>1||e.folders.length?'档案与资料':'基础档案')}</div>
    </article>`;
  }
  const norm=s=>s.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'');
  function render(){
    const words=query.value.trim().split(/\s+/).map(norm);
    const filtered=all.filter(e=>{
      if(e.city!==city||district&&district!==e.area.id)return false;
      const text=norm([e.name,e.alias,e.location,e.developer,e.area.name,e.area.slug,e.city.name,
        ...e.sources.flatMap(s=>[s.address,s.name]),...e.folders,...e.docs.map(d=>d.name)].join(' '));
      return words.every(w=>text.includes(w));
    });
    for(const b of filters.children)b.setAttribute('aria-pressed',b.dataset.area===district);
    for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);
    byId('total').textContent='共 '+filtered.length+' 个小区';
    results.classList.toggle('list',view==='list');
    const narrowed=!!(query.value||district);
    results.innerHTML=filtered.map(card).join('')||`<div class="empty">${narrowed?'没有匹配的小区':'该城市还没有收录小区'}${narrowed?'<button data-clear>清除筛选</button>':''}</div>`;
    const url=new URL(location.href);
    for(const [k,v] of Object.entries({district,q:query.value,view:view==='list'?view:''})){
      if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
    }
    try {history.replaceState(null,'',url.href);}catch{} // 部分浏览器限制本地文件修改网址。
  }
  filters.addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(target){district=target.dataset.area;render();}
  });
  byId('display').addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(target){view=target.dataset.view;render();}
  });
  query.addEventListener('input',render);
  byId('lookup').addEventListener('submit',e=>{
    e.preventDefault();query.blur();render();byId('directory').scrollIntoView({block:'start',behavior:'smooth'});
  });
  results.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b?.dataset.profile)profile(estate(b.dataset.profile));
    if(b?.hasAttribute('data-clear')){query.value=district='';render();query.focus();}
  });
  render();
  if(requested)profile(requested);
})();
