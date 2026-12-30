const remakeBoards = [
 {key:'comic', title:'热门漫剧榜', items:[0,1]},
 {key:'short', title:'热门短剧榜', items:[1,0]},
 {key:'commerce', title:'热门带货榜', items:[0,2,4]}
];

function remakeRankingMaterial(board, index){
 if(board==='commerce'){
  const item=commerceItems[index];
  return {title:item.name, category:item.category, art:'commerce/'+item.art};
 }
 const item=templates[index];
 return {title:item.title, category:item.tags[0], art:item.art};
}

function openRemakeRanking(scroll=0, returnEntry='', trackOffsets=[]){
 const featured=remakeRankingMaterial('comic',0);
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
  ${remakeBoards.map(board=>`<section class="remake-board" aria-labelledby="remake-board-${board.key}">
   <h3 id="remake-board-${board.key}">${board.title}</h3>
   <ol tabindex="0" aria-labelledby="remake-board-${board.key}">${board.items.map((index, rank)=>{
    const item=remakeRankingMaterial(board.key,index);
    return `<li>
     <button type="button" class="remake-board-card" data-rank-board="${board.key}" data-rank-item="${index}" aria-label="复刻${item.title}">
      <span class="remake-board-cover">
       <img src="assets/${item.art}" alt="" loading="lazy">
       <span class="remake-board-rank" aria-hidden="true">${rank+1}</span>
      </span>
      <strong>${item.title}</strong>
      <small>${item.category}</small>
      <span class="remake-board-action">做同款 <span aria-hidden="true">→</span></span>
     </button>
    </li>`;
   }).join('')}</ol>
  </section>`).join('')}
 </div>`);
 setNav(0);
 screen.scrollTop=scroll;
 const tracks=[...sub.querySelectorAll('.remake-board ol')];
 tracks.forEach((track,index)=>track.scrollLeft=trackOffsets[index]??0);
 const buttons=[...sub.querySelectorAll('[data-rank-board]')];
 for(const [position,button] of buttons.entries()){
  button.dataset.rankEntry=String(position);
  if(String(position)===returnEntry)button.focus({preventScroll:true});
  button.onclick=()=>{
   const {rankBoard,rankItem,rankEntry}=button.dataset;
   const index=Number(rankItem);
   const returnScroll=screen.scrollTop;
   const returnOffsets=tracks.map(track=>track.scrollLeft);
   if(rankBoard==='commerce'){
    commerceEntry(commerceItems[index].name,{source:{kind:'remake-ranking',scroll:returnScroll,entry:rankEntry,trackOffsets:returnOffsets}});
    return;
   }
   const mode=rankBoard==='short'?'short':'remake';
   if(!openDramaFromTemplate(index,mode))return;
   sub.querySelector('.subhead [data-back]').onclick=event=>{
    event.stopPropagation();
    openRemakeRanking(returnScroll,rankEntry,returnOffsets);
   };
  };
 }
 const back=sub.querySelector('.subhead [data-back]');
 back.onclick=event=>{
  event.stopPropagation();
  goHome();
  document.querySelector('#hub-remake').focus({preventScroll:true});
 };
 if(!returnEntry)back.focus({preventScroll:true});
}
