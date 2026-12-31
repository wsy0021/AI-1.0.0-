// 剧集交互原型：真实生成、收费、媒体下载均未接入。
const demoGenerationDelay=8000;
const flowEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const flowClone=v=>JSON.parse(JSON.stringify(v));
const flowId=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
let dramaCollections=[],dramaReadError=false,dramaSubmitting=false,dramaCurrent=null,dramaContext=null;
if(!reviewScenario)try{const raw=JSON.parse(localStorage.getItem('comic-drama-collections')||'[]');if(!Array.isArray(raw))throw Error('invalid');dramaCollections=raw.filter(c=>c&&typeof c.id==='string'&&Array.isArray(c.episodes));const old=JSON.parse(localStorage.getItem('comic-flow-tasks')||'[]');if(!dramaCollections.length&&Array.isArray(old))dramaCollections=old.filter(t=>t.input&&t.id).map(t=>({id:t.id,title:t.input.name||'未命名漫剧',kind:t.mode==='short'?'short':'comic',template:t.template,settings:flowClone(t.input),createdAt:t.createdAt,updatedAt:t.createdAt,episodes:Array.from({length:Math.min(40,Math.max(1,parseInt(t.input.episodes)||1))},(_,i)=>({id:flowId(),number:i+1,status:t.status||'running',input:flowClone(t.input),attempts:[],updatedAt:t.createdAt}))}));}catch{dramaReadError=true;}
for(const collection of dramaCollections){
 for(const episode of collection.episodes){
  if(episode.status!=='unknown')continue;
  episode.status='running';
  episode.demoReadyAt=Date.now()+demoGenerationDelay;
 }
}
function dramaPersist(next){if(reviewScenario){dramaCollections=next;return true;}try{localStorage.setItem('comic-drama-collections',JSON.stringify(next));dramaCollections=next;return true;}catch{return false;}}
const flowShowSub=showSub,flowGoHome=goHome;
function dramaLeave(){comicDevice.classList.remove('task-mode','collection-mode');document.querySelector('#task-footer')?.remove();document.querySelector('#drama-ai-layer')?.close();const review=document.querySelector('#flow-review');if(review)review.hidden=true;}
showSub=function(title,body){dramaLeave();flowShowSub(title,body);};
goHome=function(){dramaContext=null;dramaLeave();flowGoHome();};
function dramaNotify(message){let note=document.querySelector('#drama-form-feedback');if(!note){note=document.createElement('p');note.id='drama-form-feedback';note.className='flow-error';note.setAttribute('role','status');document.querySelector('#comic-footer').prepend(note);}note.textContent=message;}
const baseDramaOpen=openComic;
openComic=function(mode=comicEntryMode){baseDramaOpen(mode);const context=dramaContext;const collection=context?dramaCollections.find(c=>c.id===context.collectionId):null;const isRetry=context?.type==='retry';const locked=!!collection;
const title=document.querySelector('#comic-name'),script=document.querySelector('#comic-description'),form=document.querySelector('#comic-form'),submit=document.querySelector('#comic-submit');
document.querySelector('label[for="comic-description"]').textContent='创意剧本';title.required=true;script.maxLength=2000;document.querySelector('#comic-count').nextSibling.textContent=' / 2000';title.placeholder=mode==='short'?'请输入短剧标题':'请输入漫剧标题';script.placeholder='写下本次剧情、人物和冲突，也可以根据标题使用 AI 帮写…';
if(locked){title.readOnly=true;title.classList.add('drama-locked');document.querySelector('.subhead h2').textContent=isRetry?'再次创作 · 第'+context.episodeNumber+'集':'继续创作';}
// 集数和生成范围随已确认的设置更新。
const range=form.querySelector('#drama-range');
const episodeSetting=form.querySelector('.comic-episode-setting');
if(isRetry){
 comicDraft.episodes='1集';
 episodeSetting.querySelector('strong').textContent='1集';
 episodeSetting.querySelector('fieldset').disabled=true;
 episodeSetting.querySelector('[data-episode-count="1集"]').setAttribute('aria-pressed','true');
 episodeSetting.querySelectorAll('[data-episode-count]:not([data-episode-count="1集"]),[data-custom-episodes]').forEach(button=>button.setAttribute('aria-pressed','false'));
}
function refresh(){
 const count=parseInt(comicDraft.episodes,10);
 const start=isRetry?context.episodeNumber:collection?Math.max(0,...collection.episodes.map(e=>e.number))+1:1;
 range.textContent=count===1?'生成第'+start+'集':'生成第'+start+'—'+(start+count-1)+'集';
 submit.disabled=!title.value.trim()||!script.value.trim()||(mode==='remake'&&remakeTemplate===null);
 document.querySelector('#comic-count').textContent=script.value.length;
}
form.addEventListener('input',refresh);
form.addEventListener('change',refresh);
form.addEventListener('click',()=>queueMicrotask(refresh));
if(locked){
 form.querySelectorAll('[data-style],[data-comic-setting]').forEach(element=>{
  element.disabled=true;
  element.classList.add('drama-locked');
 });
 const hint=document.createElement('p');
 hint.className='drama-lock-note';
 hint.textContent=isRetry?'本次仅重做当前集，沿用原剧名、画风和成片参数。':'续集沿用本剧的剧名、画风和成片参数。';
 form.prepend(hint);
 document.querySelector('.remake-picker')?.remove();
}
// 选用模板时带入标题与创意剧本；覆盖编辑内容先确认。
document.querySelectorAll('[data-remake-template]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.remakeTemplate),t=templates[i];if((title.value.trim()||script.value.trim())&&(title.value!==t.name.slice(0,30)||script.value!==t.plot)&&!confirm('套用此模板会替换当前标题和创意剧本，其他设置保留。是否继续？'))return;remakeTemplate=i;title.value=t.name.slice(0,30);script.value=t.plot;comicDraft.name=title.value;comicDraft.description=script.value;document.querySelectorAll('[data-remake-template]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));refresh();});
const helper=document.querySelector('#comic-inspire');
helper.textContent='✧ AI帮写';
helper.onclick=()=>{
 const original=script.value.trim();
 const subject=title.value.trim();
 if(!original&&!subject){dramaNotify('请先输入标题或创意描述');script.focus();return;}
 if(original.length>=2000){dramaNotify('创意描述已满 2000 字，请精简后再试');script.focus();return;}
 if(document.querySelector('#drama-ai-layer'))return;
 const layer=document.createElement('div');
 layer.id='drama-ai-layer';
 layer.className='drama-ai-layer';
 layer.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="drama-ai-title">
  <header class="drama-ai-heading">
   <h3 id="drama-ai-title">AI 帮写</h3>
   <button type="button" id="drama-ai-cancel" aria-label="关闭 AI 帮写">×</button>
  </header>
  <div class="drama-ai-progress" role="status">
   <span class="drama-episode-spinner" aria-hidden="true"></span>
   <strong>正在优化创意描述…</strong>
  </div>
  <div class="drama-ai-result" hidden>
   <p>已优化，可继续编辑</p>
   <textarea id="drama-ai-script" maxlength="2000" aria-label="优化后的创意描述"></textarea>
  </div>
  <div class="drama-ai-actions" hidden>
   <button type="button" id="drama-ai-regenerate">重新生成</button>
   <button type="button" id="drama-ai-adopt">使用这版</button>
  </div>
 </section>`;
 const background=[...comicDevice.children].filter(element=>!element.inert);
 background.forEach(element=>element.inert=true);
 comicDevice.append(layer);
 const progress=layer.querySelector('.drama-ai-progress');
 const result=layer.querySelector('.drama-ai-result');
 const actions=layer.querySelector('.drama-ai-actions');
 const description=layer.querySelector('textarea');
 const cancel=layer.querySelector('#drama-ai-cancel');
 const insert=layer.querySelector('#drama-ai-adopt');
 let timer, revision=0;
 const updates=[
  '开场先交代主角想达成的目标，用一个意外打破原有计划。让人物通过动作和对话作出选择，结尾用尚未解开的线索承接下一集。',
  '从主角陷入两难的一刻开场，通过人物反应逐步揭开冲突的原因。结尾给出一次改变局势的反转，为下一集留下悬念。'
 ];
 const generate=()=>{
  progress.hidden=false;
  result.hidden=true;
  actions.hidden=true;
  cancel.focus({preventScroll:true});
  timer=setTimeout(()=>{
   const seed=original||(subject?`围绕《${subject}》展开故事。`:'');
   description.value=(seed+'\n'+updates[revision++%updates.length]).slice(0,2000).trimEnd();
   progress.hidden=true;
   result.hidden=false;
   actions.hidden=false;
   insert.disabled=false;
  },2200);
 };
 layer.close=()=>{
  clearTimeout(timer);
  layer.remove();
  background.forEach(element=>element.inert=false);
 };
 const dismiss=()=>{layer.close();helper.focus({preventScroll:true});};
 cancel.onclick=dismiss;
 layer.onclick=event=>{if(event.target===layer)dismiss();};
 layer.querySelector('#drama-ai-regenerate').onclick=generate;
 description.oninput=()=>{insert.disabled=!description.value.trim();};
 insert.onclick=()=>{
  const value=description.value.trim();
  if(!value)return;
  script.value=value;
  comicDraft.description=value;
  dismiss();
  refresh();
 };
 layer.onkeydown=event=>{
  if(event.key==='Escape'){event.preventDefault();dismiss();return;}
  if(event.key!=='Tab')return;
  const elements=[...layer.querySelectorAll('textarea,button:enabled')].filter(element=>!element.closest('[hidden]'));
  const first=elements[0],last=elements.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 };
 generate();
};
submit.textContent='生成精彩剧情';document.querySelector('#comic-clear').addEventListener('click',refresh);refresh();
// 原有监听校验完成后仍通过统一提交函数，名称也在此做最终校验。
form.addEventListener('submit',e=>{if(submit.disabled||!title.value.trim()){e.preventDefault();e.stopImmediatePropagation();refresh();}},{capture:true});
};
function openDramaFromTemplate(index,mode='remake'){
 const template=templates[index],draft=comicEntryDrafts[mode];
 if((draft.description.trim()||draft.name.trim())&&(draft.description!==template.plot||draft.name!==template.name.slice(0,30))&&!confirm('套用模板会替换当前草稿的标题和剧本，是否继续？'))return false;
 dramaContext=null;
 if(mode==='remake')remakeTemplate=index;
 draft.name=template.name.slice(0,30);
 draft.description=template.plot;
 openComic(mode);
 return true;
}
const baseDramaCreation=creation;
creation=function(kind,i=null){
 if(kind==='template'&&Number.isInteger(i)&&templates[i]){openDramaFromTemplate(i);return;}
 dramaContext=null;
 baseDramaCreation(kind,i);
};
showComicGeneration=function(){if(dramaSubmitting)return;const n=parseInt(comicDraft.episodes);if(!comicDraft.name.trim()||!comicDraft.description.trim()||!Number.isInteger(n)||n<1||n>40)return;dramaSubmitting=true;const input=flowClone(comicDraft),context=dramaContext,existing=context?dramaCollections.find(c=>c.id===context.collectionId):null;let next=flowClone(dramaCollections),collection=existing?next.find(c=>c.id===existing.id):{id:flowId(),title:input.name.trim(),kind:comicEntryMode==='short'?'short':'comic',template:comicEntryMode==='remake'?remakeTemplate:null,settings:input,createdAt:Date.now(),episodes:[]};if(!existing)next.unshift(collection);const stamp=Date.now();if(context?.type==='retry'){const ep=collection.episodes.find(e=>e.number===context.episodeNumber);if(!ep){dramaSubmitting=false;return;}ep.attempts=ep.attempts||[];ep.attempts.push({status:ep.status,input:ep.input,updatedAt:ep.updatedAt});ep.input=input;ep.status='running';ep.updatedAt=stamp;ep.demoReadyAt=stamp+demoGenerationDelay;delete ep.completedAt;}else{const start=Math.max(0,...collection.episodes.map(e=>e.number))+1;for(let i=0;i<n;i++)collection.episodes.push({id:flowId(),number:start+i,status:'running',input:flowClone(input),attempts:[],updatedAt:stamp,demoReadyAt:stamp+demoGenerationDelay});}collection.updatedAt=stamp;if(!dramaPersist(next)){dramaSubmitting=false;dramaNotify('任务未能保存，尚未提交；输入已保留，请重试。');return;}dramaSubmitting=false;dramaContext=null;openMy('drama');document.querySelector('#drama-my-feedback').textContent='已提交 '+n+' 集，可在对应合集中查看生成状态。';};
function dramaCollectionCover(collection,state){
 const template=templates[collection.template]??templates.find(item=>
  item.name===collection.title||item.plot===collection.episodes[0]?.input?.description
 );
 const cover=template
  ? `<img src="assets/${flowEscape(template.art)}" alt="" loading="lazy">`
  : `${icon('film')}<small>${collection.kind==='short'?'短剧':'漫剧'}</small>`;
 const status={
  running:'<i class="drama-cover-spinner"></i>生成中',
  failed:'<i class="drama-cover-error">!</i>生成失败'
 }[state];
 return `<span class="drama-collection-cover">
  ${cover}
  ${status?`<span class="drama-cover-overlay" aria-hidden="true">${status}</span>`:''}
 </span>`;
}

function dramaCollectionCard(collection,preview=false){
 const {episodes}=collection;
 const completed=episodes.filter(episode=>episode.status==='done').length;
 const failed=episodes.filter(episode=>episode.status==='failed');
 let state='running',label='生成中',action='继续创作',target='continue';
 if(!episodes.some(episode=>episode.status==='running')){
  if(failed.length){
   state='failed';
   label=failed.length===episodes.length?'生成失败':failed.length+' 集生成失败';
   action=failed.length===1?'调整后重试':'查看失败分集';
   target=failed.length===1?'retry':'open';
  }else if(episodes.length&&completed===episodes.length){
   state='done';label='生成完成';
  }
 }
 const id=flowEscape(collection.id);
 return `<article class="drama-collection-card" data-collection-status="${state}">
  <button class="drama-collection-main" data-drama-open="${id}" ${preview?'disabled':''}>
   ${dramaCollectionCover(collection,state)}
   <span class="drama-collection-copy">
    <strong>${flowEscape(collection.title)}</strong>
    <small>${flowEscape(collection.settings?.style)} · 已完成 ${completed}/${episodes.length} 集</small>
    <span>${flowEscape(episodes[0]?.input?.description||'')}</span>
    <em class="drama-collection-status">${label}</em>
   </span>
  </button>
  <button class="drama-continue" data-drama-action="${target}" data-collection-id="${id}" ${preview?'disabled':''}${target==='retry'?` data-retry-episode="${failed[0].number}"`:''}>${action} →</button>
 </article>`;
}

function openMy(){
 const cards=dramaCollections.slice().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)).map(collection=>dramaCollectionCard(collection));
 const reviewMode=new URLSearchParams(location.search).get('review');
 if(reviewMode==='drama-covers'||reviewMode==='drama-failed'){
  const scenarios=reviewMode==='drama-failed'
   ? [['failed'],['done','failed','failed']]
   : [['done'],['running'],['failed']];
  const samples=scenarios.map((states,index)=>{
   const template=index%templates.length;
   const {name,plot}=templates[template];
   return dramaCollectionCard({
    id:'cover-preview-'+index,template,kind:'comic',title:name,
    settings:{style:'3D漫剧'},
    episodes:states.map((status,number)=>({number:number+1,status,input:{description:plot}}))
   },true);
  });
  const label=reviewMode==='drama-failed'?'生成失败示例 · 仅供评审':'封面状态示例 · 仅供评审';
  cards.unshift('<p class="drama-cover-preview-note">'+label+'</p>'+samples.join(''));
 }
 showSub('我的',`<header class="my-heading"><span class="brandmark">${icon('user')}</span><div><h1>我的</h1><p>作品与剧集，随时找回</p></div></header>
  <section class="my-task-section">
   <p id="drama-my-feedback" class="drama-my-feedback" role="status"></p>
   ${dramaReadError?'<p class="flow-error">本机记录暂时无法读取，请保留浏览器数据。</p>':''}
   ${cards.length?cards.join(''):'<div class="my-empty"><p>还没有剧集，先开始一次创作吧</p><button id="my-start" class="use">开始创作</button></div>'}
  </section>`);
 document.querySelector('#sub>.subhead')?.remove();
 setNav(3);
 document.querySelector('#my-start')?.addEventListener('click',()=>{dramaContext=null;openComic('comic');});
 document.querySelectorAll('[data-drama-open]').forEach(button=>{
  button.onclick=()=>openDramaCollection(button.dataset.dramaOpen);
 });
 document.querySelectorAll('[data-drama-action]').forEach(button=>{
  button.onclick=()=>{
   const {collectionId,dramaAction,retryEpisode}=button.dataset;
   if(dramaAction==='open')openDramaCollection(collectionId);
   else continueDrama(collectionId,dramaAction==='retry'?Number(retryEpisode):null);
  };
 });
}
function continueDrama(id,episodeNumber=null){const c=dramaCollections.find(c=>c.id===id);if(!c)return;const target=episodeNumber===null?null:c.episodes.find(e=>e.number===episodeNumber);if(target?.status==='running')return;const latest=c.episodes.slice().sort((a,b)=>b.number-a.number)[0];const mode=c.kind==='short'?'short':'comic';dramaContext={collectionId:id,type:target?'retry':'continue',episodeNumber};comicEntryDrafts[mode]={...flowClone(target?target.input:latest?.input||c.settings),name:c.title,description:target?target.input.description:'',episodes:'1集'};remakeTemplate=c.template;openComic(mode);const back=document.querySelector('.subhead [data-back]');back.onclick=e=>{e.stopPropagation();dramaContext=null;openDramaCollection(id);};}
function dramaEpisodeCardContent(episode){
 const status={running:'视频生成中',failed:'生成失败',done:'已完成'}[episode.status];
 const indicator=episode.status==='running'
  ? '<span class="drama-episode-spinner" aria-hidden="true"></span>'
  : icon('film');
 return `${indicator}<strong>第${episode.number}集</strong><span>${status}</span>`;
}
function refreshDramaEpisodeCards(){
 if(!comicDevice.classList.contains('collection-mode'))return;
 const collection=dramaCollections.find(item=>item.id===dramaCurrent);
 for(const button of sub.querySelectorAll('[data-drama-episode]')){
  const episode=collection?.episodes.find(item=>item.number===Number(button.dataset.dramaEpisode));
  if(!episode||button.classList.contains('status-'+episode.status))continue;
  button.classList.remove('status-running','status-done','status-failed');
  button.classList.add('status-'+episode.status);
  button.innerHTML=dramaEpisodeCardContent(episode);
 }
}
function openDramaCollection(id){
 const c=dramaCollections.find(c=>c.id===id);if(!c){openMy('drama');return;}dramaCurrent=id;
 showSub(c.title,`<p class="drama-collection-note">${flowEscape(c.settings.style)} · ${flowEscape(c.settings.duration)}／集 · ${flowEscape(c.settings.ratio)}</p><p id="drama-manage-feedback" class="drama-my-feedback" role="status"></p><div class="drama-episode-grid">${c.episodes.slice().sort((a,b)=>a.number-b.number).map(e=>`<button data-drama-episode="${e.number}" class="drama-episode status-${e.status}" aria-pressed="false">${dramaEpisodeCardContent(e)}</button>`).join('')}</div>`);
 comicDevice.classList.add('collection-mode');setNav(3);document.querySelector('.subhead').insertAdjacentHTML('beforeend','<button type="button" class="drama-manage-button" id="drama-manage-toggle">管理</button>');comicDevice.insertAdjacentHTML('beforeend','<div class="flow-footer" id="task-footer"><button id="drama-continue">继续创作 →</button></div>');
 let managing=false;const selected=new Set();const feedback=document.querySelector('#drama-manage-feedback');const footer=document.querySelector('#task-footer');const update=()=>{document.querySelectorAll('[data-drama-episode]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(Number(b.dataset.dramaEpisode)))));document.querySelector('#drama-manage-toggle').textContent=managing?'完成':'管理';footer.classList.toggle('drama-manage-footer',managing);footer.innerHTML=managing?`<button class="flow-secondary" id="drama-batch-download">下载选中（${selected.size}）</button><button id="drama-batch-delete" class="drama-danger" ${selected.size?'':'disabled'}>删除选中</button>`:'<button id="drama-continue">继续创作 →</button>';document.querySelector('#drama-continue')?.addEventListener('click',()=>continueDrama(id));document.querySelector('#drama-batch-download')?.addEventListener('click',()=>{const current=dramaCollections.find(x=>x.id===id);const episodes=current?.episodes.filter(e=>selected.has(e.number)&&e.status==='done'&&(e.videoUrl||e.mediaUrl))||[];if(!episodes.length){feedback.textContent='选中的分集暂时没有可下载成片。';return;}episodes.forEach((e,i)=>{const a=document.createElement('a');a.href=e.videoUrl||e.mediaUrl;a.download=`${current.title}-第${e.number}集.mp4`;a.style.display='none';document.body.append(a);setTimeout(()=>{a.click();a.remove();},i*250);});});document.querySelector('#drama-batch-delete')?.addEventListener('click',()=>{if(!selected.size)return;const nums=[...selected];if(!confirm(`确定删除选中的 ${nums.length} 集吗？`))return;const next=flowClone(dramaCollections);const current=next.find(x=>x.id===id);current.episodes=current.episodes.filter(e=>!selected.has(e.number));if(!current.episodes.length){const ok=dramaPersist(next.filter(x=>x.id!==id));if(ok)openMy('drama');else feedback.textContent='删除未保存，请重试。';return;}current.updatedAt=Date.now();if(dramaPersist(next))openDramaCollection(id);else feedback.textContent='删除未保存，请重试。';});};
 document.querySelector('#drama-manage-toggle').onclick=()=>{managing=!managing;selected.clear();feedback.textContent='';update();};document.querySelector('#drama-continue').onclick=()=>continueDrama(id);document.querySelectorAll('[data-drama-episode]').forEach(b=>b.onclick=()=>{const number=Number(b.dataset.dramaEpisode);if(managing){selected.has(number)?selected.delete(number):selected.add(number);feedback.textContent=selected.size?`已选 ${selected.size} 集`:'请选择要管理的分集';update();return;}openDramaEpisode(id,number);});document.querySelector('.subhead [data-back]').onclick=e=>{e.stopPropagation();openMy('drama');};showDramaReview(id);
}
function openDramaEpisode(id,number){
 const c=dramaCollections.find(c=>c.id===id),ep=c?.episodes.find(e=>e.number===number);if(!ep)return;dramaCurrent=id;
 if(ep.status==='done'){
  const video=ep.videoUrl||ep.mediaUrl;
  const template=templates[c.template]??templates.find(item=>item.name===c.title||item.plot===ep.input?.description);
  openCompletedWork({
   title:c.episodes.length>1?c.title+' · 第'+number+'集':c.title,
   preview:template?'assets/'+template.art:'',video,
   onBack:()=>dramaCollections.some(item=>item.id===id)?openDramaCollection(id):openMy('drama'),
   onAgain:()=>continueDrama(id,number),
   onSave:video?()=>{const link=document.createElement('a');link.href=video;link.download=c.title+'-第'+number+'集.mp4';link.click();}:null,
   onRemove:()=>{
    const next=flowClone(dramaCollections);
    const collection=next.find(item=>item.id===id);
    collection.episodes=collection.episodes.filter(item=>item.number!==number);
    const saved=dramaPersist(collection.episodes.length?next:next.filter(item=>item.id!==id));
    if(saved)renderTaskNotices();
    return saved;
   }
  });
  showDramaReview(id,number);
  return;
 }
 const videoUrl=ep.videoUrl||ep.mediaUrl;const statusText={running:'视频正在生成，完成后可在这里播放。',failed:'本集生成失败，可调整后重试。',done:videoUrl?'成片已就绪，可以播放或下载。':'当前为原型完成态，尚无实际视频文件。'}[ep.status];
 showSub('第'+number+'集',`<section class="drama-video-player" aria-label="第${number}集视频播放">${videoUrl?`<video src="${flowEscape(videoUrl)}" controls playsinline preload="metadata"></video>`:`<div class="drama-player-empty"><span>${icon('film')}</span><strong>${ep.status==='running'?'视频生成中':ep.status==='failed'?'本集生成失败':'等待成片文件'}</strong><small>${ep.status==='done'?'当前演示没有实际视频文件':'生成完成后可在此播放'}</small></div>`}</section><section class="drama-player-info"><h3>${flowEscape(c.title)}</h3><p>第${number}集 · ${statusText}</p></section><p id="drama-episode-feedback" class="drama-my-feedback" role="status"></p>`);
 comicDevice.classList.add('task-mode');setNav(3);
 const canDownload=!!videoUrl&&ep.status==='done';
 const action={
  failed:'<button id="drama-redo" class="flow-secondary">调整后重试</button>',
  done:'<button id="drama-redo" class="flow-secondary">再次创作</button>'
 }[ep.status]||'';
 const download=canDownload?'<button id="drama-download">下载视频</button>':'';
 if(action||download){
  comicDevice.insertAdjacentHTML('beforeend',`<div id="task-footer" class="flow-footer drama-player-footer${action&&download?' has-secondary':''}">${action}${download}</div>`);
 }
 document.querySelector('.subhead [data-back]').onclick=e=>{e.stopPropagation();openDramaCollection(id);};document.querySelector('#drama-redo')?.addEventListener('click',()=>continueDrama(id,number));document.querySelector('#drama-download')?.addEventListener('click',()=>{if(!canDownload)return;const a=document.createElement('a');a.href=videoUrl;a.download=`${c.title}-第${number}集.mp4`;a.click();});showDramaReview(id,number);
}
const review=document.createElement('section');review.id='flow-review';review.className='flow-review';review.hidden=true;review.innerHTML='<strong>剧集生成演示</strong><p id="flow-review-task"></p><label>选择分集 <select id="drama-review-episode"></select></label><div><button data-flow-state="running">生成中</button><button data-flow-state="failed">明确失败</button><button data-flow-state="done">完成</button></div><small>仅切换本机演示状态；未接生成或计费服务，不生成真实视频。</small><p id="flow-review-error" role="status"></p>';document.querySelector('.workspace').append(review);
function showDramaReview(id,number){const c=dramaCollections.find(c=>c.id===id);review.hidden=false;document.querySelector('#flow-review-task').textContent=c.title;document.querySelector('#drama-review-episode').innerHTML=c.episodes.map(e=>`<option value="${e.number}" ${number===e.number?'selected':''}>第${e.number}集</option>`).join('');}
review.addEventListener('click',e=>{const b=e.target.closest('[data-flow-state]');if(!b)return;const number=Number(document.querySelector('#drama-review-episode').value),next=flowClone(dramaCollections),c=next.find(c=>c.id===dramaCurrent),episode=c?.episodes.find(ep=>ep.number===number);if(!episode)return;episode.status=b.dataset.flowState;delete episode.demoReadyAt;episode.updatedAt=Date.now();episode.completedAt=episode.status==='done'?episode.updatedAt:null;c.updatedAt=Date.now();if(!dramaPersist(next)){document.querySelector('#flow-review-error').textContent='状态未保存，请重试。';return;}renderTaskNotices();if(comicDevice.matches('.task-mode,.completed-work-mode'))openDramaEpisode(c.id,number);else openDramaCollection(c.id);});
if(new URLSearchParams(location.search).get('page')==='create')openComic('comic');
