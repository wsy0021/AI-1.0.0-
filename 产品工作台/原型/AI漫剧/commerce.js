const commerceItems=[{name:'一只包，拍出高级感',category:'箱包配饰',art:'bag.jpg',type:'视频带货'},{name:'香气有故事，好物会出圈',category:'美妆护肤',art:'perfume.jpg',type:'剧情带货'},{name:'新品上脚，质感先行',category:'服饰鞋靴',art:'shoes.jpg',type:'视频带货'},{name:'日常护肤，拍出心动理由',category:'美妆护肤',art:'skincare.jpg',type:'视频带货'},{name:'把一杯咖啡，拍成好生意',category:'食品饮品',art:'coffee.jpg',type:'剧情带货'},{name:'好妆容，也要好镜头',category:'美妆护肤',art:'cosmetics.jpg',type:'视频带货'}];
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
function openCommerce(){showSub('AI带货',`<div class="commerce-page"><div class="inspiration-hero commerce-home-hero"><header class="commerce-heading"><span class="brandmark">${icon('bag')}</span><h1>AI带货</h1></header>${popularStageMarkup}</div><section class="commerce-tools" aria-label="带货创作功能">${[['视频带货','film'],['剧情带货','script'],['爆款复刻','spark'],['数字人口播','agent'],['商拍视频','bag'],['商品图','grid'],['海报修图','script'],['全部工具','grid']].map(([name,ic],i)=>`<button data-commerce-feature="${name}"><span class="commerce-tool-icon tone-${i%4}">${icon(ic)}</span><span>${name}</span></button>`).join('')}</section><section class="commerce-hot" aria-labelledby="commerce-hot-title">
 <header class="commerce-section-heading">
  <h2 id="commerce-hot-title"><span class="commerce-hot-icon" aria-hidden="true">${icon('spark')}</span>热门功能</h2>
  <button type="button" id="commerce-see-all">全部功能 <span aria-hidden="true">›</span></button>
 </header>
 <div class="commerce-hot-track" role="group" aria-label="左右浏览热门功能">
  ${[['视频带货','bag.jpg','视频带货'],['探店视频','coffee.jpg','探店视频'],['剧情带货','perfume.jpg','剧情带货'],['海报制作','cosmetics.jpg','海报修图']].map(([title,art,feature])=>`
   <button type="button" class="commerce-function-card" data-commerce-feature="${feature}" aria-label="立即创作：${title}">
    <img src="assets/commerce/${art}" alt="" loading="lazy">
    <span class="commerce-function-copy"><strong>${title}</strong><span>立即创作 <span aria-hidden="true">→</span></span></span>
   </button>`).join('')}
 </div>
</section><div class="commerce-categories" role="tablist" aria-label="商品分类">${['全部','美妆护肤','服饰鞋靴','箱包配饰','食品饮品'].map(c=>`<button role="tab" data-commerce-category="${c}" aria-selected="${commerceFilter===c}">${c}</button>`).join('')}</div><section id="commerce-results" class="commerce-results" aria-label="分类带货模板"></section></div>`);setNav(1);comicDevice.classList.add('commerce-mode');document.querySelector('#screen').scrollTop=0;
function render(){const results=document.querySelector('#commerce-results');results.classList.add('comparison-layout');if(commerceFilter==='全部'||commerceFilter==='箱包配饰'){results.innerHTML=[['通勤包容量展示','reference-capacity.jpg'],['通勤包上身展示','reference-outfit.jpg']].map(([name,art])=>`<article class="commerce-compare"><div class="commerce-compare-copy"><h3>${name}</h3><div class="compare-source"><img src="assets/commerce/reference-bag.jpg" alt="商品原图"><span>商品原图</span></div><button data-commerce-feature="视频带货">一键复刻 <span>→</span></button></div><div class="compare-result"><img src="assets/commerce/${art}" alt="成片参考"><span>成片参考</span></div></article>`).join('');results.querySelectorAll('[data-commerce-feature]').forEach(b=>b.onclick=()=>commerceEntry('视频带货'));return;}results.classList.remove('comparison-layout');results.innerHTML=commerceItems.map((t,i)=>({t,i})).filter(({t})=>commerceFilter==='全部'||t.category===commerceFilter).map(({t,i})=>`<article class="commerce-template"><button class="commerce-template-cover" data-commerce-item="${i}" aria-label="查看${t.name}"><img src="assets/commerce/${t.art}" alt="${t.name}"><span>${t.type}</span></button><div class="commerce-template-info"><h3>${t.name}</h3><button data-commerce-item="${i}">一键复刻 →</button></div></article>`).join('');}
render();document.querySelectorAll('[data-commerce-category]').forEach(button=>button.onclick=()=>{commerceFilter=button.dataset.commerceCategory;document.querySelectorAll('[data-commerce-category]').forEach(b=>b.setAttribute('aria-selected',String(b===button)));render();});document.querySelectorAll('[data-commerce-feature]').forEach(b=>b.onclick=()=>commerceEntry(b.dataset.commerceFeature));document.querySelector('.commerce-page').addEventListener('click',e=>{const button=e.target.closest('[data-commerce-item]');if(button){const item=commerceItems[Number(button.dataset.commerceItem)];commerceEntry(item.name,{preview:!!button.closest(".commerce-template-cover")});}});document.querySelector('#commerce-see-all').onclick=()=>commerceEntry('全部工具');const stage=document.querySelector('.commerce-home-hero .popular-stage');
commerceCarouselObserver=initPopularStage(stage,'commerce');
}
