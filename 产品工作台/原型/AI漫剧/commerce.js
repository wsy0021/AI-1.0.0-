const commerceItems=[{name:'一只包，拍出高级感',category:'箱包配饰',art:'bag.jpg',type:'视频带货'},{name:'香气有故事，好物会出圈',category:'美妆护肤',art:'perfume.jpg',type:'剧情带货'},{name:'新品上脚，质感先行',category:'服饰鞋靴',art:'shoes.jpg',type:'视频带货'},{name:'日常护肤，拍出心动理由',category:'美妆护肤',art:'skincare.jpg',type:'视频带货'},{name:'把一杯咖啡，拍成好生意',category:'食品饮品',art:'coffee.jpg',type:'剧情带货'},{name:'好妆容，也要好镜头',category:'美妆护肤',art:'cosmetics.jpg',type:'视频带货'}];
const commerceCompareItems=[
 {name:'通勤包容量展示',category:'箱包配饰',art:'reference-capacity.jpg',type:'视频带货',description:'从打开通勤包开始，依次放入笔记本、水杯和随身物品，用特写展示分区与容量。'},
 {name:'通勤包上身展示',category:'箱包配饰',art:'reference-outfit.jpg',type:'视频带货',description:'模特背着通勤包走过街道，用正面、侧面和近景镜头展示上身比例、背带和皮革细节。'}
];

let commerceFilter='全部';
let commerceCarouselObserver=null;
function leaveCommerce(){
 commerceCarouselObserver?.disconnect();
 commerceCarouselObserver=null;
 comicDevice.classList.remove('commerce-mode');
}
const commerceShowSub=showSub,commerceGoHome=goHome;
showSub=function(title,body){leaveCommerce();commerceShowSub(title,body);};
goHome=function(){leaveCommerce();commerceGoHome();};
function commerceEntry(name){showSub(name,`<div class="placeholder"><h3>${name}</h3><p>这里将承接${name}的制作流程，具体输入与生成设置接下来讨论。</p><button class="use" id="commerce-return">返回带货首页</button></div>`);setNav(1);document.querySelector('#commerce-return').onclick=openCommerce;document.querySelector('.subhead [data-back]').onclick=e=>{e.stopPropagation();openCommerce();};}
function commerceTemplateMarkup(item,index,rank=null){
 return `<article class="commerce-template">
  <button type="button" class="commerce-template-cover" data-commerce-item="${index}" aria-label="查看${item.name}">
   <img src="assets/commerce/${item.art}" alt="" loading="lazy">
   ${rank===null?`<span>${item.type}</span>`:`<span class="commerce-ranking-caption"><strong>${item.name}</strong><small>${item.type}</small></span>`}
   ${rank===null?'':`<b class="commerce-ranking-place" aria-hidden="true">${rank}</b>`}
  </button>
  <div class="commerce-template-info">
   ${rank===null?`<h3>${item.name}</h3>`:''}
   <button type="button" data-commerce-item="${index}" aria-label="一键复刻：${item.name}">一键复刻 →</button>
  </div>
 </article>`;
}
function commerceRankingMarkup(){
 const rankedItems=[0,2,4];
 return `<section class="commerce-ranking" aria-labelledby="commerce-ranking-title">
  <header class="commerce-ranking-heading">
   <h2 id="commerce-ranking-title"><span class="commerce-ranking-icon" aria-hidden="true">↓</span>热门榜单</h2>
   <div class="commerce-ranking-social">
    <span class="commerce-ranking-avatars" aria-hidden="true">${[0,1,2].map(i=>`<img src="assets/commerce/portraits/${i}.jpg" alt="" loading="lazy">`).join('')}</span>
    <span class="commerce-ranking-count" title="示例创作人数"><strong>3,228</strong> 人创作同款</span>
   </div>
  </header>
  <ol class="commerce-ranking-list" tabindex="0" aria-labelledby="commerce-ranking-title">${rankedItems.map((index,rank)=>`
   <li>${commerceTemplateMarkup(commerceItems[index],index,rank+1)}</li>`).join('')}</ol>
 </section>`;
}
function openCommerce(){showSub('AI带货',`<div class="commerce-page"><div data-task-notice="commerce" aria-live="polite" hidden></div><div class="inspiration-hero commerce-home-hero"><header class="commerce-heading"><span class="brandmark">${icon('bag')}</span><h1>AI带货</h1></header>${popularStageMarkup}</div><section class="commerce-tools" aria-label="带货创作功能">${[['视频带货','film'],['剧情带货','script'],['爆款复刻','spark'],['数字人口播','agent'],['商拍视频','bag'],['商品图','grid'],['海报修图','script'],['全部工具','grid']].map(([name,ic],i)=>`<button data-commerce-feature="${name}"><span class="commerce-tool-icon tone-${i%4}">${icon(ic)}</span><span>${name}</span></button>`).join('')}</section><div class="commerce-discovery"><section class="commerce-hot" aria-labelledby="commerce-hot-title">
 <header class="commerce-section-heading">
  <h2 id="commerce-hot-title"><span class="commerce-hot-icon" aria-hidden="true">${icon('spark')}</span>热门功能</h2>
  <button type="button" id="commerce-see-all">全部功能 <span aria-hidden="true">›</span></button>
 </header>
<div class="commerce-hot-track">${[['出海全案帮写','把商品卖点写成海外脚本','bag.jpg','视频带货'],['海外商拍','用海外模特和场景展示商品','shoes.jpg','商拍视频'],['多语种口播','用外语讲清商品卖点','portraits/0.jpg','数字人口播'],['海外剧情种草','把商品拍进生活短片','perfume.jpg','剧情带货']].map(([title,subtitle,art,feature])=>`<button class="commerce-function-card" data-commerce-feature="${feature}"><span class="commerce-function-copy"><strong>${title}</strong><small>${subtitle}</small><span>立即创作 ${icon('spark')}</span></span><span class="commerce-function-media"><img src="assets/commerce/${art}" alt="${title}素材参考"></span></button>`).join('')}</div>
</section>${commerceRankingMarkup()}</div><div class="commerce-categories" role="tablist" aria-label="商品分类">${['全部','美妆护肤','服饰鞋靴','箱包配饰','食品饮品'].map(c=>`<button role="tab" data-commerce-category="${c}" aria-selected="${commerceFilter===c}">${c}</button>`).join('')}</div><section id="commerce-results" class="commerce-results" aria-label="分类带货模板"></section></div>`);setNav(1);comicDevice.classList.add('commerce-mode');document.querySelector('#screen').scrollTop=0;
function render(){const results=document.querySelector('#commerce-results');results.classList.add('comparison-layout');if(commerceFilter==='全部'||commerceFilter==='箱包配饰'){results.innerHTML=commerceCompareItems.map(({name,art},i)=>`<article class="commerce-compare"><div class="commerce-compare-copy"><h3>${name}</h3><div class="compare-source"><img src="assets/commerce/reference-bag.jpg" alt=""><span>商品原图</span></div><button type="button" data-commerce-item="${cfTemplates.indexOf(commerceCompareItems[i])}">一键复刻 <span aria-hidden="true">→</span></button></div><button type="button" class="compare-result" data-commerce-item="${cfTemplates.indexOf(commerceCompareItems[i])}" aria-label="查看${name}"><img src="assets/commerce/${art}" alt=""><span>成片参考</span></button></article>`).join('');return;}results.classList.remove('comparison-layout');results.innerHTML=commerceItems.map((t,i)=>({t,i})).filter(({t})=>commerceFilter==='全部'||t.category===commerceFilter).map(({t,i})=>commerceTemplateMarkup(t,i)).join('');}
render();document.querySelectorAll('[data-commerce-category]').forEach(button=>button.onclick=()=>{commerceFilter=button.dataset.commerceCategory;document.querySelectorAll('[data-commerce-category]').forEach(b=>b.setAttribute('aria-selected',String(b===button)));render();});document.querySelectorAll('[data-commerce-feature]').forEach(b=>b.onclick=()=>commerceEntry(b.dataset.commerceFeature));document.querySelector('.commerce-page').addEventListener('click',e=>{const button=e.target.closest('[data-commerce-item]');if(button){const item=cfTemplates[Number(button.dataset.commerceItem)];if(item)commerceEntry(item.name,{preview:true});}});document.querySelector('#commerce-see-all').onclick=()=>commerceEntry('全部工具');const stage=document.querySelector('.commerce-home-hero .popular-stage');
const rankingTrack=document.querySelector('.commerce-ranking-list');
rankingTrack.onkeydown=event=>{
 if(event.target!==rankingTrack||!['ArrowLeft','ArrowRight'].includes(event.key))return;
 event.preventDefault();
 const direction=event.key==='ArrowRight'?1:-1;
 const gap=parseFloat(getComputedStyle(rankingTrack).columnGap);
 rankingTrack.scrollBy({left:direction*(rankingTrack.firstElementChild.offsetWidth+gap)});
};
commerceCarouselObserver=initPopularStage(stage,'commerce');
renderTaskNotices();
}
