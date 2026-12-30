const remakeBoards = [
 {key:'comic', title:'热门漫剧榜', items:[0,1,2]},
 {key:'short', title:'热门短剧榜', items:[1,0,2]},
 {key:'overseas', title:'漫剧出海榜', items:[2,0,1]}
];

function remakeRankingMaterial(index){
 const item=templates[index];
 return {title:item.title, category:item.tags.join(' · '), description:item.plot, art:item.art};
}

function syncRemakeRankingNavigation(){
 const navigation=sub.querySelector('.remake-ranking-navigation');
 if(!navigation||sub.classList.contains('hidden'))return;
 const pinned=navigation.getBoundingClientRect().top<=screen.getBoundingClientRect().top+0.5;
 const create=navigation.querySelector('.remake-ranking-create');
 if(!pinned&&document.activeElement===create){
  navigation.querySelector('[aria-selected="true"]').focus({preventScroll:true});
 }
 navigation.classList.toggle('is-pinned',pinned);
 create.hidden=!pinned;
}

screen.addEventListener('scroll',syncRemakeRankingNavigation,{passive:true});
window.addEventListener('resize',syncRemakeRankingNavigation);

function openRemakeRanking(scroll=0, returnEntry='', selectedBoard='comic'){
 const featured=remakeRankingMaterial(0);
 showSub('爆款素材榜', `<div class="remake-ranking">
  <section class="remake-ranking-banner" aria-label="主推素材">
   <img src="assets/${featured.art}" alt="">
   <div>
    <p>热门主推</p>
    <h3>${featured.title}</h3>
    <span>${featured.category} · 漫剧</span>
    <button type="button" data-rank-board="comic" data-rank-item="0">一键复刻 <span aria-hidden="true">→</span></button>
   </div>
  </section>
  <div class="remake-ranking-navigation">
   <div class="remake-ranking-tabs" role="tablist" aria-label="素材榜分类">
   ${remakeBoards.map(board=>`<button type="button" id="remake-tab-${board.key}" role="tab" data-ranking-tab="${board.key}" aria-controls="remake-ranking-list">${board.title}</button>`).join('')}
   </div>
   <button type="button" class="remake-ranking-create" hidden>立即创作</button>
  </div>
  <section id="remake-ranking-list" role="tabpanel"></section>
 </div>`);
 setNav(0);
 const tablist=sub.querySelector('.remake-ranking-tabs');
 const tabs=[...tablist.querySelectorAll('button')];
 const panel=sub.querySelector('#remake-ranking-list');
 function selectBoard(key){
  const board=remakeBoards.find(item=>item.key===key)??remakeBoards[0];
  key=selectedBoard=board.key;
  tabs.forEach(tab=>{
   const selected=tab.dataset.rankingTab===key;
   tab.setAttribute('aria-selected',String(selected));
   tab.tabIndex=selected?0:-1;
  });
  panel.setAttribute('aria-labelledby','remake-tab-'+key);
  panel.innerHTML=`<ol class="remake-board">${board.items.map((index,rank)=>{
   const item=remakeRankingMaterial(index);
   return `<li class="remake-board-card">
    <button type="button" class="shelf-poster" data-rank-preview data-rank-board="${key}" data-rank-item="${index}" aria-label="预览${item.title}">
     <img src="assets/${item.art}" alt="" loading="lazy">
     <span class="remake-board-rank" aria-hidden="true">${rank+1}</span>
     <span class="shelf-preview-icon">${icon('play')}</span>
    </button>
    <div class="remake-board-copy">
     <h3>${item.title}</h3>
     <p class="remake-board-category">${item.category}</p>
     <p class="remake-board-description">${item.description}</p>
     <div class="shelf-action-row">
      <div class="shelf-income" title="原型演示金额"><span>预估收益</span><b>¥14,168</b></div>
      <button type="button" class="shelf-create" data-rank-board="${key}" data-rank-item="${index}" aria-label="立即复刻${item.title}">立即复刻</button>
     </div>
    </div>
   </li>`;
  }).join('')}</ol>`;
 }
 tabs.forEach(tab=>tab.onclick=()=>selectBoard(tab.dataset.rankingTab));
 tablist.onkeydown=event=>{
  const index=tabs.indexOf(document.activeElement);
  if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[next].click();
  tabs[next].focus();
 };
 selectBoard(selectedBoard);
 const navigation=sub.querySelector('.remake-ranking-navigation');
 screen.scrollTop=scroll==='pinned'
  ? Math.ceil(navigation.getBoundingClientRect().top-screen.getBoundingClientRect().top)
  : scroll;
 syncRemakeRankingNavigation();
 const entryKey=button=>button.closest('.remake-ranking-banner')?'banner':[
  button.dataset.rankBoard,button.dataset.rankItem,button.hasAttribute('data-rank-preview')?'preview':'create'
 ].join('-');
 const ranking=panel.closest('.remake-ranking');
 const create=ranking.querySelector('.remake-ranking-create');
 create.onclick=()=>{
  const returnScroll=screen.scrollTop;
  dramaContext=null;
  openComic(selectedBoard==='short'?'short':'comic');
  sub.querySelector('.subhead [data-back]').onclick=event=>{
   event.stopPropagation();
   openRemakeRanking(returnScroll,'quick-create',selectedBoard);
  };
 };
 if(returnEntry==='quick-create')create.focus({preventScroll:true});
 [...ranking.querySelectorAll('[data-rank-board]')].find(button=>entryKey(button)===returnEntry)?.focus({preventScroll:true});
 ranking.onclick=event=>{
  const button=event.target.closest('[data-rank-board]');
  if(!button)return;
  const {rankBoard,rankItem}=button.dataset;
  const index=Number(rankItem);
  const source={kind:'remake-ranking',scroll:screen.scrollTop,entry:entryKey(button),board:selectedBoard};
  const preview=button.hasAttribute('data-rank-preview');
  const returnToRanking=()=>openRemakeRanking(source.scroll,source.entry,source.board);
  const mode=rankBoard==='short'?'short':'remake';
  const start=()=>{
   if(!openDramaFromTemplate(index,mode))return;
   sub.querySelector('.subhead [data-back]').onclick=event=>{
    event.stopPropagation();
    returnToRanking();
   };
  };
  if(preview)openTemplateDetail(index,{onBack:returnToRanking,onCreate:start});
  else start();
 };
 const back=sub.querySelector('.subhead [data-back]');
 back.onclick=event=>{
  event.stopPropagation();
  goHome();
  document.querySelector('#hub-remake').focus({preventScroll:true});
 };
 if(!returnEntry)back.focus({preventScroll:true});
}
