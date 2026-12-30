const popularStageMarkup='<section class="popular-stage" aria-label="热门漫剧模板"><div class="popular-deck" tabindex="0" aria-label="左右切换热门模板"></div><div class="popular-pagination"></div><div class="popular-action"><div><small>预估收益</small><strong class="popular-income">¥14,168</strong></div><button class="popular-create">我也要做爆款 <span>→</span></button></div></section>';
function initPopularStage(stage, kind='comic'){
const backdrop=stage.closest('.inspiration-hero');
const createButton=stage.querySelector('.popular-create');
const isCommerce=kind==='commerce';
const entries=isCommerce?[{title:'热门带货',subtitle:'一张商品图，拍出带货好内容',feature:'视频带货',template:0,art:'commerce/bag.jpg',tags:[]},{title:'探店视频',subtitle:'门店亮点，拍成种草视频',feature:'探店视频',template:4,art:'commerce/coffee.jpg',tags:[]},{title:'剧情带货',subtitle:'把商品卖点，写进精彩故事',feature:'剧情带货',template:1,art:'commerce/perfume.jpg',tags:[]}]:templates;
stage.classList.toggle('popular-commerce',isCommerce);stage.setAttribute('aria-label',isCommerce?'热门带货模板':'热门漫剧模板');
if(isCommerce){stage.setAttribute('aria-label','带货创作功能');stage.querySelector('.popular-action>div').hidden=false;stage.querySelector('.popular-action>div>small').textContent=entries[0].title;stage.querySelector('.popular-income').textContent=entries[0].subtitle;stage.querySelector('.popular-create').innerHTML='立即创作 <span>→</span>';}

const popularDeck=stage.querySelector('.popular-deck');
const popularSlots=[entries.length-1,...entries.map((_,i)=>i),0];
let popularSlot=1;
const popularHooks=isCommerce?['用细节与光影，拍出商品质感','把卖点写进故事，让好物被看见','展示上脚效果，给用户心动理由']:['从一颗子弹开始，小人物逆袭废土','大力士老爸带娃，温情日常藏着大反差'];
popularDeck.innerHTML=popularSlots.map((i,n)=>`<button class="popular-card" data-popular-slot="${n}" aria-label="查看${entries[i].title}" aria-current="${n===popularSlot}"><img src="assets/${entries[i].art}" alt="${entries[i].title}参考封面">${isCommerce?`<span class="popular-product-source"><img src="assets/${entries[i].art}" alt=""><span>商品原图</span></span>`:`<span class="popular-card-copy"><strong>${entries[i].title}</strong><span class="popular-card-tags">${entries[i].tags.join(' / ')}</span><span class="popular-card-hook">${popularHooks[i]??entries[i].subtitle}</span></span>`}</button>`).join('');
const popularPagination=stage.querySelector('.popular-pagination');
popularPagination.innerHTML=entries.map((t,i)=>`<button data-popular-index="${i}" aria-label="切换到${t.title}" aria-current="${i===0}"></button>`).join('');
function popularUpdate(){if(!popularDeck.isConnected||!popularDeck.clientWidth)return;const center=popularDeck.getBoundingClientRect().left+popularDeck.clientWidth/2;let distance=Infinity;[...popularDeck.children].forEach((card,n)=>{const r=card.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);if(d<distance){distance=d;popularSlot=n;}});[...popularDeck.children].forEach((card,n)=>card.setAttribute('aria-current',String(n===popularSlot)));popularPagination.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===popularSlots[popularSlot])));if(isCommerce){const current=entries[popularSlots[popularSlot]];stage.querySelector('.popular-action>div>small').textContent=current.title;stage.querySelector('.popular-income').textContent=current.subtitle;}createButton.setAttribute('aria-label',(isCommerce?'创作':'复刻')+entries[popularSlots[popularSlot]].title);backdrop.style.setProperty('--popular-backdrop','url("assets/'+entries[popularSlots[popularSlot]].art+'")');}
function popularGo(slot,instant=false){const step=popularDeck.children[0].offsetWidth;popularDeck.scrollTo({left:step*slot,behavior:instant||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
popularDeck.addEventListener('scroll',popularUpdate,{passive:true});popularDeck.addEventListener('click',e=>{const card=e.target.closest('[data-popular-slot]');if(!card)return;const slot=Number(card.dataset.popularSlot);if(slot!==popularSlot)popularGo(slot);else{if(isCommerce){const item=commerceItems[entries[popularSlots[slot]].template];commerceEntry(item.name,{preview:true});}else openTemplateDetail(popularSlots[slot]);}});popularPagination.addEventListener('click',e=>{const button=e.target.closest('[data-popular-index]');if(button)popularGo(Number(button.dataset.popularIndex)+1);});popularDeck.addEventListener('keydown',e=>{if(e.target!==popularDeck||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();popularGo(Math.max(0,Math.min(popularSlots.length-1,popularSlot+(e.key==='ArrowRight'?1:-1))));});createButton.onclick=()=>{if(isCommerce)commerceEntry(entries[popularSlots[popularSlot]].feature);else creation('template',popularSlots[popularSlot]);};requestAnimationFrame(()=>{if(!popularDeck.isConnected||!popularDeck.clientWidth)return;popularGo(1,true);popularUpdate();});
const observer=new ResizeObserver(()=>{
 if(popularDeck.clientWidth){
  popularGo(popularSlot,true);
  popularUpdate();
 }
});
observer.observe(popularDeck);
return observer;
}

const comicHomeHero=document.querySelector('.comic-home-hero');
comicHomeHero.insertAdjacentHTML('beforeend',popularStageMarkup);
initPopularStage(comicHomeHero.querySelector('.popular-stage'));
