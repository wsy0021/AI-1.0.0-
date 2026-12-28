let inspirationKind='comic';
const inspirationCategories={comic:['爆款风向','漫剧创收','短剧推广'],commerce:['全部','美妆护肤','服饰鞋靴','箱包配饰','食品饮品']};
const inspirationFilters={comic:'爆款风向',commerce:'全部'};
const inspirationShowSub=showSub,inspirationGoHome=goHome;
showSub=function(title,body){popularObserver?.disconnect();popularObserver=null;comicDevice.classList.remove('inspiration-mode');inspirationShowSub(title,body);};
goHome=function(){popularObserver?.disconnect();popularObserver=null;comicDevice.classList.remove('inspiration-mode');inspirationGoHome();};
function comicIncomeCard(index, onHome=false){
 const template=templates[index];
 const previewAttr=onHome?'data-detail':'data-inspiration-preview';
 const createAttr=onHome?'data-template':'data-inspiration-create';
 return `<article class="inspiration-card income-template income-template-compare">
  <div class="income-template-main">
   <button type="button" class="income-poster" ${previewAttr}="${index}" aria-label="查看${template.name}">
    <img src="assets/${template.art}" alt="${template.short}封面" loading="lazy"><span>${icon('play')}</span>
   </button>
   <div class="income-template-copy">
    <h2>${template.name}</h2>
    <div class="income-template-tags">${template.tags.map(tag=>`<span>${tag}</span>`).join('')}</div>
    <p class="income-template-summary">${template.plot}</p>
    <button type="button" ${createAttr}="${index}">我也要做爆款 →</button>
   </div>
  </div>
  <div class="income-template-footer">
   <div class="income-template-value"><span>预估收益</span><button type="button" class="income-info-trigger" data-income-info aria-haspopup="dialog" aria-label="查看预估收益和热度说明">i</button><strong><small>¥</small>14,168</strong></div>
   <span class="income-template-hot">🔥 ${index===0?'12.8万':'9.6万'} 热度</span>
  </div>
 </article>`;
}

function openInspiration(kind=inspirationKind){inspirationKind=kind;if(!inspirationCategories[kind].includes(inspirationFilters[kind]))inspirationFilters[kind]=inspirationCategories[kind][0];showSub('灵感',`<div class="inspiration-page"><header class="inspiration-header"><div class="inspiration-types" role="tablist" aria-label="灵感类型">${[['comic','漫剧'],['commerce','带货']].map(([key,label])=>`<button role="tab" data-inspiration-kind="${key}" aria-selected="${kind===key}" tabindex="${kind===key?0:-1}">${label}</button>`).join('')}</div></header>${kind==='commerce'?popularStageMarkup:''}<nav class="inspiration-categories" role="tablist" aria-label="素材分类">${inspirationCategories[kind].map(c=>`<button role="tab" data-inspiration-category="${c}" aria-selected="${inspirationFilters[kind]===c}">${c}</button>`).join('')}</nav><section class="inspiration-waterfall" aria-label="灵感素材"><div class="inspiration-column"></div><div class="inspiration-column"></div></section></div>`);setNav(3);comicDevice.classList.add('inspiration-mode');screen.scrollTop=0;if(kind==='commerce'){const hero=document.createElement('div');hero.className='inspiration-hero';const header=document.querySelector('.inspiration-header');header.before(hero);hero.append(header,header.parentElement.querySelector('.popular-stage'));popularObserver=initPopularStage(hero.querySelector('.popular-stage'),kind);}
function render(){document.querySelector('.inspiration-waterfall').classList.toggle('income-layout',kind==='comic');let items=kind==='comic'?templates.map((t,i)=>({name:t.short,tag:t.tags[0],art:'assets/'+t.art,index:i})):commerceItems.map((t,i)=>({name:t.name,tag:t.category,art:'assets/commerce/'+t.art,index:i}));if(kind==='commerce')items=items.filter(t=>inspirationFilters[kind]==='全部'||t.tag===inspirationFilters[kind]);if(kind==='comic')items=[...items,...items,...items];const columns=document.querySelectorAll('.inspiration-column');columns.forEach(el=>el.replaceChildren());items.forEach((t,n)=>{if(kind==='comic'){columns[0].insertAdjacentHTML('beforeend',comicIncomeCard(t.index));return;}const card=document.createElement('article');card.className='inspiration-card';card.innerHTML=`<button class="inspiration-art" data-inspiration-preview="${t.index}" aria-label="查看${t.name}"><img src="${t.art}" alt="${t.name}" loading="lazy"><span class="inspiration-play">${icon('play')}</span></button><div class="inspiration-card-info"><h2>${t.name}</h2><span class="inspiration-tag">${t.tag}</span>${kind==='commerce'?`<p class="inspiration-commerce-summary">${commerceItems[t.index].type} · 突出商品卖点与使用场景</p><div class="inspiration-commerce-meta"><span>🔥 ${['8.6万','6.9万','5.4万','4.8万','3.9万','3.2万'][t.index]||'3.2万'} 热度</span></div>`:``}<button class="inspiration-create" data-inspiration-create="${t.index}">${kind==='comic'?'立即复刻':'一键复刻'} <span>→</span></button></div>`;columns[n%2].append(card);});}
render();document.querySelectorAll('[data-inspiration-kind]').forEach(b=>b.onclick=()=>openInspiration(b.dataset.inspirationKind));document.querySelectorAll('[data-inspiration-category]').forEach(b=>b.onclick=()=>{inspirationFilters[kind]=b.dataset.inspirationCategory;document.querySelectorAll('[data-inspiration-category]').forEach(el=>el.setAttribute('aria-selected',String(el===b)));render();});document.querySelector('.inspiration-types').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=kind==='comic'?'commerce':'comic';openInspiration(next);document.querySelector('[data-inspiration-kind="'+next+'"]').focus();});document.querySelector('.inspiration-waterfall').addEventListener('click',e=>{const preview=e.target.closest('[data-inspiration-preview]'),create=e.target.closest('[data-inspiration-create]');if(!preview&&!create)return;const index=Number((preview||create).dataset[preview?'inspirationPreview':'inspirationCreate']);if(kind==='comic'){if(preview)openTemplateDetail(index);else creation('template',index);}else commerceEntry(commerceItems[index].name,{preview:!!preview});const back=kind==='commerce'?null:document.querySelector('#sub .subhead [data-back]');if(back)back.onclick=e=>{e.stopPropagation();openInspiration(kind);};const commerceBack=document.querySelector('#commerce-return');if(commerceBack)commerceBack.onclick=()=>openInspiration(kind);});}

function openIncomeInfo(trigger){
 document.querySelector('#income-info-layer')?.remove();
 const layer=document.createElement('div');layer.id='income-info-layer';layer.className='income-info-layer';layer.innerHTML='<section class="income-info-dialog" role="dialog" aria-modal="true" aria-labelledby="income-info-title"><header><h2 id="income-info-title">收益与热度说明</h2><button type="button" class="income-info-close" aria-label="关闭说明">×</button></header><p>模板里的收益和热度，是帮助你判断创作方向的参考数据，并非实际收入或播放结果。作品表现会受内容质量、发布渠道和用户反馈等因素影响，请以作品上线后的实际数据为准。</p><button type="button" class="income-info-confirm">我知道了</button></section>';
 comicDevice.append(layer);const closeButton=layer.querySelector('.income-info-close'),confirmButton=layer.querySelector('.income-info-confirm');
 const close=()=>{layer.remove();if(trigger?.isConnected)trigger.focus();};closeButton.onclick=close;confirmButton.onclick=close;
 layer.addEventListener('click',e=>{if(e.target===layer)close();});layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const buttons=[closeButton,confirmButton];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[1].focus();}else if(!e.shiftKey&&document.activeElement===buttons[1]){e.preventDefault();buttons[0].focus();}}});confirmButton.focus();
}
document.querySelector('#rail').innerHTML=templates.map((_,index)=>comicIncomeCard(index,true)).join('');
comicDevice.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-income-info]');
 if(trigger)openIncomeInfo(trigger);
});

if(new URLSearchParams(location.search).get('page')==='inspiration')openInspiration();
