// 原型在本机模拟任务完成，不调用生成服务。
let completionCheckRunning=false;
const seenTaskNotices={};
if(!reviewScenario)try{Object.assign(seenTaskNotices,JSON.parse(localStorage.getItem('comic-seen-task-notices')||'{}'));}catch{}

function renderTaskNotices(){
 const commerce=cfState.tasks
  .filter(task=>task.status==='done'&&task.completedAt)
  .map(task=>({id:task.id,time:task.completedAt,title:task.title,open:()=>cfOpenTask(task.id)}));
 const drama=dramaCollections.flatMap(collection=>{
  if(!collection.episodes.length||collection.episodes.some(episode=>episode.status!=='done'))return [];
  const episode=collection.episodes.reduce((last,next)=>next.number>last.number?next:last);
  const time=Math.max(...collection.episodes.map(item=>item.completedAt||0));
  return time?[{id:collection.id,time,title:collection.title,open:()=>openDramaEpisode(collection.id,episode.number)}]:[];
 });
 for(const [kind,items] of [['commerce',commerce],['drama',drama]]){
  const host=document.querySelector('[data-task-notice="'+kind+'"]');
  if(!host)continue;
  const latest=items.reduce((result,item)=>!result||item.time>result.time?item:result,null);
  const key=latest?latest.id+':'+latest.time:'';
  const visible=latest&&seenTaskNotices[kind]!==key;
  host.hidden=!visible;
  if(!visible){host.replaceChildren();continue;}
  if(host.firstElementChild?.dataset.noticeKey===key)continue;
  host.innerHTML=`<button type="button" class="task-notice" data-notice-key="${flowEscape(key)}">
   <span class="task-notice-mark" aria-hidden="true">✓</span>
   <span class="task-notice-copy"><strong>生成完成</strong><small>${flowEscape(latest.title)}</small></span>
   <span class="task-notice-link">查看作品 <span aria-hidden="true">›</span></span>
  </button>`;
  host.firstElementChild.onclick=()=>{
   seenTaskNotices[kind]=key;
   try{if(!reviewScenario)localStorage.setItem('comic-seen-task-notices',JSON.stringify(seenTaskNotices));}catch{}
   const scroll=screen.scrollTop;
   const filter=commerceFilter;
   renderTaskNotices();
   latest.open();
   sub.querySelector('.subhead [data-back]').onclick=event=>{
    event.stopPropagation();
    if(kind==='commerce'){commerceFilter=filter;openCommerce();screen.scrollTop=scroll;}
    else goHome();
   };
  };
 }
}

async function advanceDemoGeneration(){
 if(completionCheckRunning||cfBusy)return;
 completionCheckRunning=true;
 try{
  const now=Date.now();
  const due=(task)=>task.status==='running'&&task.demoReadyAt&&task.demoReadyAt<=now;
  const commerceTasks=cfState.tasks.filter(due);
  for(const task of commerceTasks){task.status='done';task.completedAt=now;}
  const commerceChanged=commerceTasks.length>0&&await cfPersist();
  if(!commerceChanged)for(const task of commerceTasks){task.status='running';delete task.completedAt;}

  let dramaChanged=false;
  if(dramaCollections.some(collection=>collection.episodes.some(due))){
   const next=flowClone(dramaCollections);
   for(const collection of next){
    for(const episode of collection.episodes.filter(due)){
     episode.status='done';
     episode.completedAt=episode.updatedAt=collection.updatedAt=now;
    }
   }
   dramaChanged=dramaPersist(next);
  }
  if(!commerceChanged&&!dramaChanged)return;
  renderTaskNotices();
  if(commerceChanged){
   cfRefresh();
   const waitingId=sub.querySelector('[data-cf-wait-id]')?.dataset.cfWaitId;
   if(!sub.hidden&&!sub.classList.contains('hidden')&&commerceTasks.some(task=>task.id===waitingId)){
    cfOpenTask(waitingId);
   }
  }
  if(dramaChanged)refreshDramaEpisodeCards();
  const panel=sub.matches('.hidden')?null:sub.querySelector('.my-category-tabs [aria-selected="true"]');
  if(panel&&(panel.dataset.myCategory==='drama'?dramaChanged:panel.dataset.myCategory!=='favorites'&&commerceChanged)){
   const scroll=screen.scrollTop;
   const focused=document.activeElement;
   const focusKey=['cfTask','dramaOpen','myCategory'].find(key=>focused?.dataset[key]);
   openMy(panel.dataset.myCategory);
   screen.scrollTop=scroll;
   if(focusKey){
    const restore=()=>Array.from(sub.querySelectorAll('button')).find(button=>button.dataset[focusKey]===focused.dataset[focusKey])?.focus({preventScroll:true});
    if(focusKey==='cfTask')cfReady.then(restore);
    else restore();
   }
  }
 }finally{completionCheckRunning=false;}
}

cfReady.then(()=>{
 renderTaskNotices();
 advanceDemoGeneration();
 setInterval(advanceDemoGeneration,1000);
});

function openCompletedWork({title,preview='',video='',isImage=false,onBack,onRemove,onAgain,onSave}){
 const media=video
  ? `<video src="${flowEscape(video)}" controls playsinline preload="metadata"></video>`
  : preview
   ? `<img src="${flowEscape(preview)}" alt="${isImage?'作品图片':'作品预览'}">`
   : `<div class="completed-work-placeholder">${icon('film')}<span>暂无成片预览</span></div>`;
 showSub(flowEscape(title),`<section class="completed-work" aria-label="生成结果">
  <div class="completed-work-media${isImage?' is-image':''}">${media}${!video&&preview&&!onSave?'<small>参考素材</small>':''}</div>
  <h3>生成完成</h3>
  ${!onSave?'<p>原型演示，暂无成片文件可保存</p>':''}
  <p id="completed-work-feedback" role="status"></p>
 </section>`);
 comicDevice.classList.add('completed-work-mode');
 setNav(3);
 const header=sub.querySelector('.subhead');
 header.insertAdjacentHTML('beforeend',`<button type="button" class="completed-work-delete" aria-label="删除作品"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/></svg></button>`);
 header.querySelector('[data-back]').onclick=event=>{event.stopPropagation();onBack();};
 header.querySelector('.completed-work-delete').onclick=async event=>{
  const button=event.currentTarget;
  if(!confirm('删除这件作品？'))return;
  button.disabled=true;
  if(await onRemove()){if(button.isConnected)onBack();return;}
  if(button.isConnected){
   button.disabled=false;
   document.querySelector('#completed-work-feedback').textContent='删除未成功，请重试。';
  }
 };
 cfFooter(`<button type="button" class="cf-secondary" id="completed-work-again">再制作一个</button>
  <button type="button" id="completed-work-save" ${onSave?'':'disabled'}>保存</button>`);
 document.querySelector('#completed-work-again').onclick=onAgain;
 if(onSave)document.querySelector('#completed-work-save').onclick=onSave;
}
