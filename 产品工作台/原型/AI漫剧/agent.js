let agentTab='script';
const agentShowSub=showSub,agentGoHome=goHome;
let writingGenerationCancel=null;function leaveAgent(){writingGenerationCancel?.();writingGenerationCancel=null;comicDevice.classList.remove('agent-mode','writing-mode');document.querySelector('#agent-action')?.remove();}
showSub=function(title,body){leaveAgent();agentShowSub(title,body);};
goHome=function(){leaveAgent();agentGoHome();};
const writingDrafts={script:{prompt:'',messages:[],text:'',title:''},novel:{prompt:'',messages:[],text:'',title:''}};
let writingSaved=[];if(!reviewScenario)try{const data=JSON.parse(localStorage.getItem('comic-writing-drafts')||'[]');if(Array.isArray(data))writingSaved=data;}catch{}
const writingLabels={script:'剧本生成',novel:'小说创作'};
const writingGenres=['悬疑','古装','现代','穿越','重生','都市','宫斗','喜剧','科幻','校园','青春'];
const writingTones=['通用','严肃','搞笑','讽刺','稳重','简洁'];
const writingSeeds={悬疑:'一名失忆的调查员，每次醒来都会收到自己寄来的线索，却发现所有证据都指向自己。',古装:'被逐出师门的小学徒，凭借一门被轻视的手艺，卷入朝堂与江湖的秘密。',现代:'两位生活毫无交集的陌生人，因为一份送错的快递，开始交换彼此的人生难题。',穿越:'一名普通维修工穿越到陌生时代，想靠手艺谋生，却被误认为能改变局势的奇人。',重生:'重回关键选择前，主角决定不再追逐上一次的人生，却意外改变了身边人的命运。',都市:'被公司辞退的小职员，接手一家快倒闭的街边小店，和一群不被看好的人重新出发。',宫斗:'一名只想安稳出宫的小宫女，被迫接下一桩差事，在各方试探中学会保护自己与同伴。',喜剧:'两个不靠谱的搭档接下一份看似简单的工作，每次补救都闹出更大的误会。',科幻:'城市里的居民每天都能删除一段记忆，主角却发现有人正在靠这些记忆控制城市。',校园:'两位互不服气的同学，被安排共同挽救即将解散的社团，在比赛前学会相互信任。',青春:'多年未见的朋友回到小城，决定完成少年时没能兑现的约定，也重新面对当年的误解。'};
const writingToneHints={通用:'突出人物目标、阻碍与转折。',严肃:'着重人物抉择与事件代价，保持克制真实。',搞笑:'加入身份反差和层层升级的误会，让笑点推动剧情。',讽刺:'利用角色言行与结果的反差，呈现荒诞与讽刺。',稳重:'叙事清晰、因果扎实，让人物变化循序展开。',简洁:'减少铺垫，用关键动作和对话推进冲突。'};
function openWritingRecords(){const records=writingSaved.slice().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));showSub('创作记录',`<section class="writing-records-page">${records.length?records.map(record=>`<article class="writing-record-card"><span class="writing-record-icon">${icon(record.kind==='script'?'script':'book')}</span><div class="writing-record-main"><strong>${flowEscape(record.title|| (record.kind==='script'?'未命名剧本':'未命名小说'))}</strong><small>${writingLabels[record.kind]} · ${new Date(record.updatedAt||Date.now()).toLocaleDateString('zh-CN')}</small><p>${flowEscape((record.text||'').replace(/\s+/g,' ').slice(0,72))}</p></div><button type="button" data-writing-edit="${flowEscape(record.id)}">继续编辑</button></article>`).join(''):'<div class="writing-record-empty"><p>还没有保存的创作</p><button type="button" id="writing-record-start">开始创作</button></div>'}</section>`);setNav(2);document.querySelector('#sub .subhead [data-back]').onclick=e=>{e.stopPropagation();openAgent(agentTab);};document.querySelectorAll('[data-writing-edit]').forEach(button=>button.onclick=()=>{const record=writingSaved.find(item=>item.id===button.dataset.writingEdit);if(!record)return;writingDrafts[record.kind]={...writingDrafts[record.kind],...record,messages:[]};openAgent(record.kind);});document.querySelector('#writing-record-start')?.addEventListener('click',()=>openAgent(agentTab));}
const novelTemplates=[
 {title:'凌晨三点的来信',category:'悬疑',genre:'悬疑',cover:'night-letter.jpg',seed:'夜班邮差每天凌晨收到一封写给未来自己的信。今晚的信封里，只有一把钥匙和一行陌生的地址。'},
 {title:'山海修补铺',category:'幻想',genre:'古装',cover:'mountain-shop.jpg',seed:'山脚下有一间修补铺，什么都能修。一天，一位旅人带来一张不断缩小的地图，请学徒在天亮前找回消失的村庄。'},
 {title:'周五不打烊',category:'都市',genre:'都市',cover:'friday-cafe.jpg',seed:'失业的插画师接手一家只在周五营业的咖啡店。老顾客的订单从来不写饮品，只写一件想重新开始的事。'},
 {title:'借我一天晴天',category:'幻想',genre:'科幻',cover:'sunny-day.jpg',seed:'在天气可以交易的城市里，一位园丁用整年的晴天换来一场雨，却发现这场雨只落在一封旧信上。'},
 {title:'没有影子的小镇',category:'悬疑',genre:'悬疑',cover:'shadowless-town.jpg',seed:'搬进小镇的第一天，新来的老师发现所有居民都没有影子，唯独一张旧毕业照里，她看见了自己的影子。'},
 {title:'第十三站',category:'悬疑',genre:'悬疑',cover:'station-thirteen.jpg',seed:'末班地铁开进了地图上不存在的车站。站台广播请主角认领一件失物，而那件失物是一段她从未经历过的回忆。'},
 {title:'给月亮送快递',category:'幻想',genre:'科幻',cover:'moon-delivery.jpg',seed:'第一位月球快递员收到一个无法投递的包裹，收件地址只有一句话：寄给第一个在月球上想家的人。'},
 {title:'老街交换日记',category:'都市',genre:'都市',cover:'street-diaries.jpg',seed:'老街即将改造，两位互不相识的住户把写了一半的日记放进同一个闲置书箱，开始替对方完成心愿。'}
];

function addNovelRank(documentCard,onApply){
 documentCard.insertAdjacentHTML('beforebegin',`<section class="novel-rank" aria-labelledby="novel-rank-title">
  <h3 id="novel-rank-title">小说模板榜单</h3>
  <div class="novel-rank-filters" role="group" aria-label="榜单题材">
   ${['推荐','悬疑','幻想','都市'].map(label=>`<button type="button" data-novel-category="${label}" aria-pressed="${label==='推荐'}">${label}</button>`).join('')}
  </div>
  <ol class="novel-rank-list" aria-label="小说模板"></ol>
 </section>`);
 const rank=documentCard.previousElementSibling;
 const list=rank.querySelector('.novel-rank-list');
 const filters=rank.querySelectorAll('[data-novel-category]');
 function render(category){
  const entries=category==='推荐'?novelTemplates:novelTemplates.filter(template=>template.category===category);
  list.innerHTML=entries.map((template,index)=>`<li>
   <button type="button" data-novel-template="${novelTemplates.indexOf(template)}" aria-label="套用${template.title}">
    <img class="novel-rank-cover" src="assets/novels/${template.cover}" alt="" width="320" height="426" loading="lazy">
    <span class="novel-rank-position">${index+1}</span>
    <span class="novel-rank-copy"><strong>${template.title}</strong><small>${template.genre} · 套用</small></span>
   </button>
  </li>`).join('');
  list.scrollLeft=0;
 }
 filters.forEach(button=>button.onclick=()=>{
  filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));
  render(button.dataset.novelCategory);
 });
 list.onclick=event=>{
  const button=event.target.closest('[data-novel-template]');
  if(button)onApply(novelTemplates[Number(button.dataset.novelTemplate)]);
 };
 render('推荐');
 return rank;
}

const scriptTemplates=[
 {title:'被退回的证词',genre:'悬疑',cover:'poster-2.jpg',seed:'一名夜班档案员收到一份三年前被退回的证词，署名竟然是自己。开场从同事催他销毁档案写起，结尾让证词里的人出现在门口。'},
 {title:'山村里的大力士',genre:'喜剧',cover:'poster-3.jpg',seed:'一位力气惊人的山村爸爸想在女儿面前假装自己很普通，却被临时拉去参加村里的比赛。用父女对话推进误会，最后让女儿主动为爸爸解围。'},
 {title:'小店的最后一单',genre:'都市',cover:'poster-3.jpg',seed:'一家即将关门的街边小店收到最后一份订单，顾客点的却是一道早已下架的菜。让店主和老顾客在备菜过程中说开多年的误会。'},
 {title:'城门关上之前',genre:'古装',cover:'poster-2.jpg',seed:'一名年轻的抄书吏发现出城文书上写着自己的死期。他必须在关城门前找到落款的人，却发现对方就是唯一肯帮他的守门人。'}
];

function addScriptTemplates(editor,onApply){
 editor.insertAdjacentHTML('beforebegin',`<section class="script-templates" aria-labelledby="script-templates-title">
  <h3 id="script-templates-title">剧本模板</h3>
  <div class="script-template-filters" role="group" aria-label="剧本模板题材">
   ${['全部',...scriptTemplates.map(template=>template.genre)].map(genre=>`<button type="button" data-script-genre="${genre}" aria-pressed="${genre==='全部'}">${genre}</button>`).join('')}
  </div>
  <div class="script-template-grid">
   ${scriptTemplates.map((template,index)=>`<article class="script-template-card" data-template-genre="${template.genre}">
    <h4><img src="assets/${template.cover}" alt="" loading="lazy">${template.title}</h4>
    <p>${template.seed}</p>
    <button type="button" data-apply-script="${index}" aria-label="用这个方向：${template.title}">用这个方向 <span aria-hidden="true">→</span></button>
   </article>`).join('')}
  </div>
 </section>`);
 const panel=editor.previousElementSibling;
 const filters=panel.querySelectorAll('[data-script-genre]');
 const cards=panel.querySelectorAll('[data-template-genre]');
 filters.forEach(button=>button.onclick=()=>{
  filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));
  cards.forEach(card=>{
   card.hidden=button.dataset.scriptGenre!=='全部'&&card.dataset.templateGenre!==button.dataset.scriptGenre;
  });
 });
 panel.querySelectorAll('[data-apply-script]').forEach(button=>{
  button.onclick=()=>onApply(scriptTemplates[Number(button.dataset.applyScript)]);
 });
 return panel;
}

function openAgent(kind=agentTab){if(!writingDrafts[kind])kind='script';agentTab=kind;const draft=writingDrafts[kind],isScript=kind==='script';draft.genre??='都市';draft.tone??='通用';showSub('智能体创作',`<section class="writing-directions" aria-labelledby="writing-direction-title"><header><h3 id="writing-direction-title">创作方向</h3></header><div class="direction-chips" aria-label="故事题材">${writingGenres.map(v=>`<button type="button" data-direction-genre="${v}" aria-pressed="${draft.genre===v}">${v}</button>`).join('')}</div></section><section class="writing-document"><header><h3>${isScript?'剧本文稿':'小说文稿'}</h3><span id="writing-save-status" role="status"></span></header><label class="sr-label" for="writing-title">文稿名称</label><input id="writing-title" maxlength="80" placeholder="给${isScript?'剧本':'小说'}起个名字"><label class="sr-label" for="writing-text">文稿内容</label><textarea id="writing-text" placeholder="对话产出的文稿将在这里整理；也可以粘贴或直接编辑已有内容。"></textarea><footer><span>整理好内容，随时保存</span><button id="writing-save">保存${isScript?'剧本':'小说'}</button></footer></section>`);
setNav(2);comicDevice.classList.add('agent-mode','writing-mode');document.querySelector('.subhead').insertAdjacentHTML('beforeend','<button type="button" class="agent-records" id="agent-records">创作记录</button>');document.querySelector('.subhead').insertAdjacentHTML('afterend','<section class="agent-hero"><h1>AI漫剧 · 智能创作助手</h1><p>一句话，生成你的剧本与小说</p></section>');document.querySelector('.agent-hero').insertAdjacentHTML('afterend',`<div class="agent-tabs" role="tablist" aria-label="文字创作功能">${Object.entries(writingLabels).map(([key,label])=>`<button type="button" role="tab" data-writing-tab="${key}" aria-selected="${kind===key}" tabindex="${kind===key?0:-1}">${label}</button>`).join('')}</div>`);
const title=document.querySelector('#writing-title'),text=document.querySelector('#writing-text');title.value=draft.title;text.value=draft.text;
text.placeholder=isScript?'写下故事想法、人物设定或剧本正文，直接在这里构思与修改…':'写下灵感、大纲或章节正文，直接在这里构思与修改…';
const documentCard=document.querySelector('.writing-document'),directions=document.querySelector('.writing-directions');documentCard.querySelector('h3').textContent='内容创作';documentCard.parentNode.insertBefore(documentCard,directions);const editorFooter=documentCard.querySelector('footer');editorFooter.innerHTML='<span id="writing-char-count"></span>';comicDevice.insertAdjacentHTML('beforeend','<div class="writing-fixed-actions" id="agent-action"><button id="writing-save" type="button">保存文稿</button><button id="writing-ai" type="button">生成'+(isScript?'剧本':'小说')+' '+ '→</button></div>');
const promptIdeas=isScript?['外卖小哥误入修仙局','失忆后，凶手竟是我自己','重生回到被裁员那一天','小宫女只想准点下班','大力士爸爸的隐藏身份','穿越后，我靠修家电逆袭']:['穿成反派，却只想退休','小镇居民没有影子','末日植物开始说话','我能听见古董的心声','重生后我开了一家怪店','全校只有我记得昨天'];
let promptPage=0;const promptBox=document.createElement('div');promptBox.className='writing-prompt-ideas';promptBox.setAttribute('aria-label','创作灵感');document.querySelector('.writing-document footer').before(promptBox);
function renderPromptIdeas(){promptBox.replaceChildren();const list=document.createElement('div');list.className='writing-prompt-list';for(let offset=0;offset<3;offset++){const idea=promptIdeas[(promptPage*3+offset)%promptIdeas.length];const button=document.createElement('button');button.type='button';button.textContent=idea;button.onclick=()=>{text.value=text.value.trim()?text.value+'\n\n'+idea:idea;edit();text.focus();};list.append(button);}const refresh=document.createElement('button');refresh.type='button';refresh.className='writing-prompt-refresh';refresh.textContent='↻';refresh.setAttribute('aria-label','换一换创作灵感');refresh.onclick=()=>{promptPage=(promptPage+1)%2;renderPromptIdeas();};promptBox.append(list,refresh);}
renderPromptIdeas();
const edit=()=>{draft.title=title.value;draft.text=text.value;document.querySelector('#writing-save-status').textContent='未保存';document.querySelector('#writing-save').disabled=!text.value.trim();document.querySelector('#writing-ai').disabled=!text.value.trim();document.querySelector('#writing-char-count').textContent=text.value.length+' 字';};
const addTemplates=isScript?addScriptTemplates:addNovelRank;
const templatePanel=addTemplates(documentCard,template=>{
 if(!title.value.trim())title.value=template.title;
 text.value=text.value.trim()?text.value+'\n\n'+template.seed:template.seed;
 draft.genre=template.genre;
 renderDirection();
 edit();
 text.focus({preventScroll:true});
 text.scrollIntoView({block:'nearest'});
});
title.addEventListener('input',edit);text.addEventListener('input',edit);document.querySelector('#writing-save').disabled=!text.value.trim();document.querySelector('#writing-ai').disabled=!text.value.trim();document.querySelector('#writing-char-count').textContent=text.value.length+' 字';
function renderMessages(){const box=document.querySelector('#writing-conversation');if(!box)return;box.replaceChildren();for(const message of draft.messages){const el=document.createElement('p');el.className=message.role==='user'?'agent-user-bubble':'writing-assistant';el.textContent=message.text;box.append(el);}}
renderMessages();
function renderDirection(){document.querySelectorAll('[data-direction-genre]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.directionGenre===draft.genre)));}
renderDirection();document.querySelectorAll('[data-direction-genre]').forEach(b=>b.onclick=()=>{draft.genre=b.dataset.directionGenre;renderDirection();});
function buildWritingDraft(seed){const clean=seed.trim();if(isScript)return `【剧本初稿 · ${draft.genre}】\n\n【开场】${clean}。主角在一个看似平常的时刻，发现事情正在偏离原本的轨道。\n\n【冲突】一个无法回避的选择摆在主角面前，身边的人给出相反的建议，原本的目标因此变得更加困难。\n\n【转折】主角发现关键线索与自己一直相信的答案有关，决定主动走进冲突。\n\n【结尾】当真相即将浮出水面，新的线索再次出现，为下一场行动留下悬念。`;return `《${title.value.trim()||'未命名小说'}》\n\n第一章  意外发生\n\n${clean}。故事从一个普通日子开始，主角原本只想解决眼前的小事，却在细节中察觉到不寻常的变化。\n\n那件被忽略的线索，让他不得不重新判断身边的人和即将面对的选择。随着真相逐渐靠近，平静的生活也被推向新的方向。\n\n【本章悬念】主角发现线索背后还有另一个人。`;}
function writingGenerate(){const seed=text.value.trim();if(!seed||!document.querySelector('#writing-ai').isConnected||writingGenerationCancel)return;const button=document.querySelector('#writing-ai');draft.title=title.value;draft.text=seed;templatePanel.inert=true;text.hidden=true;promptBox.hidden=true;text.insertAdjacentHTML('beforebegin',`<section class="writing-generation-state" id="writing-generation-state" role="status" aria-live="polite"><span class="writing-generation-spinner" aria-hidden="true"></span><strong>正在生成${isScript?'剧本':'小说'}</strong><p id="writing-generation-step">正在梳理创作方向…</p><ol><li aria-current="step">梳理创意</li><li>组织结构</li><li>整理初稿</li></ol><small>生成后可继续修改 · 原型交互演示</small><button type="button" id="writing-generation-cancel">取消生成</button></section>`);button.disabled=true;button.textContent='正在生成…';const panel=document.querySelector('#writing-generation-state'),step=panel.querySelector('#writing-generation-step'),steps=[...panel.querySelectorAll('li')],messages=['正在梳理创作方向…','正在组织故事结构…','正在整理可编辑初稿…'];let index=0;const interval=setInterval(()=>{index=Math.min(index+1,2);step.textContent=messages[index];steps.forEach((item,i)=>{item.toggleAttribute('data-done',i<index);if(i===index)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');});},800);const finish=setTimeout(()=>{clearInterval(interval);if(!panel.isConnected)return;panel.remove();templatePanel.inert=false;text.hidden=false;promptBox.hidden=false;const output=buildWritingDraft(seed);text.value=output;draft.text=output;if(!title.value.trim())title.value=seed.replace(/[。！？,.，、].*$/,'').slice(0,30)||(isScript?'未命名剧本':'未命名小说');draft.title=title.value;edit();button.disabled=false;button.textContent='重新生成'+(isScript?'剧本':'小说')+' →';writingGenerationCancel=null;},reviewScenario==='writing-running'?120000:2600);writingGenerationCancel=()=>{clearInterval(interval);clearTimeout(finish);if(panel.isConnected){panel.remove();templatePanel.inert=false;text.hidden=false;promptBox.hidden=false;text.value=seed;draft.text=seed;}button.disabled=false;button.textContent=draft.text?((draft.text===seed?'生成':'重新生成')+(isScript?'剧本':'小说')+' →'):'生成'+(isScript?'剧本':'小说')+' →';writingGenerationCancel=null;};panel.querySelector('#writing-generation-cancel').onclick=()=>writingGenerationCancel?.();}
document.querySelector('#writing-ai').onclick=writingGenerate;
document.querySelector('#writing-save').onclick=()=>{if(!text.value.trim())return;const record={id:draft.id||Date.now().toString()+kind,kind,title:title.value.trim()||(isScript?'未命名剧本':'未命名小说'),text:text.value,genre:draft.genre,tone:draft.tone,updatedAt:Date.now()};const next=writingSaved.filter(item=>item.id!==record.id);next.unshift(record);try{if(!reviewScenario)localStorage.setItem('comic-writing-drafts',JSON.stringify(next));writingSaved=next;draft.id=record.id;draft.title=record.title;title.value=record.title;document.querySelector('#writing-save-status').textContent='已保存到创作记录';}catch{document.querySelector('#writing-save-status').textContent='保存失败，请重试';}};
document.querySelector('#agent-records').onclick=openWritingRecords;document.querySelectorAll('[data-writing-tab]').forEach(button=>button.onclick=()=>openAgent(button.dataset.writingTab));document.querySelector('.agent-tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=kind==='script'?'novel':'script';openAgent(next);document.querySelector('[data-writing-tab="'+next+'"]').focus();});}
if(new URLSearchParams(location.search).get('page')==='agent')openAgent();
