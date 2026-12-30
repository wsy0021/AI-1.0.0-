function comicIncomeCard(index){
 const template=templates[index];
 return `<article class="inspiration-card income-template income-template-compare">
  <div class="income-template-main">
   <button type="button" class="income-poster" data-detail="${index}" aria-label="查看${template.name}">
    <img src="assets/${template.art}" alt="${template.short}封面" loading="lazy"><span>${icon('play')}</span>
   </button>
   <div class="income-template-copy">
    <h2>${template.name}</h2>
    <div class="income-template-tags">${template.tags.map(tag=>`<span>${tag}</span>`).join('')}</div>
    <p class="income-template-summary">${template.plot}</p>
    <button type="button" data-template="${index}">我也要做爆款 →</button>
   </div>
  </div>
  <div class="income-template-footer">
   <div class="income-template-value"><span>预估收益</span><strong><small>¥</small>14,168</strong><button type="button" class="income-info-trigger" data-income-info aria-haspopup="dialog" aria-label="查看预估收益和热度说明"><span aria-hidden="true">i</span></button></div>
   <span class="income-template-hot">🔥 ${index===0?'12.8万':'9.6万'} 热度</span>
  </div>
 </article>`;
}

function openIncomeInfo(trigger){
 document.querySelector('#income-info-layer')?.remove();
 const layer=document.createElement('div');layer.id='income-info-layer';layer.className='income-info-layer';layer.innerHTML='<section class="income-info-dialog" role="dialog" aria-modal="true" aria-labelledby="income-info-title"><header><h2 id="income-info-title">收益与热度说明</h2><button type="button" class="income-info-close" aria-label="关闭说明">×</button></header><p>模板里的收益和热度，是帮助你判断创作方向的参考数据，并非实际收入或播放结果。作品表现会受内容质量、发布渠道和用户反馈等因素影响，请以作品上线后的实际数据为准。</p><button type="button" class="income-info-confirm">我知道了</button></section>';
 comicDevice.append(layer);const closeButton=layer.querySelector('.income-info-close'),confirmButton=layer.querySelector('.income-info-confirm');
 const close=()=>{layer.remove();if(trigger?.isConnected)trigger.focus();};closeButton.onclick=close;confirmButton.onclick=close;
 layer.addEventListener('click',e=>{if(e.target===layer)close();});layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const buttons=[closeButton,confirmButton];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[1].focus();}else if(!e.shiftKey&&document.activeElement===buttons[1]){e.preventDefault();buttons[0].focus();}}});confirmButton.focus();
}
document.querySelector('#rail').innerHTML=templates.map((_,index)=>comicIncomeCard(index)).join('');
comicDevice.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-income-info]');
 if(trigger)openIncomeInfo(trigger);
});

