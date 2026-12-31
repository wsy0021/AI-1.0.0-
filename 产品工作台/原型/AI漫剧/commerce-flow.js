// 带货制作交互。任务和素材仅保存在本浏览器，未连接生成与收费服务。
const cfFeatures={
 selling:{name:'视频带货',asset:'商品图',text:'视频描述',hint:'商品是什么？突出哪些卖点？想在什么场景展示？\n例如：浅色通勤包，展示大容量和细腻皮质，镜头从整体缓慢推近细节。',sample:'浅色通勤包置于简洁桌面。镜头从整体缓慢推近皮质细节，再展示分区与大容量，画面明亮自然。'},
 visit:{name:'探店视频',asset:'门店图片',text:'探店描述',hint:'描述门店特色、环境、招牌产品和希望呈现的探店体验。',sample:'镜头从门店外观进入店内，展示空间环境、招牌产品与体验细节，以自然的探店视角串联画面。'},
 story:{name:'剧情带货',asset:'商品图',text:'视频描述',hint:'写下人物、场景、剧情转折，以及商品如何自然出现。\n例如：加班女孩收到朋友送来的咖啡，一杯温热唤回好心情。',sample:'加班的女孩独自坐在办公桌前，朋友带来一杯咖啡。她喝下一口后露出笑容，镜头停留在杯身与升腾的热气。'},
 remake:{name:'爆款复刻',text:'补充要求',hint:'可补充需要保留的镜头、要强调的商品卖点，以及希望调整的内容。',sample:'沿用参考视频的镜头节奏，突出商品外观与使用场景。',reference:true},
 presenter:{name:'数字人口播',asset:'人物图',text:'口播文案',hint:'输入想让人物说出的完整文案。\n例如：通勤装不下？试试这只轻便大容量的包，电脑、水杯都能轻松收纳。',sample:'每天出门都担心包不够装？这只通勤包轻便又能装，分区清晰，电脑、水杯都能轻松收纳。',person:true},
 shoot:{name:'商拍视频',asset:'服装图',text:'商拍描述',hint:'描述服装版型、拍摄场景和模特动作。\n例如：模特穿着上传的服装，走过简洁街道，展示正面、侧面与面料细节。',sample:'模特穿着上传的服装，在明亮的简约空间自然转身，依次展示正面、侧面和面料细节，镜头平稳。',model:true},
 image:{name:'商品图',asset:'商品图',text:'画面描述',hint:'想把商品放在什么场景？描述背景、光线、构图，以及要保留的商品细节。',sample:'保留商品原貌，放在浅米色展台上，柔和侧光突出材质，背景干净，商品位于画面中央。',image:true},
 portrait:{
  name:'AI写真',asset:'人像照片',text:'写真描述',image:true,defaultRatio:'3:4',
  toolDescription:'上传照片，创作个人写真',photoFirst:true,
  hint:'描述想要的穿搭、场景与光线，例如：清晨窗边的自然光，浅色衬衫，保留人物五官。',
  sample:'保留人物五官与发型，穿浅色衬衫坐在窗边，以柔和自然光呈现清透的半身写真。'
 },
 performance:{
  name:'唱歌跳舞',asset:'人物照片',text:'表演描述',
  toolDescription:'让照片里的角色唱歌或跳舞',photoFirst:true,
  hint:'描述演唱或舞蹈动作、表情与场景，例如：在简洁舞台轻快地跳舞，保持原有外貌和服装。',
  sample:'人物在简洁舞台上随轻快节奏小幅摆动，动作自然，保留原照片中的外貌和服装。'
 },
 poster:{name:'海报修图',asset:'图片',text:'修改要求',hint:'描述要调整的背景、构图、色调，或海报上需要出现的文字。',sample:'保留商品主体，背景改为奶油色，顶部加入“新品上市”，整体简洁，突出商品。',image:true}
};
const cfPhotoExamples=[
 {name:'窗边自然光写真',category:'自然光',art:'portraits/0.jpg',type:'AI写真',description:cfFeatures.portrait.sample},
 {name:'极简棚拍肖像',category:'棚拍',art:'portraits/1.jpg',type:'AI写真',description:'保留人物五官，以浅灰背景和柔和侧光拍摄半身肖像，神情自然。'},
 {name:'街头日常写真',category:'街拍',art:'portraits/2.jpg',type:'AI写真',description:'保留人物外貌，在街边自然行走，用暖色傍晚光线拍摄。'},
 {name:'舞台轻舞',category:'跳舞',art:'portraits/2.jpg',type:'唱歌跳舞',description:cfFeatures.performance.sample},
 {name:'近景演唱',category:'唱歌',art:'portraits/3.jpg',type:'唱歌跳舞',description:'人物面对镜头演唱，嘴型和表情自然，镜头缓慢推近，保持外貌和穿搭。'},
 {name:'街头律动',category:'跳舞',art:'portraits/1.jpg',type:'唱歌跳舞',description:'人物在街头做简单的摆手与踏步动作，镜头保持稳定，服装和发型不变。'}
];
const cfTemplates=commerceItems.concat([{name:'让形象开口，讲清好物卖点',category:'口播示例',art:'portraits/0.jpg',type:'数字人口播'},{name:'穿出质感，展示面料细节',category:'商拍示例',art:'garment-sketch.svg',type:'商拍视频'},{name:'跟上镜头节奏，复刻带货创意',category:'复刻示例',art:'bag.jpg',type:'爆款复刻'},{name:'干净背景，突出商品质感',category:'商品图示例',art:'skincare.jpg',type:'商品图'},{name:'新品海报，让卖点更醒目',category:'海报示例',art:'cosmetics.jpg',type:'海报修图'}],commerceCompareItems,cfPhotoExamples);
const cfStatus={running:'生成中',failed:'生成失败',done:'已完成'};
let cfState={drafts:{},tasks:[]},cfDB=null,cfStorageError='',cfWrite=Promise.resolve(),cfView=0,cfCurrent=null,cfBusy=false,cfReading=0,cfURLs=[],cfSource=null;
const cfReady=new Promise(resolve=>{
 if(reviewScenario){resolve();return;}
 try{const req=indexedDB.open('comic-commerce-flow',1);req.onupgradeneeded=()=>req.result.createObjectStore('records');req.onerror=()=>{cfStorageError='本机存储暂不可用，输入仍可编辑；恢复后再提交。';resolve();};req.onsuccess=()=>{cfDB=req.result;const r=cfDB.transaction('records').objectStore('records').get('state');r.onsuccess=()=>{if(r.result?.drafts&&Array.isArray(r.result.tasks)){
  cfState=r.result;
  for(const task of cfState.tasks){
   if(task.status==='unknown'){
    task.status='running';
    task.demoReadyAt=Date.now()+demoGenerationDelay;
   }
  }
 }resolve();};r.onerror=()=>{cfStorageError='本机记录读取失败，请保留浏览器数据。';resolve();};};}catch{cfStorageError='本机存储暂不可用，暂时无法提交。';resolve();}
});
function cfPersist(){if(reviewScenario)return Promise.resolve(true);const snapshot=structuredClone(cfState);const run=()=>new Promise(resolve=>{if(!cfDB){resolve(false);return;}try{const tx=cfDB.transaction('records','readwrite');tx.objectStore('records').put(snapshot,'state');tx.oncomplete=()=>{cfStorageError='';resolve(true);};tx.onerror=tx.onabort=()=>resolve(false);}catch{resolve(false);}});cfWrite=cfWrite.then(run,run);return cfWrite;}
function cfSaveDraft(){cfPersist().then(ok=>{if(!ok)cfFeedback('草稿未能保存，请保留当前页面并释放浏览器存储空间后重试。');});}
const cfVideoModel='Seedance 2.0';
const cfSettingLabels={
 model:'生成模型',duration:'视频时长',resolution:'清晰度',ratio:'画面比例',
 region:'目标市场',language:'内容语言'
};
const cfLocalizationSettings={
 region:{options:comicOutputSettings.region.options,hint:'选择内容主要面向的国家或地区。'},
 language:{options:comicOutputSettings.language.options,hint:'选择成品文案、字幕或口播使用的语言。'}
};

function cfOutputSettings(isImage){
 const optionsByField=isImage
  ? {model:['标准'],resolution:['1024P'],ratio:['1:1','3:4','9:16','16:9']}
  : {model:[cfVideoModel],duration:['5秒','10秒'],resolution:['720P','1080P'],ratio:['9:16','16:9','1:1']};
 return Object.fromEntries(
  [...Object.entries(optionsByField).map(([field,options])=>[field,{options}]),...Object.entries(cfLocalizationSettings)]
   .map(([field,config])=>[field,{...config,label:isImage&&field==='model'?'生成模式':cfSettingLabels[field]}])
 );
}

function cfRenderSettings(draft,settings){
 return Object.entries(settings).map(([field,{label,options}])=>{
  if(!options.includes(draft.settings[field]))draft.settings[field]=options[0];
  return outputSettingRow('data-cf-setting',field,label,draft.settings[field]);
 }).join('');
}

function cfDefaultSettings(feature){
 return {model:feature.image?'标准':cfVideoModel,duration:'5秒',
  resolution:feature.image?'1024P':'720P',ratio:feature.defaultRatio||'9:16'};
}
function cfBlank(key){return {id:flowId(),key,text:'',asset:null,reference:null,person:null,model:null,template:null,settings:cfDefaultSettings(cfFeatures[key]),taskId:null,undo:null};}
function cfFeatureKey(name){return Object.keys(cfFeatures).find(k=>cfFeatures[k].name===name)||'selling';}
function cfCaptureSource(){
 return {kind:'commerce',scroll:screen.scrollTop,filter:commerceFilter,rankingScroll:sub.querySelector('.commerce-ranking-list')?.scrollLeft};
}
function cfReturn(source=cfSource){
 if(source?.kind==='commerce-template'){cfTemplateDetail(source.index,source.parent);return;}
 if(source?.kind==='commerce-tools'){cfOpenTools(source.parent);return;}
 if(source?.kind==='my'){openMy();return;}
 if(source?.kind==='remake-ranking'){openRemakeRanking(source.scroll,source.entry,source.board);return;}
 commerceFilter=source?.filter||source?.inspirationFilter||commerceFilter;
 openCommerce();
 screen.scrollTop=source?.scroll||0;
 sub.querySelector('.commerce-ranking-list').scrollLeft=source?.rankingScroll||0;
}
function cfCleanup(){comicDevice.querySelector('.cf-photo-album')?.close();cfView++;cfReading=0;cfCurrent=null;cfURLs.forEach(URL.revokeObjectURL);cfURLs=[];comicDevice.classList.remove('commerce-create-mode','commerce-task-mode','completed-work-mode','commerce-detail-mode');document.querySelector('#cf-footer')?.remove();document.querySelector('#cf-layer')?.remove();if(document.querySelector('#commerce-flow-review'))document.querySelector('#commerce-flow-review').hidden=true;}
const cfShowSub=showSub,cfGoHome=goHome;
showSub=function(title,body){cfCleanup();cfShowSub(title,body);};
goHome=function(){cfCleanup();cfGoHome();};
function cfBack(fn){const b=document.querySelector('#sub .subhead [data-back]');b.onclick=e=>{e.stopPropagation();if(!cfBusy)fn();};}
function cfFeedback(msg){const el=document.querySelector('#cf-feedback');if(el)el.textContent=msg;}
function cfURL(file){const url=URL.createObjectURL(file);cfURLs.push(url);return url;}
function cfErrorUI(){return cfStorageError?`<p class="cf-feedback" role="status">${flowEscape(cfStorageError)}</p>`:'';}
commerceEntry=async function(name,options={}){
 const source=options.source||cfCaptureSource();cfSource=source;
 if(name==='全部工具'){cfOpenTools(source);return;}
 const clean=name.replace(/^复刻模板：/,'');const i=cfTemplates.findIndex(t=>t.name===clean),key=i>=0?cfFeatureKey(cfTemplates[i].type):cfFeatureKey(name);
 if(i>=0&&options.preview){cfTemplateDetail(i,source);return;}
 if(cfFeatures[key].photoFirst){cfPickPhoto(key,source,i);return;}
 showSub('准备创作','<p class="cf-loading" role="status">正在恢复创作内容…</p>');setNav(1);const view=cfView;await cfReady;if(view!==cfView)return;
 if(!cfState.drafts[key])cfState.drafts[key]=cfBlank(key);
 const d=cfState.drafts[key];if(i>=0){const pending=cfState.tasks.find(t=>t.id===d.taskId&&t.status==='running');if(pending){openMy(cfFeatures[key].image?'image':'video');return;}if(!cfApplyTemplate(d,i))return cfOpenForm(key,source);}
 cfOpenForm(key,source);
};
function cfTemplateText(i,key){const texts={5:'彩妆产品摆放在明亮梳妆台上，镜头展示包装与色彩细节，再给出使用场景的画面，整体精致自然。',0:cfFeatures.selling.sample,1:'女孩走入花园，轻喷香水后停下脚步。镜头从人物转到香水瓶，柔和光线透过玻璃，展现瓶身与香气氛围。',2:'运动鞋置于简约展台，近景展示鞋面纹理与鞋底，再切换到上脚行走的画面，节奏轻快，突出轻盈质感。',3:'护肤品置于明亮洗手台，镜头从瓶身推近质地，展示使用步骤，画面自然清透，避免夸大功效。',4:'午后咖啡店里，主角结束忙碌的工作，捧起一杯咖啡慢慢放松。镜头转向杯身与细腻奶泡，呈现温暖日常。'};return cfTemplates[i].description||texts[i]||cfFeatures[key||cfFeatureKey(cfTemplates[i].type)].sample;}
function cfApplyTemplate(d,i){const t=cfTemplates[i],f=cfFeatures[d.key],sample=cfTemplateText(i,d.key);if(d.text.trim()&&d.text!==sample&&!confirm('套用此模板将替换当前描述与生成设置，已上传素材保留。继续吗？'))return false;d.template=i;d.text=sample;d.settings=cfDefaultSettings(f);d.undo=null;d.taskId=null;return true;}
function cfOpenTools(source){showSub('全部工具',`<div class="cf-tool-list">${Object.entries(cfFeatures).map(([key,f])=>`<button data-cf-tool="${key}"><span>${icon(f.image?'grid':f.person?'agent':'film')}</span><strong>${f.name}</strong><small>${f.toolDescription||(f.image?'生成图片':f.reference?'参考视频，复刻带货创意':f.person?'形象与文案，制作口播视频':'上传素材，开启视频创作')}</small><em>›</em></button>`).join('')}</div>`);setNav(1);cfBack(()=>cfReturn(source));document.querySelectorAll('[data-cf-tool]').forEach(b=>b.onclick=()=>commerceEntry(cfFeatures[b.dataset.cfTool].name,{source:cfFeatures[b.dataset.cfTool].toolDescription?{kind:'commerce-tools',parent:source}:source}));}
async function cfExamplePhoto(template){
 const response=await fetch('assets/commerce/'+template.art);
 if(!response.ok)throw Error('示例照片加载失败');
 const photo=await response.blob();
 return new File([photo],template.art.split('/').at(-1),{type:photo.type});
}
function cfTemplateDetail(i,source,returnToForm=null){
 const template=cfTemplates[i];
 showSub('素材模板详情',`<section class="cf-immersive-preview" aria-labelledby="cf-template-name">
  <img src="assets/commerce/${template.art}" alt="${flowEscape(template.name)}封面">
  <span class="cf-template-sample">封面示意</span>
  <div class="cf-immersive-copy">
   <div class="cf-immersive-tags"><span>${template.type}</span><span>${template.category}</span></div>
   <h3 id="cf-template-name">${flowEscape(template.name)}</h3>
   <details class="cf-template-description">
    <summary>模板简介</summary>
    <p>${flowEscape(cfTemplateText(i))}</p>
   </details>
  </div>
 </section><div id="cf-report-feedback" class="cf-report-toast" role="status" aria-atomic="true"></div>`);
 comicDevice.classList.add('commerce-detail-mode');
 setNav(1);
 sub.querySelector('.subhead').insertAdjacentHTML('beforeend',`<div class="cf-detail-actions">
  <button type="button" id="cf-detail-more" aria-label="更多操作" aria-expanded="false" aria-controls="cf-detail-options">
   <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>
  </button>
  <div id="cf-detail-options" hidden><button type="button" id="cf-report-template">举报</button></div>
 </div>`);
 const actions=sub.querySelector('.cf-detail-actions');
 const more=actions.querySelector('#cf-detail-more');
 const options=actions.querySelector('#cf-detail-options');
 const report=actions.querySelector('#cf-report-template');
 const setOptions=open=>{
  more.setAttribute('aria-expanded',String(open));
  options.hidden=!open;
 };
 more.onclick=()=>{
  setOptions(options.hidden);
  if(!options.hidden)more.focus();
 };
 actions.onfocusout=event=>{
  if(event.relatedTarget&&!actions.contains(event.relatedTarget))setOptions(false);
 };
 actions.onkeydown=event=>{
  if(event.key!=='Escape'||options.hidden)return;
  setOptions(false);
  more.focus();
 };
 report.onclick=()=>{
  more.focus();
  setOptions(false);
  cfReportTemplate(template);
 };
 const photoCreation=!!cfFeatures[cfFeatureKey(template.type)].photoFirst;
 cfFooter(`<button type="button" id="cf-use-template">${photoCreation?'开始创作':'一键复刻'}</button>`);
 cfBack(()=>returnToForm?cfOpenForm(returnToForm,source):cfReturn(source));
 const use=document.querySelector('#cf-use-template');
 const templateSource={kind:'commerce-template',index:i,parent:source};
 if(photoCreation){
  use.onclick=()=>cfPickPhoto(cfFeatureKey(template.type),templateSource,i);
  return;
 }
 use.onclick=async()=>{
  const view=cfView;
  await cfReady;
  if(view!==cfView)return;
  const key=returnToForm||cfFeatureKey(template.type);
  const draft=cfState.drafts[key]||(cfState.drafts[key]=cfBlank(key));
  if(!cfApplyTemplate(draft,i))return;
  cfOpenForm(key,returnToForm?source:templateSource);
 };
}

comicDevice.addEventListener('pointerdown',event=>{
 const actions=sub.querySelector('.cf-detail-actions');
 if(!actions||actions.contains(event.target))return;
 actions.querySelector('#cf-detail-more[aria-expanded="true"]')?.click();
});

let cfReportToastTimer;
function cfReportTemplate(template){
 const toast=sub.querySelector('#cf-report-feedback');
 let message='举报成功，我们后续会减少相关内容的推荐';
 if(!reviewScenario){
  try{
   const key='comic-commerce-reports';
   const reports=JSON.parse(localStorage.getItem(key)||'[]');
   reports.push({template:template.name,createdAt:Date.now()});
   localStorage.setItem(key,JSON.stringify(reports));
  }catch{
   message='举报记录保存失败，请重试';
  }
 }
 clearTimeout(cfReportToastTimer);
 toast.textContent=message;
 cfReportToastTimer=setTimeout(()=>{toast.textContent='';},3200);
}

function cfFooter(html){document.querySelector('#cf-footer')?.remove();comicDevice.insertAdjacentHTML('beforeend',`<div id="cf-footer" class="cf-footer">${html}</div>`);}
function cfAssetMarkup(slot,label,required=true){return `<div class="cf-asset" data-cf-slot="${slot}"><div class="cf-asset-preview" id="cf-preview-${slot}"></div><label class="cf-upload" role="button" tabindex="0" for="cf-file-${slot}"><span>＋</span><strong>上传${label}${required?'':'（可选）'}</strong><small>${slot==='reference'?'MP4 / MOV · 3–15秒 · 50MB以内':'JPG / PNG / WebP · 5MB以内'}</small></label><input hidden id="cf-file-${slot}" type="file" accept="${slot==='reference'?'.mp4,.mov,video/mp4,video/quicktime':'image/jpeg,image/png,image/webp'}"><div class="cf-asset-actions" hidden><button type="button" data-cf-replace="${slot}">更换${label}</button><button type="button" data-cf-remove="${slot}">删除</button></div><p class="cf-asset-error" id="cf-error-${slot}" role="status"></p></div>`;}
function cfPickPhoto(key,source,template=-1){
 if(comicDevice.querySelector('.cf-photo-album'))return;
 const photos=[0,1,2,3].map(index=>({art:`portraits/${index}.jpg`}));
 const trigger=document.activeElement;
 const layer=document.createElement('section');
 layer.className='cf-photo-album';
 layer.setAttribute('role','dialog');
 layer.setAttribute('aria-modal','true');
 layer.setAttribute('aria-labelledby','cf-photo-album-title');
 layer.innerHTML=`<header>
  <button type="button" data-album-cancel>取消</button>
  <h2 id="cf-photo-album-title">照片</h2>
  <button type="button" data-album-add disabled>添加</button>
 </header>
 <div class="cf-photo-album-content">
  <h3>最近项目</h3>
  <p>选一张人物照片用于${cfFeatures[key].name}</p>
  <div class="cf-photo-album-grid">${photos.map(({art},index)=>`
   <button type="button" data-album-photo="${index}" aria-label="照片 ${index+1}" aria-pressed="false">
    <img src="assets/commerce/${art}" alt=""><span aria-hidden="true">✓</span>
   </button>`).join('')}
  </div>
  <p class="cf-photo-album-error" role="status"></p>
 </div>`;
 const siblings=[...comicDevice.children].filter(element=>!element.inert);
 siblings.forEach(element=>element.inert=true);
 comicDevice.append(layer);
 const cancel=layer.querySelector('[data-album-cancel]');
 const add=layer.querySelector('[data-album-add]');
 const choices=[...layer.querySelectorAll('[data-album-photo]')];
 let selected=null;
 let loading=false;
 layer.close=()=>{
  layer.remove();
  siblings.forEach(element=>element.inert=false);
  trigger?.focus({preventScroll:true});
 };
 cancel.onclick=()=>layer.close();
 layer.onkeydown=event=>{
  if(event.key==='Escape'){
   event.preventDefault();
   layer.close();
  }
  if(event.key!=='Tab')return;
  const buttons=[...layer.querySelectorAll('button:enabled')];
  const first=buttons[0],last=buttons.at(-1);
  if(event.shiftKey&&document.activeElement===first){
   event.preventDefault();
   last.focus();
  }else if(!event.shiftKey&&document.activeElement===last){
   event.preventDefault();
   first.focus();
  }
 };
 for(const choice of choices){
  choice.onclick=()=>{
   if(loading)return;
   selected=photos[Number(choice.dataset.albumPhoto)];
   choices.forEach(button=>button.setAttribute('aria-pressed',String(button===choice)));
   add.disabled=false;
   add.textContent='添加 (1)';
  };
 }
 add.onclick=async()=>{
  if(!selected||loading)return;
  loading=true;
  add.disabled=true;
  add.textContent='读取中…';
  cancel.focus();
  const error=layer.querySelector('.cf-photo-album-error');
  error.textContent='';
  try{
   const [photo]=await Promise.all([cfExamplePhoto(selected),cfReady]);
   if(!layer.isConnected)return;
   const draft=cfBlank(key);
   if(template>=0)cfApplyTemplate(draft,template);
   else draft.text=cfFeatures[key].sample;
   draft.asset=photo;
   cfState.drafts[key]=draft;
   layer.close();
   cfOpenPhotoPreparation(key,source);
  }catch{
   error.textContent='照片读取失败，请重试。';
   add.textContent='添加 (1)';
   add.disabled=false;
   loading=false;
  }
 };
 cancel.focus();
}

function cfOpenPhotoPreparation(key,source){
 const draft=cfState.drafts[key];
 if(!(draft?.asset instanceof Blob)){cfReturn(source);return;}
 const title=cfTemplates[draft.template]?.name||cfFeatures[key].name;
 showSub(flowEscape(title),`<figure class="cf-photo-preparation">
  <img alt="已选人物照片">
 </figure>${cfErrorUI()}`);
 sub.querySelector('.cf-photo-preparation img').src=cfURL(draft.asset);
 cfCurrent={key,source};
 cfSource=source;
 comicDevice.classList.add('commerce-create-mode');
 setNav(1);
 cfFooter('<p id="cf-feedback" role="status"></p><button type="button" id="cf-submit">生成</button>');
 document.querySelector('#cf-submit').onclick=()=>cfSubmit(draft);
 cfBack(()=>source?.kind==='my'?openMy(cfFeatures[key].image?'image':'video'):cfReturn(source));
 cfReviewForm();
 cfRefresh();
 cfSaveDraft();
}

function cfOpenForm(key,source=cfSource){
 if(cfFeatures[key].photoFirst){cfOpenPhotoPreparation(key,source);return;}
 const d=cfState.drafts[key]||(cfState.drafts[key]=cfBlank(key)),f=cfFeatures[key];const settings=cfOutputSettings(f.image);showSub(f.name,`<nav class="cf-steps" aria-label="制作流程"><a href="#cf-materials"><b>1</b>上传素材</a><a href="#cf-description"><b>2</b>填写${f.person?'文案':'描述'}</a><a href="#cf-settings"><b>3</b>生成设置</a></nav><div class="cf-examples-block"><h3 class="cf-examples-heading">热门示例</h3><div class="cf-examples" aria-label="热门示例">${cfTemplates.filter(t=>cfFeatureKey(t.type)===key).slice(0,3).map(t=>`<button type="button" data-cf-example="${cfTemplates.indexOf(t)}"><img src="assets/commerce/${t.art}" alt=""><span>${t.name} <i>›</i></span></button>`).join('')}</div></div><form id="cf-form" novalidate>
 <section class="cf-section" id="cf-materials"><h3><b>1</b>${f.reference?'上传参考视频':f.person?'选择口播形象':f.model?'服装与模特':'上传'+f.asset}</h3>${f.reference?cfAssetMarkup('reference','参考视频'):''}${f.person?'<div class="cf-person-tabs"><button type="button" data-cf-person-mode="preset">选择形象</button><button type="button" data-cf-person-mode="upload">上传人物</button></div><div id="cf-presets" class="cf-portraits"></div>':''}${f.reference?'':`<div id="cf-asset-wrap">${cfAssetMarkup('asset',f.asset)}</div>`}${f.model?'<h4>选择模特</h4><div id="cf-models" class="cf-portraits"></div>':''}</section>
 <section class="cf-section" id="cf-description"><h3><b>2</b><label for="cf-text">${f.text}</label>${f.reference?'<small>选填</small>':''}<button type="button" id="cf-ai">✧ AI帮写</button></h3><textarea id="cf-text" maxlength="300" placeholder="${flowEscape(f.hint)}">${flowEscape(d.text)}</textarea><div class="cf-text-actions">
 <span id="cf-count">${d.text.length} / 300</span>
 <button type="button" id="cf-undo" ${d.undo===null?'hidden':''}>撤销清空</button>
 <button type="button" id="cf-copy" aria-label="复制描述" title="复制描述"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>
 <button type="button" id="cf-clear" aria-label="清空描述" title="清空描述"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M10 11v5m4-5v5"/></svg></button>
 </div></section>
 <section class="cf-section" id="cf-settings"><h3><b>3</b>生成设置</h3>${cfRenderSettings(d,settings)}</section>${cfErrorUI()}</form>`);
 cfCurrent={key,source};cfSource=source;comicDevice.classList.add('commerce-create-mode');setNav(1);cfFooter('<p id="cf-feedback" role="status"></p><button type="submit" form="cf-form" id="cf-submit">'+cfSubmitLabel(f)+'</button>');cfBack(()=>cfReturn(source));
 const text=document.querySelector('#cf-text');text.oninput=()=>{d.text=text.value;d.undo=null;document.querySelector('#cf-undo').hidden=true;cfRefresh();cfSaveDraft();};
 document.querySelector('#cf-clear').onclick=()=>{if(d.text){d.undo=d.text;d.text='';text.value='';document.querySelector('#cf-undo').hidden=false;cfRefresh();cfSaveDraft();}};
 document.querySelector('#cf-undo').onclick=()=>{if(d.undo!==null){text.value=d.text=d.undo;d.undo=null;document.querySelector('#cf-undo').hidden=true;cfRefresh();cfSaveDraft();}};
 document.querySelector('#cf-copy').onclick=async()=>{try{await navigator.clipboard.writeText(text.value);cfFeedback('已复制');}catch{cfFeedback('复制未完成，请选中文本后手动复制。');}};
 document.querySelector('#cf-ai').onclick=()=>cfAI(d,f);
 document.querySelectorAll('[data-cf-example]').forEach(b=>b.onclick=()=>cfTemplateDetail(Number(b.dataset.cfExample),source,key));
 document.querySelectorAll('[data-cf-setting]').forEach(button=>button.onclick=()=>{
  const field=button.dataset.cfSetting;
  openOutputSetting(button,settings[field],d.settings[field],value=>{
   d.settings[field]=value;
   cfSaveDraft();
  });
 });
 (f.reference?['reference']:['asset']).forEach(slot=>{const input=document.querySelector('#cf-file-'+slot);input.onchange=()=>cfReadFile(input.files?.[0],slot,d);document.querySelector(`[data-cf-slot="${slot}"] .cf-upload`).onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click();}};document.querySelector(`[data-cf-replace="${slot}"]`).onclick=()=>input.click();document.querySelector(`[data-cf-remove="${slot}"]`).onclick=()=>{d[slot]=null;input.value='';cfRenderAsset(slot,d);cfRefresh();cfSaveDraft();};cfRenderAsset(slot,d);});
 const renderPortraits=(target,field)=>{const el=document.querySelector(target);el.innerHTML=[0,1,2,3].map((i)=>`<button type="button" data-cf-portrait="${field}-${i}" aria-pressed="${d[field]===i}"><img src="assets/commerce/portraits/${i}.jpg" alt="${field==='model'?'模特':'口播形象'}${i+1}"><span>${field==='model'?'模特':'形象'} ${i+1}</span></button>`).join('');el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{d[field]=i;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cfRefresh();cfSaveDraft();});};
 if(f.model)renderPortraits('#cf-models','model');
 if(f.person){renderPortraits('#cf-presets','person');const tabs=[...document.querySelectorAll('[data-cf-person-mode]')];const mode=(m,save=true)=>{d.personMode=m;document.querySelector('#cf-presets').hidden=m!=='preset';document.querySelector('#cf-asset-wrap').hidden=m!=='upload';tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cfPersonMode===m)));cfRefresh();if(save)cfSaveDraft();};tabs.forEach(b=>b.onclick=()=>mode(b.dataset.cfPersonMode));mode(d.personMode||(d.asset?'upload':'preset'),false);}

 document.querySelector('#cf-form').onsubmit=e=>{e.preventDefault();cfSubmit(d);};if(cfStatePreview)cfStatePreviewPanel(key);else cfReviewForm();cfRefresh();cfSaveDraft();}
function cfRenderAsset(slot,d){const el=document.querySelector(`[data-cf-slot="${slot}"]`);if(!el)return;const file=d[slot],preview=el.querySelector('.cf-asset-preview');preview.replaceChildren();el.querySelector('.cf-upload').hidden=!!file;el.querySelector('.cf-asset-actions').hidden=!file;if(file){const media=document.createElement(slot==='reference'?'video':'img');media.src=cfURL(file);media.alt='已上传素材预览';if(slot==='reference'){media.controls=true;media.muted=true;media.playsInline=true;}preview.append(media);const info=document.createElement('small');info.textContent=file.name;preview.append(info);} }
async function cfReadFile(file,slot,d){if(!file)return;const err=document.querySelector('#cf-error-'+slot),input=document.querySelector('#cf-file-'+slot),view=cfView;err.textContent='';const ref=slot==='reference';if(!(ref?['video/mp4','video/quicktime']:['image/jpeg','image/png','image/webp']).includes(file.type)||file.size>(ref?50:5)*1024*1024){err.textContent=ref?'请选择50MB以内的MP4或MOV视频。':'请选择5MB以内的JPG、PNG或WebP图片。';input.value='';return;}cfReading++;input.disabled=true;const actions=document.querySelectorAll(`[data-cf-slot="${slot}"] .cf-asset-actions button`);actions.forEach(b=>b.disabled=true);cfRefresh();try{const url=URL.createObjectURL(file);try{await new Promise((resolve,reject)=>{const media=document.createElement(ref?'video':'img');const timeout=setTimeout(()=>{media.removeAttribute('src');reject(Error('素材读取超时，请重试。'));},15000);const finish=(error)=>{clearTimeout(timeout);media.removeAttribute('src');error?reject(Error(error)):resolve();};if(ref){media.preload='metadata';media.muted=true;media.onloadedmetadata=()=>finish(!Number.isFinite(media.duration)||media.duration<3||media.duration>15?'参考视频时长需为3–15秒。':null);}else media.onload=()=>finish();media.onerror=()=>finish('素材读取失败，请更换文件后重试。');media.src=url;});}finally{URL.revokeObjectURL(url);}if(view!==cfView)return;d[slot]=file;cfRenderAsset(slot,d);cfSaveDraft();}catch(e){if(view===cfView)err.textContent=e.message;}finally{if(view===cfView){cfReading--;input.disabled=false;actions.forEach(b=>b.disabled=false);input.value='';cfRefresh();}}}
function cfValid(d){const f=cfFeatures[d.key];if(f.reference)return !!d.reference;return !!((f.person?(d.personMode==='upload'?d.asset:d.person!==null):d.asset)&&(!f.model||d.model!==null)&&d.text.trim());}
function cfSubmitLabel(feature){
 return feature.photoFirst?'生成':feature.image?'生成图片':'生成带货视频';
}
function cfRefresh(){if(!cfCurrent)return;const d=cfState.drafts[cfCurrent.key],btn=document.querySelector('#cf-submit');if(!btn)return;const task=cfState.tasks.find(t=>t.id===d.taskId&&t.status==='running');btn.disabled=cfBusy||cfReading>0||(!task&&!cfValid(d));btn.textContent=cfBusy?'正在提交…':cfReading?'正在读取素材…':task?'查看已提交任务':cfSubmitLabel(cfFeatures[d.key]);const count=document.querySelector('#cf-count');if(count)count.textContent=d.text.length+' / 300';}
function cfModal(title,body,actions){document.querySelector('#cf-layer')?.remove();const layer=document.createElement('div');layer.id='cf-layer';layer.className='cf-layer';layer.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="cf-modal-title"><h3 id="cf-modal-title">${title}</h3>${body}<div class="cf-modal-actions">${actions}</div></section>`;comicDevice.append(layer);const restore=document.activeElement;layer.close=()=>{layer.remove();if(restore?.isConnected)restore.focus();};layer.onkeydown=e=>{const els=[...layer.querySelectorAll('button,textarea,input,select,a')].filter(el=>!el.disabled&&!el.closest('[hidden]')),first=els[0],last=els.at(-1);if(e.key==='Escape'){e.preventDefault();layer.close();}if(e.key==='Tab'){if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};layer.querySelector('button:not([hidden]),textarea,input,select')?.focus();return layer;}
async function cfDescribePhoto(file){
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();
  image.src=url;
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=32;
  const context=canvas.getContext('2d');
  context.drawImage(image,0,0,32,32);
  const pixels=context.getImageData(0,0,32,32).data;
  let weight=0,brightness=0,warmth=0;
  for(let i=0;i<pixels.length;i+=4){
   const alpha=pixels[i+3]/255;
   weight+=alpha;
   brightness+=alpha*(0.2126*pixels[i]+0.7152*pixels[i+1]+0.0722*pixels[i+2]);
   warmth+=alpha*(pixels[i]-pixels[i+2]);
  }
  if(!weight)throw Error('图片没有可见内容');
  const ratio=image.naturalWidth/image.naturalHeight;
  const framing=ratio>1.1?'横向构图':ratio<0.9?'竖向构图':'接近方形构图';
  const light=brightness/weight>=160?'整体较明亮':brightness/weight<=85?'整体较暗':'整体明暗适中';
  const tone=warmth/weight>18?'，画面偏暖':warmth/weight<-18?'，画面偏冷':'';
  return `参考图为${framing}，${light}${tone}。`;
 }finally{URL.revokeObjectURL(url);}
}

function cfAI(d,f){
 if(!(f.reference?d.reference:d.asset||(f.person&&d.person!==null))){
  cfFeedback(f.reference?'请先上传参考视频，再使用AI帮写。':'先上传素材或选择形象，再使用AI帮写。');
  return;
 }
 if(cfReading){cfFeedback('请等待素材读取完成。');return;}
 const photo=!f.reference&&d.asset;
 const source=d.text.trim();
 cfFeedback('');
 const layer=cfModal('AI 帮写',`<div class="cf-ai-progress" role="status">
  <span class="cf-work-spinner" aria-hidden="true"></span>
  <p>${photo?'正在根据图片生成描述…':'正在生成描述…'}</p>
 </div>
 <div id="cf-ai-output" hidden>
  <p>可先编辑，再使用这版。</p>
  <textarea id="cf-ai-result" maxlength="300" aria-label="帮写描述"></textarea>
  ${photo?'<small>原型根据图片构图、明暗和色调生成描述。</small>':''}
 </div>`,
 '<button type="button" id="cf-ai-cancel">取消</button><button type="button" id="cf-ai-retry" hidden>重试</button><button type="button" id="cf-ai-adopt" hidden>使用这版</button>');
 const progress=layer.querySelector('.cf-ai-progress');
 const status=progress.querySelector('p');
 const spinner=progress.querySelector('.cf-work-spinner');
 const output=layer.querySelector('#cf-ai-output');
 const result=layer.querySelector('textarea');
 const cancel=layer.querySelector('#cf-ai-cancel');
 const retry=layer.querySelector('#cf-ai-retry');
 const apply=layer.querySelector('#cf-ai-adopt');
 const generate=async()=>{
  retry.hidden=true;
  cancel.focus();
  spinner.hidden=false;
  status.textContent=photo?'正在根据图片生成描述…':'正在生成描述…';
  try{
   const [description]=await Promise.all([
    photo?cfDescribePhoto(photo):f.sample,
    new Promise(resolve=>setTimeout(resolve,800))
   ]);
   if(!layer.isConnected)return;
   const direction=f.image
    ? '保留图中主体的外观和比例，突出细节，背景简洁。'
    : '先交代图中主体，再用近景展示细节，保持主体外观一致。';
   result.value=(photo?[source,description,direction].filter(Boolean).join('\n'):source||description).slice(0,300);
   progress.hidden=true;
   output.hidden=false;
   apply.hidden=false;
  }catch{
   if(!layer.isConnected)return;
   spinner.hidden=true;
   status.textContent='图片暂时无法分析，请重试或更换图片。';
   retry.hidden=false;
  }
 };
 cancel.onclick=()=>layer.close();
 retry.onclick=generate;
 result.oninput=()=>{apply.disabled=!result.value.trim();};
 apply.onclick=()=>{
  const value=result.value.trim();
  if(!value)return;
  d.text=value;
  d.undo=null;
  document.querySelector('#cf-text').value=value;
  document.querySelector('#cf-undo').hidden=true;
  layer.close();
  cfRefresh();
  cfSaveDraft();
 };
 generate();
}
let cfSubmitMode='normal',cfPhotoConsent=false;
const cfPhotoConsentKey='comic-photo-ai-consent-v1';
if(!reviewScenario){
 try{cfPhotoConsent=localStorage.getItem(cfPhotoConsentKey)==='accepted';}catch{}
}

async function cfSubmit(d,confirmed=false){
 const feature=cfFeatures[d.key];
 const photoCreation=!!feature.photoFirst;
 const category=feature.image?'image':'video';
 const existing=cfState.tasks.find(task=>task.id===d.taskId&&task.status==='running');
 if(existing){openMy(category);return;}
 if(cfBusy||cfReading||!cfValid(d))return;
 if(!confirmed&&(!photoCreation||!cfPhotoConsent)){
  const layer=cfModal(photoCreation?'使用须知':'AI 创作提示','<p>本功能依托生成式人工智能模型提供技术支持，所生成的画面与视频均为虚拟创作，不代表真实情况或平台立场。使用前请您务必遵守相关法律法规，确保上传素材合法合规且不侵害他人肖像权与著作权，不得利用本服务从事任何违法违规行为。</p>',
   '<button type="button" id="cf-consent-cancel">取消</button><button type="button" id="cf-consent-agree">同意并生成</button>');
  layer.querySelector('#cf-consent-cancel').onclick=()=>layer.close();
  layer.querySelector('#cf-consent-agree').onclick=()=>{
   if(photoCreation){
    cfPhotoConsent=true;
    if(!reviewScenario)try{localStorage.setItem(cfPhotoConsentKey,'accepted');}catch{}
   }
   layer.close();
   cfSubmit(d,true);
  };
  layer.onclick=event=>{if(event.target===layer)layer.close();};
  return;
 }
 cfBusy=true;cfRefresh();document.querySelector('#cf-form')?.setAttribute('inert','');const source=cfCurrent?.source;const oldTask=d.taskId;try{if(cfSubmitMode==='failed'){cfFeedback('提交未成功，尚未创建任务。输入已保留，请重试。');return;}const task={id:flowId(),key:d.key,title:d.template!==null?cfTemplates[d.template]?.name:cfFeatures[d.key].name+' · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),status:'running',demoReadyAt:Date.now()+demoGenerationDelay,input:structuredClone(d.key==='remake'?{...d,asset:null}:d),createdAt:Date.now(),source};d.taskId=task.id;cfState.tasks.unshift(task);if(cfSubmitMode==='storage'||!await cfPersist()){cfState.tasks=cfState.tasks.filter(t=>t.id!==task.id);d.taskId=oldTask;cfFeedback('任务未能保存，尚未提交。输入仍在，请释放存储空间后重试。');return;}openMy(category);}finally{cfBusy=false;document.querySelector('#cf-form')?.removeAttribute('inert');cfRefresh();}}
const cfStatePreview=new URLSearchParams(location.search).get('review')==='states';
const cfPreviewTasks=cfStatePreview?[
 {key:'selling',title:'通勤包细节展示',art:'reference-bag.jpg'},
 {key:'image',title:'香水商品图',art:'perfume.jpg'}
].flatMap(({key,title,art})=>Object.keys(cfStatus).map(status=>({
 id:'preview-'+key+'-'+status,key,status,title:'示例 · '+title,
 createdAt:Date.now(),source:{kind:'my'},previewCover:'assets/commerce/'+art,
 input:{...cfBlank(key),text:cfFeatures[key].sample}
}))):[];

function cfStatePreviewPanel(key){
 let panel=document.querySelector('.workspace > .cf-state-preview');
 if(panel){
  panel.dataset.previewFormat=cfFeatures[key].image?'image':'selling';
  return;
 }
 comicDevice.insertAdjacentHTML('afterend',`<aside class="cf-state-preview" aria-label="原型状态预览">
  <strong>原型状态预览</strong>
  <p>点击查看任务状态或作品列表。示例仅用于评审。</p>
  <div>${Object.entries(cfStatus).map(([status,label])=>`<button type="button" data-cf-preview-state="${status}">${label}</button>`).join('')}</div>
  <div>${[['video','视频列表'],['image','图文列表'],['favorites','收藏列表']].map(([tab,label])=>`<button type="button" data-cf-preview-tab="${tab}">${label}</button>`).join('')}</div>
 </aside>`);
 panel=comicDevice.nextElementSibling;
 panel.dataset.previewFormat=cfFeatures[key].image?'image':'selling';
 panel.querySelectorAll('[data-cf-preview-state]').forEach(button=>{
  button.onclick=()=>cfOpenTask('preview-'+panel.dataset.previewFormat+'-'+button.dataset.cfPreviewState);
 });
 panel.querySelectorAll('[data-cf-preview-tab]').forEach(button=>{
  button.onclick=()=>openMy(button.dataset.cfPreviewTab);
 });
}

function cfOpenCompletedTask(task){
 const image=!!cfFeatures[task.key].image;
 const category=image?'image':'video';
 const template=cfTemplates[task.input.template];
 openCompletedWork({
  title:task.title,preview:template?'assets/commerce/'+template.art:'',isImage:image,
  onBack:()=>openMy(category),
  onAgain:()=>{
   if(cfFeatures[task.key].photoFirst){cfPickPhoto(task.key,{kind:'my'});return;}
   cfState.drafts[task.key]=cfBlank(task.key);
   cfOpenForm(task.key,{kind:'my'});
  },
  onRemove:async()=>{
   const index=cfState.tasks.indexOf(task);
   if(index<0)return true;
   cfState.tasks.splice(index,1);
   if(await cfPersist()){renderTaskNotices();return true;}
   cfState.tasks.splice(index,0,task);
   return false;
  }
 });
 if(!template&&task.input.asset instanceof Blob){
  const preview=document.createElement('img');
  preview.src=cfURL(task.input.asset);
  preview.alt='参考素材';
  const media=sub.querySelector('.completed-work-media');
  media.replaceChildren(preview);
  media.insertAdjacentHTML('beforeend','<small>参考素材</small>');
 }
 cfReviewTask(task.id);
}

function cfOpenFailedTask(task){
 const {input,key}=task;
 const template=cfTemplates[input.template];
 const cover=task.previewCover||(template?'assets/commerce/'+template.art:'');
 const category=cfFeatures[key].image?'image':'video';
 const photoCreation=!!cfFeatures[key].photoFirst;
 const hasPreview=!!cover||input.asset instanceof Blob;
 showSub(flowEscape(task.title||'未命名作品'),`<figure class="cf-failed-preview">
  <div class="cf-failed-media">
   ${hasPreview?'':'<div class="cf-failed-placeholder"><span aria-hidden="true">'+icon('film')+'</span><span>暂无作品预览</span></div>'}
  </div>
  ${photoCreation?'<div class="cf-photo-failure"><span class="cf-failed-icon" aria-hidden="true">!</span><h3>这次生成失败了</h3><p>素材和设置已保留，可调整后再试。</p></div>':''}
  <figcaption>${hasPreview?'作品预览 · 参考素材':'作品预览'}</figcaption>
 </figure>
 ${photoCreation?'':`<section class="cf-failed-message" aria-labelledby="cf-failed-title">
  <span class="cf-failed-icon" aria-hidden="true">!</span>
  <div>
   <h3 id="cf-failed-title">这次没能生成作品</h3>
   <p>素材和设置已保留，可调整后再试。</p>
  </div>
 </section>`}
 <div class="cf-failed-actions">
  <button type="button" id="cf-retry">调整后重新生成</button>
  <button type="button" id="cf-explore">继续探索</button>
 </div>`);
 comicDevice.classList.add('commerce-task-mode');
 setNav(3);
 cfBack(()=>openMy(category));
 const media=sub.querySelector('.cf-failed-media');
 if(hasPreview){
  const image=document.createElement('img');
  image.src=photoCreation&&input.asset instanceof Blob?cfURL(input.asset):cover||cfURL(input.asset);
  image.alt='本次创作的参考素材';
  media.append(image);
 }
 sub.querySelector('#cf-explore').onclick=()=>openCommerce();
 sub.querySelector('#cf-retry').onclick=()=>{
  if(task.previewCover){commerceEntry(cfFeatures[key].name);return;}
  cfState.drafts[key]={...structuredClone(input),id:flowId(),taskId:null,undo:null};
  cfSaveDraft();
  cfOpenForm(key,{kind:'my'});
 };
 if(cfStatePreview)cfStatePreviewPanel(key);
 else cfReviewTask(task.id);
}

function cfOpenTask(id){const t=cfState.tasks.find(t=>t.id===id)||cfPreviewTasks.find(t=>t.id===id);if(!t){openMy();return;}if(t.status==='running'&&cfFeatures[t.key].photoFirst){openMy(cfFeatures[t.key].image?'image':'video');return;}if(t.status==='failed'){cfOpenFailedTask(t);return;}if(t.status==='done'&&!t.previewCover){cfOpenCompletedTask(t);return;}showSub(cfFeatures[t.key].name,`<section class="cf-task-state status-${t.status}"><span class="cf-task-symbol">${icon(t.status==='done'?'film':'spark')}</span><small>${cfStatus[t.status]}</small><h3>${flowEscape(t.title)}</h3><p>${{running:'正在制作，离开后可在“我的”查看进度。',done:'本次交互演示已完成，尚无实际生成文件。'}[t.status]}</p></section><section class="cf-task-summary"><h3>本次创作</h3><div id="cf-task-assets"></div><p>${flowEscape(t.input.text||'未填写补充要求')}</p><dl>${Object.entries(t.input.settings).filter(([k])=>!cfFeatures[t.key].image||k!=='duration').map(([k,v])=>`<div><dt>${cfSettingLabels[k]||flowEscape(k)}</dt><dd>${flowEscape(v)}</dd></div>`).join('')}</dl><small>任务 ${flowEscape(t.id.slice(0,8))}</small></section><p id="cf-task-feedback" class="cf-feedback" role="status"></p>`);comicDevice.classList.add('commerce-task-mode');setNav(3);cfSource=t.source;
 const myCategory=cfFeatures[t.key].image?'image':'video';
 const openTaskList=()=>openMy(myCategory);
 cfBack(openTaskList);
 const assets=document.querySelector('#cf-task-assets');
 if(t.previewCover){
  const image=document.createElement('img');
  image.src=t.previewCover;
  image.alt='示例创作素材';
  assets.append(image);
 }
 for(const slot of ['asset','reference'])if(t.input[slot]){const media=document.createElement(slot==='reference'?'video':'img');media.src=cfURL(t.input[slot]);media.alt=slot==='asset'?'本次上传图片':'本次参考视频';if(slot==='reference'){media.controls=true;media.muted=true;media.playsInline=true;}assets.append(media);}if(t.key==='presenter'&&t.input.personMode!=='upload'&&t.input.person!==null)assets.insertAdjacentHTML('beforeend',`<img src="assets/commerce/portraits/${t.input.person}.jpg" alt="本次口播形象">`);
 cfFooter(t.status==='done'?'<button class="cf-secondary" id="cf-new">再制作一个</button><button disabled>暂无文件可保存</button>':'<button class="cf-secondary" id="cf-my">我的作品</button><button id="cf-explore">继续逛逛</button>');
 document.querySelector('#cf-my')?.addEventListener('click',openTaskList);document.querySelector('#cf-explore')?.addEventListener('click',()=>t.previewCover?commerceEntry(cfFeatures[t.key].name):cfReturn(t.source));document.querySelector('#cf-new')?.addEventListener('click',()=>{if(t.previewCover){commerceEntry(cfFeatures[t.key].name);return;}cfState.drafts[t.key]=cfBlank(t.key);cfSaveDraft();cfOpenForm(t.key,{kind:'my'});});if(cfStatePreview)cfStatePreviewPanel(t.key);
 else cfReviewTask(id);
}

function cfWorkCard(task,cover,images){
 const state=Object.hasOwn(cfStatus,task.status)?task.status:'running';
 const canOpen=state!=='running'||!cfFeatures[task.key]?.photoFirst;
 const date=new Date(task.createdAt).toLocaleDateString('zh-CN');
 return `<article class="cf-work-card" data-work-status="${state}">
  <button type="button" class="cf-work-open" data-cf-task="${flowEscape(task.id)}" ${canOpen?'':'disabled'}>
   <span class="cf-work-cover">
    ${cover?`<img src="${flowEscape(cover)}" alt="" loading="lazy">`:''}
    ${state==='running'
     ? '<span class="cf-work-loading" aria-hidden="true"><span class="cf-work-spinner"></span><span>生成中</span></span>'
     : cover?'<small>创作素材</small>':icon(images?'grid':'film')}
   </span>
   <span class="cf-work-info">
    <strong>${flowEscape(task.title||'未命名作品')}</strong>
    <small>${flowEscape(cfFeatures[task.key]?.name||'创作作品')} · ${date}</small>
    <span class="cf-work-status">${cfStatus[state]}</span>
   </span>
   ${canOpen?'<span class="cf-work-arrow" aria-hidden="true">›</span>':''}
  </button>
 </article>`;
}

const cfBaseMy=openMy;
let myWorkCategory='drama';
openMy=function(category){
 if(['drama','video','image','favorites'].includes(category))myWorkCategory=category;
 cfBaseMy();const host=document.querySelector('#sub'),drama=host.querySelector('.my-task-section');drama.id='my-drama-section';
 const tabs=document.createElement('nav');tabs.className='my-category-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','我的作品分类');
 tabs.innerHTML=[['drama','漫剧／短剧'],['video','视频'],['image','图文'],['favorites','我的收藏']].map(([key,label])=>`<button role="tab" id="my-tab-${key}" data-my-category="${key}" aria-controls="my-${key}-panel"><strong>${label}</strong></button>`).join('');drama.before(tabs);
 const media=document.createElement('section');media.className='my-task-section cf-my-section';host.append(media);
 const favorites=document.createElement('section');favorites.id='my-favorites-panel';favorites.className='my-task-section my-favorites';host.append(favorites);
 const view=cfView;
 const covers=new Map();
 function coverFor(task){
  if(task.previewCover)return task.previewCover;
  const asset=task.input?.asset;
  if(!(asset instanceof Blob)||!asset.type.startsWith('image/'))return '';
  if(!covers.has(task.id))covers.set(task.id,cfURL(asset));
  return covers.get(task.id);
 }
 function render(){
  const key=myWorkCategory;tabs.querySelectorAll('button').forEach(b=>{const active=b.dataset.myCategory===key;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
  drama.id='my-drama-panel';drama.hidden=key!=='drama';drama.setAttribute('role','tabpanel');drama.setAttribute('aria-labelledby','my-tab-drama');
  media.hidden=!['video','image'].includes(key);favorites.hidden=key!=='favorites';
  if(key==='favorites'){
   const items=[...new Set([...savedTemplates,...(cfStatePreview?[0,1]:[])])].filter(i=>Number.isInteger(i)&&templates[i]);favorites.setAttribute('role','tabpanel');favorites.setAttribute('aria-labelledby','my-tab-favorites');
   favorites.innerHTML=items.length?`<div class="cf-favorite-list">${items.map(i=>{
    const template=templates[i];
    return `<article class="my-favorite-card">
     <button type="button" class="my-favorite-preview" data-my-favorite="${i}" aria-label="预览${flowEscape(template.name)}">
      <img src="assets/${template.art}" alt="" loading="lazy">
      <span><strong>${flowEscape(template.name)}</strong>
       <span class="cf-favorite-tags">${template.tags.map(tag=>`<small>${flowEscape(tag)}</small>`).join('')}</span>
       <p>${flowEscape(template.plot)}</p>
      </span>
     </button>
     <button type="button" class="use" data-template="${i}">一键复刻 <span aria-hidden="true">→</span></button>
    </article>`;
   }).join('')}</div>`:'<div class="my-empty"><p>收藏喜欢的模板，随时回来创作</p><button class="use" id="my-find-favorites">去找灵感</button></div>';
   favorites.querySelectorAll('[data-my-favorite]').forEach(b=>b.onclick=()=>{openTemplateDetail(Number(b.dataset.myFavorite));const back=document.querySelector('.subhead [data-back]');back.onclick=e=>{e.stopPropagation();openMy('favorites');};});favorites.querySelectorAll('[data-template]').forEach(button=>button.addEventListener('click',event=>{
    event.stopPropagation();
    creation('template',Number(button.dataset.template));
    const back=document.querySelector('#sub [data-back]');
    if(back)back.onclick=event=>{event.stopPropagation();openMy('favorites');};
   }));
   favorites.querySelector('#my-find-favorites')?.addEventListener('click',()=>{goHome();browseComicTemplates();});return;
  }
  if(key==='drama')return;
  media.id='my-'+key+'-panel';media.setAttribute('role','tabpanel');media.setAttribute('aria-labelledby','my-tab-'+key);media.innerHTML='<p class="cf-loading" role="status">正在读取作品…</p>';
  cfReady.then(()=>{if(view!==cfView||myWorkCategory!==key||!media.isConnected)return;const images=key==='image',tasks=[...cfState.tasks,...cfPreviewTasks].filter(t=>!!cfFeatures[t.key]?.image===images).sort((a,b)=>b.createdAt-a.createdAt);
   media.innerHTML=cfErrorUI()+(tasks.length
    ?`<div class="cf-work-list cf-work-grid">${tasks.map(task=>cfWorkCard(task,coverFor(task),images)).join('')}</div>`
    :`<div class="my-empty"><p>${images?'还没有图文作品，开始制作第一张商品图吧':'还没有视频作品，开始制作第一条视频吧'}</p><button class="use" id="my-format-start">${images?'创作图文':'创作视频'}</button></div>`);
   media.querySelectorAll('[data-cf-task]').forEach(b=>b.onclick=()=>cfOpenTask(b.dataset.cfTask));media.querySelector('#my-format-start')?.addEventListener('click',()=>commerceEntry(images?'商品图':'视频带货',{source:{kind:'my'}}));
  });
 }
 tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{myWorkCategory=b.dataset.myCategory;render();});tabs.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const buttons=[...tabs.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus();};render();
};
const cfReview=document.createElement('section');cfReview.id='commerce-flow-review';cfReview.className='flow-review';cfReview.hidden=true;document.querySelector('.workspace').append(cfReview);
function cfReviewForm(){cfReview.hidden=false;cfReview.innerHTML='<strong>带货流程评审</strong><p>提交反馈（仅本次评审）</p><label>提交结果 <select id="cf-review-submit"><option value="normal">正常提交</option><option value="failed">明确提交失败</option><option value="storage">本机存储失败</option></select></label><small>素材、参数为原型演示约定。未接AI生成、会员、积分或支付；不沿用旧产品价格与额度。草稿与任务仅保存在此浏览器，清除数据后会丢失。</small>';cfReview.querySelector('select').value=cfSubmitMode;cfReview.querySelector('select').onchange=e=>cfSubmitMode=e.target.value;}
function cfReviewTask(id){cfReview.hidden=false;cfReview.innerHTML='<strong>带货任务演示</strong><p>切换当前任务状态</p><div>'+Object.entries(cfStatus).map(([key,v])=>`<button data-cf-state="${key}">${v}</button>`).join('')+'</div><small>仅变更本机演示状态，不生成真实视频或图片。结果未接实际媒体，播放、下载与其错误恢复留待接入后验证。</small><p id="cf-review-error" role="status"></p>';cfReview.querySelectorAll('[data-cf-state]').forEach(b=>b.onclick=async()=>{b.disabled=true;const task=cfState.tasks.find(t=>t.id===id),old={status:task.status,demoReadyAt:task.demoReadyAt,completedAt:task.completedAt};task.status=b.dataset.cfState;task.demoReadyAt=null;task.completedAt=task.status==='done'?Date.now():null;if(await cfPersist()){renderTaskNotices();cfOpenTask(id);}else{Object.assign(task,old);document.querySelector('#cf-review-error').textContent='状态保存失败，请重试。';b.disabled=false;}});}
