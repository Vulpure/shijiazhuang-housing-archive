// 2026-12-20 · 直接从同源静态 HTML 读取头部 JSON。无目录列表、构建清单或写入接口。
(() => {
  'use strict';
  const host=document.getElementById('residence-portal');
  const base=new URL(host.dataset.root||'./',location.href);
  const offline=location.protocol==='file:';
  const legacy='0311/yuhua/'+encodeURIComponent('中冶德贤云顶')+'/index.html';
  const slot=n=>'reports/'+String(n).padStart(4,'0')+'.html';
  const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v);
  const txt=(v,n=160)=>typeof v==='string'?v.trim().slice(0,n):'';
  const web=s=>{
    try{const u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}
    return '';
  };
  const picture=name=>typeof name==='string'&&/^[\p{L}\p{N} ._-]+\.(?:webp|jpe?g|png|gif)$/iu.test(name)?encodeURIComponent(name):'';
  const errors=[];
  const cities=[], ids=new Set();
  const own=document.getElementById('residence-data');
  function include(m,path){
    if(!m||m.schema!==1||m.public!==true||!validId(m.id)||!validId(m.cityId)||!validId(m.areaId)||
      !txt(m.name)||!txt(m.city)||!txt(m.area))throw Error('档案字段不完整');
    if(ids.has(m.id))throw Error('小区标识重复');
    const e={id:m.id,name:txt(m.name),alias:txt(m.alias),developer:txt(m.developer),location:txt(m.location),
      updated:txt(m.updated),roomDate:txt(m.roomDate),report:txt(m.report,24),intro:txt(m.intro,480),
      coverNote:txt(m.coverNote,20),folders:[],sources:[],docs:[{href:path,name:txt(m.name),version:txt(m.version,16)}]};
    const cover=picture(m.cover);
    if(cover)e.cover=path.slice(0,path.lastIndexOf('/')+1)+cover;
    if(Array.isArray(m.sources))for(const s of m.sources.slice(0,12)){
      if(!s||!txt(s.name)||!web(s.url))continue;
      e.sources.push({name:txt(s.name),url:web(s.url),address:txt(s.address),permit:txt(s.permit),published:txt(s.published)});
    }
    if(['buildings','units','rooms'].every(k=>Number.isSafeInteger(m.stats?.[k])&&m.stats[k]>0)){
      e.stats={buildings:m.stats.buildings,units:m.stats.units,rooms:m.stats.rooms};
    }
    let c=cities.find(c=>c.id===m.cityId);
    if(!c){c={id:m.cityId,name:txt(m.city),code:txt(m.code),province:txt(m.province),areas:[]};cities.push(c);}
    let area=c.areas.find(a=>a.id===m.areaId);
    if(!area){area={id:m.areaId,name:txt(m.area),slug:txt(m.slug),estates:[]};c.areas.push(area);}
    area.estates.push(e);ids.add(m.id);
  }
  // 只处理约定路径，下载开头至多 32 KiB。完全不解析 DOM 或执行外来 HTML。
  async function read(path){
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),8000);
    try {
      const metadataURL=new URL(path,base);
      // 正常打开报告时使用原址。避免截断的元数据响应被浏览器或中间缓存用于展示。
      metadataURL.searchParams.set('atlas-metadata','1');
      const res=await fetch(metadataURL,{headers:{Range:'bytes=0-32767'},mode:'same-origin',credentials:'omit',
        cache:'no-store',signal:controller.signal});
      if(res.status===404||res.status===410)return null;
      if(!res.ok||!res.body)throw Error('无法读取 '+res.status);
      const reader=res.body.getReader(), decoder=new TextDecoder();
      let text='',size=0;
      try{
        while(size<32768){
          const {value,done}=await reader.read();
          if(done)break;
          const bytes=value.subarray(0,32768-size);size+=bytes.length;
          text+=decoder.decode(bytes,{stream:true});
          if(/<\/script\s*>|<\/head\s*>/i.test(text))break;
        }
      }finally{reader.cancel().catch(()=>{});}
      const part=text.match(/<script\s+type="application\/json"\s+id="residence-data"\s*>([\s\S]*?)<\/script\s*>/i);
      if(!part){
        if(/<meta name="archive-portal"/i.test(text))return null; // SPA 兜底返回首页
        throw Error('缺少约定的档案数据');
      }
      return JSON.parse(part[1]);
    } finally {clearTimeout(timer);}
  }
  async function config(){
    const result={wechat:'',links:[],support:''};
    if(offline)return result;
    try{
      const response=await fetch(new URL('联系方式.json',base),{cache:'no-cache',mode:'same-origin',signal:AbortSignal.timeout(4500)});
      if(!response.ok)throw Error();
      const raw=await response.json();
      result.wechat=txt(raw.微信号,80);
      result.qr=picture(raw.微信二维码);
      result.support=web(raw.赞赏说明链接);
      for(const [name,value] of Object.entries(raw.平台主页||{}))if(web(value))result.links.push({name:txt(name),url:web(value)});
    }catch{errors.push('联系方式暂时无法读取');}
    return result;
  }
  async function discover(){
    // 原有公开页地址不变。之后完全按连续编号读取，不维护其他路径表。
    if(offline){
      if(own)include(JSON.parse(own.textContent),location.pathname.split('/').pop());
      else include({schema:1,public:true,id:'sjz-50463-50464',cityId:'city-130100',areaId:'district-130108',
        name:'中冶德贤云顶',city:'石家庄',area:'裕华区',code:'0311',report:'日照与月照'},legacy);
      return;
    }
    const currentURL=new URL(location.href);
    const self=path=>own&&new URL(path,base).pathname===currentURL.pathname;
    async function get(path){
      try{
        const m=self(path)?JSON.parse(own.textContent):await read(path);
        if(!m)return false;
        if(m.schema===1&&m.public===false)return true; // 已下架的编号仍占位
        include(m,path);
        return true;
      }catch(e){errors.push(path===legacy?'原有楼盘暂未读到':path+' 未收录，请检查文件格式或网络');return false;}
    }
    if(!await get(legacy)&&!errors.length)errors.push('原有楼盘暂未读到');
    let next=1;
    while(next<=9999&&await get(slot(next)))next++;
    if(own&&!ids.has(host.dataset.estate)){
      try{include(JSON.parse(own.textContent),new URL(location.href).pathname.slice(base.pathname.length));}catch{}
    }
    if(!host.dataset.home||next>9999)return;
    let busy=false, stamp=Date.now();
    async function update(){
      if(document.hidden||busy)return;
      busy=true;
      try{
        const data=await read(slot(next));
        if(data?.schema===1&&(data.public===false||data.public===true&&validId(data.id)&&!ids.has(data.id))&&!errors.some(s=>s.startsWith(slot(next))))
          location.reload();
      }catch{}finally{busy=false;stamp=Date.now();}
    }
    setInterval(update,30000);
    document.addEventListener('visibilitychange',()=>{if(Date.now()-stamp>3000)update();});
    window.addEventListener('pageshow',e=>{if(e.persisted)update();});
  }
  window.archiveReady=Promise.all([discover(),config()]).then(([,contact])=>({cities,contact,errors,offline}));
})();
