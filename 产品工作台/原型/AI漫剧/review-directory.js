const reviewDirectory=document.querySelector('#review-directory');
const reviewGroups=[
 ['AI 带货',[
  ['commerce-home','带货首页'],['commerce-detail','模板详情'],['commerce-report-options','模板详情 · 更多操作'],['commerce-report','举报成功提示'],
  ['commerce-tools','全部创作工具'],['commerce-portrait-album','AI 写真 · 系统相册'],['commerce-portrait','AI 写真 · 选图后'],['commerce-portrait-running','我的图文 · 写真生成中'],['commerce-portrait-failed','AI 写真 · 生成失败'],['commerce-portrait-done','AI 写真 · 生成完成'],['commerce-performance-album','唱歌跳舞 · 系统相册'],['commerce-performance','唱歌跳舞 · 选图后'],['commerce-performance-running','我的视频 · 唱跳生成中'],['commerce-performance-failed','唱歌跳舞 · 生成失败'],['commerce-performance-done','唱歌跳舞 · 生成完成'],['commerce-form','一键复刻 · 生成页'],['commerce-settings','生成设置弹层'],
  ['commerce-image-assist','AI 帮写 · 根据图片'],['commerce-ready','已填示例 · 体验提交'],['commerce-consent','生成前确认'],
  ['commerce-running','我的视频 · 生成中'],
  ['commerce-failed','我的视频 · 生成失败'],['commerce-failed-result','视频作品 · 失败页'],['commerce-retry','失败 · 调整后重试'],
  ['commerce-done','我的视频 · 已完成'],['commerce-notice','带货首页 · 完成提醒'],['commerce-result','视频作品 · 完成页']]],
 ['AI 漫剧与短剧',[
  ['home','漫剧首页'],['ranking','爆款素材榜'],['ranking-pinned','爆款素材榜 · Tab 吸顶'],['comic-detail','漫剧模板详情'],['income','收益说明'],
  ['comic-form','AI 漫剧 · 生成页'],['short-form','AI 短剧 · 生成页'],['comic-settings','成片设置弹层'],
  ['drama-running','我的剧集 · 生成中'],
  ['drama-failed','我的剧集 · 生成失败'],['drama-done','我的剧集 · 已完成'],
  ['drama-collection','作品合集与分集'],['drama-collection-running','合集分集 · 生成中'],['drama-manage','合集管理'],['drama-notice','漫剧首页 · 完成提醒'],['drama-result','剧集作品 · 完成页']]],
 ['智能体创作',[
  ['agent-script','剧本生成'],['agent-novel','小说创作'],['writing-running','文稿 · 生成中'],
  ['writing-done','文稿 · 生成结果'],['writing-records','创作记录'],['writing-edit','文稿二次编辑']]],
 ['我的与全局入口',[
  ['my-empty','我的 · 空状态'],['my-video','视频列表'],['my-image','图文列表'],
  ['my-favorites','我的收藏'],['quick-tools','热门创作弹层']]]
];
const currentReview=reviewGroups.flatMap(([,items])=>items).find(([id])=>id===reviewScenario);
reviewDirectory.innerHTML=`<header><h1>原型目录</h1><a href="?page=commerce">打开带货实操页 ↗</a></header>
 <p class="review-flow">带货模板详情 → 生成设置 → 我的任务 → 完成提醒 → 作品详情</p>
 <p class="review-caption">${currentReview?'正在预览 · '+currentReview[1]:'选一个页面或状态查看'}<br>目录示例独立于正常使用记录。</p>
 <nav aria-label="原型页面与状态">${reviewGroups.map(([title,items])=>`
  <details ${items.some(([id])=>id===reviewScenario)||title==='AI 带货'?'open':''}>
   <summary>${title}</summary>
   ${items.map(([id,label])=>`<a href="?scenario=${id}" ${id===reviewScenario?'aria-current="page"':''}>${label}</a>`).join('')}
  </details>`).join('')}</nav>`;
const directoryToggle=document.querySelector('#review-directory-toggle');
directoryToggle.onclick=()=>{
 const open=reviewDirectory.classList.toggle('is-open');
 directoryToggle.setAttribute('aria-expanded',String(open));
};
const currentReviewLink=reviewDirectory.querySelector('[aria-current]');
if(currentReviewLink&&reviewDirectory.offsetWidth){
 const link=currentReviewLink.getBoundingClientRect(), sidebar=reviewDirectory.getBoundingClientRect();
 if(link.bottom>sidebar.bottom)reviewDirectory.scrollTop+=link.bottom-sidebar.bottom+12;
}

function reviewCommerceTask(status,key='selling'){
 const template=key==='image'?cfTemplates.findIndex(item=>item.type==='商品图'):0;
 const item=cfTemplates[template];
 return {id:'directory-'+key+'-'+status,key,title:item.name,status,createdAt:Date.now(),
  completedAt:status==='done'?Date.now():null,source:{kind:'commerce'},
  input:{...cfBlank(key),template,text:cfTemplateText(template)}};
}
function reviewDramaTask(status){
 const title=templates[0].name;
 const input={...comicEntryDrafts.comic,name:title,description:templates[0].plot};
 return {id:'directory-drama',title,template:0,kind:'comic',settings:input,updatedAt:Date.now(),
  episodes:[{id:'directory-episode',number:1,status,input,completedAt:status==='done'?Date.now():null}]};
}
async function reviewCommerceForm(ready=false,imageOnly=false){
 const draft=cfBlank('selling');
 cfApplyTemplate(draft,0);
 if(ready){
  const response=await fetch('assets/commerce/reference-bag.jpg');
  if(!response.ok)throw Error('示例商品图加载失败');
  draft.asset=new File([await response.blob()],'通勤包示例.jpg',{type:'image/jpeg'});
 }
 if(imageOnly)draft.text='';
 cfState.drafts.selling=draft;
 cfOpenForm('selling',{kind:'commerce-template',index:0,parent:{kind:'commerce'}});
}
function reviewClick(selector){document.querySelector(selector).click();}
async function openReviewScenario(id){
 await cfReady;
 const photoTask=/^commerce-(portrait|performance)-(running|failed|done)$/.exec(id);
 if(photoTask){
  const [,key,status]=photoTask;
  const template=cfTemplates.findIndex(item=>item.type===cfFeatures[key].name);
  const item=cfTemplates[template];
  const input=cfBlank(key);
  cfApplyTemplate(input,template);
  input.asset=await cfExamplePhoto(item);
  const task={id:id,key,title:item.name,status,input,createdAt:Date.now(),
   completedAt:status==='done'?Date.now():null,source:{kind:'commerce'}};
  cfState.tasks=[task];
  if(status==='running')openMy(cfFeatures[key].image?'image':'video');
  else cfOpenTask(task.id);
  return;
 }
 const commerceStates={'commerce-running':'running','commerce-failed':'failed','commerce-failed-result':'failed','commerce-retry':'failed','commerce-done':'done','commerce-notice':'done','commerce-result':'done'};
 const dramaStates={'drama-running':'running','drama-failed':'failed','drama-done':'done','drama-collection':'done','drama-collection-running':'running','drama-manage':'done','drama-notice':'done','drama-result':'done'};
 if(commerceStates[id]){
  const task=reviewCommerceTask(commerceStates[id]);
  cfState.tasks=[task];
  if(id==='commerce-notice')openCommerce();
  else if(['commerce-result','commerce-failed-result','commerce-retry'].includes(id)){
   cfOpenTask(task.id);
   if(id==='commerce-retry')reviewClick('#cf-retry');
  }else openMy('video');
  return;
 }
 if(dramaStates[id]){
  const task=reviewDramaTask(dramaStates[id]);
  dramaCollections=[task];
  if(id==='drama-notice'){goHome();renderTaskNotices();}
  else if(id==='drama-result')openDramaEpisode(task.id,1);
  else if(['drama-collection','drama-collection-running','drama-manage'].includes(id)){
   openDramaCollection(task.id);
   if(id==='drama-manage')reviewClick('#drama-manage-toggle');
  }else openMy('drama');
  return;
 }
 switch(id){
  case 'commerce-home':openCommerce();break;
  case 'commerce-detail':case 'commerce-report-options':case 'commerce-report':
   cfTemplateDetail(0,{kind:'commerce'});
   if(id!=='commerce-detail'){
    sub.querySelector('#cf-detail-more').focus({preventScroll:true});
    reviewClick('#cf-detail-more');
   }
   if(id==='commerce-report')reviewClick('#cf-report-template');
   break;
  case 'commerce-tools':cfOpenTools({kind:'commerce'});break;
  case 'commerce-portrait-album':case 'commerce-performance-album':
   cfOpenTools({kind:'commerce'});
   reviewClick(id==='commerce-portrait-album'?'[data-cf-tool=portrait]':'[data-cf-tool=performance]');
   break;
  case 'commerce-portrait':case 'commerce-performance': {
   const key=id==='commerce-portrait'?'portrait':'performance';
   const draft=cfBlank(key);
   draft.text=cfFeatures[key].sample;
   draft.asset=await cfExamplePhoto(cfPhotoExamples.find(example=>example.type===cfFeatures[key].name));
   cfState.drafts[key]=draft;
   cfOpenPhotoPreparation(key,{kind:'commerce-tools',parent:{kind:'commerce'}});
   break;
  }
  case 'commerce-image-assist':await reviewCommerceForm(true,true);break;
  case 'commerce-form':case 'commerce-settings':case 'commerce-ready':case 'commerce-consent':
   await reviewCommerceForm(['commerce-ready','commerce-consent'].includes(id));
   if(id==='commerce-settings')reviewClick('[data-cf-setting="model"]');
   if(id==='commerce-consent')reviewClick('#cf-submit');
   break;
  case 'home':goHome();break;
  case 'ranking':openRemakeRanking();break;
  case 'ranking-pinned':openRemakeRanking('pinned');break;
  case 'comic-detail':openTemplateDetail(0);break;
  case 'income':goHome();reviewClick('[data-income-info]');break;
  case 'comic-form':case 'short-form':case 'comic-settings':
   openComic(id==='short-form'?'short':'comic');
   if(id==='comic-settings')reviewClick('[data-comic-setting="model"]');
   break;
  case 'agent-script':case 'agent-novel':openAgent(id==='agent-script'?'script':'novel');break;
  case 'writing-running':case 'writing-done':
   writingDrafts.script.text=scriptTemplates[0].seed;
   openAgent('script');
   reviewClick('#writing-ai');
   break;
  case 'writing-records':case 'writing-edit':
   writingSaved=[{id:'directory-writing',kind:'script',title:scriptTemplates[0].title,text:scriptTemplates[0].seed,genre:scriptTemplates[0].genre,updatedAt:Date.now()}];
   openWritingRecords();
   if(id==='writing-edit')sub.querySelector('.writing-record-card button').click();
   break;
  case 'my-empty':openMy('drama');break;
  case 'my-video':case 'my-image':{
   const image=id==='my-image';
   cfState.tasks=Object.keys(cfStatus).map(status=>reviewCommerceTask(status,image?'image':'selling'));
   openMy(image?'image':'video');break;
  }
  case 'my-favorites':savedTemplates.add(0);openMy('favorites');break;
  case 'quick-tools':goHome();reviewClick('#floating-tools');break;
 }
}
if(currentReview)openReviewScenario(reviewScenario).catch(error=>{
 reviewDirectory.querySelector('.review-caption').textContent='该状态无法载入，请刷新重试。';
 console.error(error);
});
