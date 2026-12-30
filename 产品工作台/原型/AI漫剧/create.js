// 漫剧专用配置页：输入与生成流程均为本地原型演示。
let comicDraft={name:'',description:'',style:'3D漫剧',genre:'通用',tone:'通用',ratio:'9:16',model:'Seedance 2.0',duration:'15秒',episodes:'1集'};
const comicDevice=document.querySelector('.device');
const oldShowSub=showSub,oldGoHome=goHome;
function leaveComic(){comicDevice.classList.remove('comic-mode','template-mode');document.querySelector('#template-footer')?.remove();document.querySelector('#comic-footer')?.remove();}
showSub=function(title,body){leaveComic();oldShowSub(title,body);};
goHome=function(){leaveComic();oldGoHome();};
const oldCreation=creation;
creation=function(kind,i=null){if(kind==='short'){openComic('short');return;}if(kind==='default'&&i===null){openComic('comic');return;}oldCreation(kind,i);};
const comicOutputSettings={
 episodes:{label:'制作集数',options:['1集','2集','3集','4集','5集','10集','20集','30集','40集']},
 model:{label:'生成模型',options:['Seedance 2.0']},
 region:{label:'地区',options:['中国','美国','澳大利亚','新西兰','加拿大','墨西哥','巴西','日本','韩国','泰国','印度尼西亚']},
 language:{label:'语言',options:['中文','美式英语','澳式英语','法语','印尼语','马来语','泰语','越南语','西班牙语','阿拉伯语','土耳其语','日语','韩语','巴西葡萄牙语','拉美西班牙语']},
 ratio:{label:'画面比例',options:['9:16','16:9'],display:{'9:16':'竖屏 9:16','16:9':'横屏 16:9'}}
};

function comicOutputMarkup(){
 return Object.entries(comicOutputSettings).map(([field,{label,options}])=>{
  const episodeCount=parseInt(comicDraft.episodes,10);
  const valid=field==='episodes'
   ? Number.isInteger(episodeCount)&&episodeCount>=1&&episodeCount<=40
   : options.includes(comicDraft[field]);
  if(!valid)comicDraft[field]=options[0];
  const summary=`<span>${label}</span><strong>${comicDraft[field]}</strong><span aria-hidden="true">›</span>`;
  if(field==='episodes'){
   const isCustom=!options.includes(comicDraft[field]);
   return `<details class="comic-episode-setting" open>
    <summary class="comic-output-setting">${summary}</summary>
    <fieldset class="comic-episode-controls" aria-label="${label}">
     <div class="comic-locale-options comic-episode-options">
      ${options.map(value=>`<button type="button" data-episode-count="${value}" aria-pressed="${value===comicDraft.episodes}">${value}</button>`).join('')}
      <button type="button" data-custom-episodes aria-pressed="${isCustom}" aria-expanded="false" aria-controls="comic-custom-episodes">自定义</button>
     </div>
     <div id="comic-custom-episodes" hidden>
      <label for="comic-custom-count">输入集数（1–40 集）</label>
      <div><input id="comic-custom-count" type="number" min="1" max="40" step="1" inputmode="numeric" disabled><button type="button" data-confirm-episodes>确定</button></div>
     </div>
    </fieldset>
   </details><p id="drama-range" class="drama-range" aria-live="polite"></p>`;
  }
  return outputSettingRow('data-comic-setting',field,label,comicDraft[field]);
 }).join('');
}

function outputSettingRow(attribute,field,label,value){
 return `<button type="button" class="comic-output-setting" ${attribute}="${field}" aria-haspopup="dialog"><span>${label}</span><strong>${value}</strong><span aria-hidden="true">›</span></button>`;
}

function openComicSetting(trigger){
 const field=trigger.dataset.comicSetting;
 const draft=comicDraft;
 openOutputSetting(trigger,comicOutputSettings[field],draft[field],value=>{
  draft[field]=value;
  trigger.dispatchEvent(new Event('change',{bubbles:true}));
 });
}

function openOutputSetting(trigger,{label,options,display,hint},current,onSelect){
 const layer=cfModal('选择'+label,`
  <button type="button" class="comic-locale-close" aria-label="关闭">×</button>
  ${hint?`<p class="output-setting-hint">${hint}</p>`:''}
  <div class="comic-locale-options" role="group" aria-label="${label}">
   ${options.map(value=>`<button type="button" data-setting-value="${value}" aria-pressed="${value===current}">${display?.[value]||value}</button>`).join('')}
  </div>`,'');
 layer.classList.add('comic-locale-layer');
 const close=()=>{
  layer.remove();
  trigger.focus({preventScroll:true});
 };
 layer.close=close;
 layer.querySelector('.comic-locale-close').onclick=close;
 layer.onclick=event=>{if(event.target===layer)close();};
 function select(value){
  trigger.querySelector('strong').textContent=value;
  onSelect(value);
  close();
 }
 layer.querySelectorAll('[data-setting-value]').forEach(option=>{
  option.onclick=()=>select(option.dataset.settingValue);
 });
 layer.onkeydown=event=>{
  if(event.key==='Escape'){event.preventDefault();close();}
  if(event.key!=='Tab')return;
  const focusable=[...layer.querySelectorAll('button,input')].filter(el=>!el.closest('[hidden]'));
  const first=focusable[0],last=focusable.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 };
 layer.querySelector('[aria-pressed="true"]')?.focus();
}

function bindComicEpisodes(){
 const setting=document.querySelector('.comic-episode-setting');
 const presetButtons=setting.querySelectorAll('[data-episode-count]');
 const customButton=setting.querySelector('[data-custom-episodes]');
 const customPanel=setting.querySelector('#comic-custom-episodes');
 const input=customPanel.querySelector('input');
 const confirmButton=customPanel.querySelector('[data-confirm-episodes]');

 function select(value){
  comicDraft.episodes=value;
  setting.querySelector('summary strong').textContent=value;
  presetButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.episodeCount===value)));
  customButton.setAttribute('aria-pressed',String(!comicOutputSettings.episodes.options.includes(value)));
  customButton.setAttribute('aria-expanded','false');
  customPanel.hidden=true;
  input.disabled=true;
  setting.dispatchEvent(new Event('change',{bubbles:true}));
 }
 presetButtons.forEach(button=>button.onclick=()=>select(button.dataset.episodeCount));
 customButton.onclick=()=>{
  customPanel.hidden=false;
  customButton.setAttribute('aria-expanded','true');
  input.disabled=false;
  input.value=customButton.getAttribute('aria-pressed')==='true'?parseInt(comicDraft.episodes,10):'';
  input.focus();
 };
 confirmButton.onclick=()=>{
  if(!Number.isInteger(input.valueAsNumber)||!input.reportValidity())return;
  select(input.valueAsNumber+'集');
  customButton.focus();
 };
 input.onkeydown=event=>{
  if(event.key!=='Enter')return;
  event.preventDefault();
  confirmButton.click();
 };
}

function comicChoices(field,values){return `<div class="choice-group">${values.map(value=>`<button type="button" class="choice" data-field="${field}" data-value="${value}" aria-pressed="${comicDraft[field]===value}">${value}</button>`).join('')}</div>`;}
let comicEntryMode='comic';
const comicEntryDrafts={comic:comicDraft,short:{...comicDraft},remake:{...comicDraft}};
let remakeTemplate=null;
function openComic(mode=comicEntryMode){comicEntryMode=mode;comicDraft=comicEntryDrafts[mode];comicDraft.model='Seedance 2.0';setNav(0);showSub(mode==='short'?'AI短剧':mode==='remake'?'AI漫剧':'AI漫剧',`<section class="comic-top-showcase" aria-label="作品示例"><div class="comic-type-tabs" role="tablist"><button type="button" role="tab" data-comic-type="short" aria-selected="${mode==='short'}">AI短剧</button><button type="button" role="tab" data-comic-type="comic" aria-selected="${mode!=='short'}">AI漫剧</button></div><div class="comic-case-heading"><strong>热门案例</strong><span>点击案例，查看创意描述示例</span></div><div class="comic-case-track">${templates.slice(0,4).map((t,i)=>`<button type="button" class="comic-case" data-comic-case="${i}"><img src="assets/${t.art}" alt="${t.short}"><span class="comic-case-play">${icon('play')}</span><strong>${t.short}</strong></button>`).join('')}</div></section><form id="comic-form"><section class="config-card"><h4 class="config-title">创作内容</h4><label class="comic-label" for="comic-name">漫剧名称</label><input class="comic-name" id="comic-name" maxlength="30" placeholder="给你的故事起个名字"><label class="comic-label" for="comic-description">故事想法</label><div class="comic-input-shell"><textarea class="comic-description" id="comic-description" maxlength="1000" placeholder="主角是谁？发生了什么？描述你想看到的故事与画面…"></textarea><div class="input-tools"><span><span id="comic-count">0</span> / 1000</span><div><button type="button" id="comic-inspire">✧ 试试灵感</button><button type="button" id="comic-clear">清空</button></div></div></div></section><section class="config-card"><h4 class="config-title">画面风格<span>左右滑动选择</span></h4><div class="style-list">${[['3D漫剧','poster-2.jpg'],['温情写实','poster-3.jpg'],['日漫风','poster-3.jpg'],['国风','poster-2.jpg']].map(([name,art])=>`<button type="button" class="style-option" data-style="${name}" aria-pressed="${comicDraft.style===name}"><span class="style-image"><img src="assets/${art}" alt=""></span><span class="style-name">${name}</span></button>`).join('')}</div></section><section class="config-card"><h4 class="config-title">故事设定</h4>${comicChoices('genre',['通用','都市','悬疑','亲情','古装','科幻'])}</section><section class="config-card output-settings"><h4 class="config-title">成片设置</h4>${comicOutputMarkup()}</section></form>`);
comicDevice.classList.add('comic-mode');comicDevice.insertAdjacentHTML('beforeend',`<div class="comic-footer" id="comic-footer"><button class="comic-submit" type="submit" form="comic-form" id="comic-submit">${icon('film')}生成漫剧</button></div>`);
if(mode==='short'){document.querySelector('label[for="comic-name"]').textContent='短剧名称';document.querySelector('#comic-name').placeholder='给你的短剧起个名字';document.querySelector('#comic-submit').lastChild.textContent='生成短剧';}
const showcase=document.querySelector('.comic-top-showcase');
const showExamples=()=>showcase.querySelector('.comic-case-track').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
const showcaseCases={comic:templates.slice(0,4),short:templates.slice(0,4).map((t,i)=>({...t,short:['逆袭归来','山野奶爸','她的第二人生','小城合伙人'][i]||t.short}))};
function renderShowcaseCases(type){const list=showcaseCases[type]||showcaseCases.comic;showcase.querySelector('.comic-case-track').innerHTML=list.slice(0,4).map((t,i)=>`<button type="button" class="comic-case" data-comic-case="${i}"><img src="assets/${t.art}" alt="${t.short}"><span class="comic-case-play">${icon('play')}</span><strong>${t.short}</strong></button>`).join('');showcase.querySelectorAll('[data-comic-case]').forEach(card=>card.onclick=()=>{const template=templates[Number(card.dataset.comicCase)];if(mode==='remake'){remakeTemplate=Number(card.dataset.comicCase);name.value=template.name.slice(0,30);description.value=template.plot;comicDraft.name=name.value;comicDraft.description=description.value;update();}else{if(description.value.trim()&&!confirm('套用案例描述会替换当前故事想法，是否继续？'))return;description.value=template.plot;comicDraft.description=template.plot;update();}});}
showcase.querySelectorAll('[data-comic-type]').forEach(tab=>tab.onclick=()=>{showcase.querySelectorAll('[data-comic-type]').forEach(el=>el.setAttribute('aria-selected',String(el===tab)));renderShowcaseCases(tab.dataset.comicType);});
const name=document.querySelector('#comic-name'),description=document.querySelector('#comic-description');name.value=comicDraft.name;description.value=comicDraft.description;const update=()=>{comicDraft.name=name.value;comicDraft.description=description.value;document.querySelector('#comic-count').textContent=description.value.length;const submit=document.querySelector('#comic-submit');if(submit)submit.disabled=!description.value.trim()||(mode==='remake'&&remakeTemplate===null);};update();renderShowcaseCases(mode==='short'?'short':'comic');name.addEventListener('input',update);description.addEventListener('input',update);
document.querySelector('#comic-inspire').onclick=()=>{if(description.value.trim()){description.focus();return;}description.value='一个看似普通的山村父亲，为了女儿参加村里的大力士比赛，却意外暴露了隐藏多年的身份。用温暖又幽默的方式讲述父女间的守护。';update();description.focus();};document.querySelector('#comic-clear').onclick=()=>{description.value='';update();description.focus();};
document.querySelector('#comic-form').addEventListener('click',e=>{const style=e.target.closest('[data-style]'),choice=e.target.closest('[data-field]');if(style){comicDraft.style=style.dataset.style;document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b===style)));}if(choice){const field=choice.dataset.field;comicDraft[field]=choice.dataset.value;document.querySelectorAll('[data-field="'+field+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));}});
bindComicEpisodes();
document.querySelectorAll('[data-comic-setting]').forEach(button=>{button.onclick=()=>openComicSetting(button);});
document.querySelector('#comic-form').addEventListener('submit',e=>{e.preventDefault();if(!comicDraft.description.trim()||(mode==='remake'&&remakeTemplate===null))return;showComicGeneration();});}
function showComicGeneration(){showSub(comicEntryMode==='short'?'生成短剧':'生成漫剧',`<div class="demo-generation"><span class="brandmark">${icon('film')}</span><h3>${comicEntryMode==='short'?'短剧':'漫剧'}生成状态</h3><p>这里将展示视频生成进度与结果。<br>当前未接入生成服务，未创建真实任务或扣费。</p><div class="demo-summary"><h4 class="config-title" id="generation-name"></h4><dl>${[['画面风格',comicDraft.style],['故事题材',comicDraft.genre],['生成模型',comicDraft.model],['画面比例',comicDraft.ratio],['制作集数',comicDraft.episodes]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div><button class="use" id="edit-comic">返回修改</button></div>`);comicDevice.classList.add('comic-mode');document.querySelector('#generation-name').textContent=comicDraft.name.trim()||'未命名漫剧';document.querySelector('#edit-comic').onclick=()=>openComic();document.querySelector('.subhead [data-back]').onclick=e=>{e.stopPropagation();openComic();};}

if(new URLSearchParams(location.search).get('page')==='create')openComic();
