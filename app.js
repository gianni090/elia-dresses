'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const glyph=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const palette={black:{title:'Чёрное',color:'Чёрный'},ivory:{title:'Молочное',color:'Молочный'}};
const opposite=s=>s==='front'?'back':'front';
const desc={front:'спереди',back:'со спины'};
function visual(color,side,source){
 const onModel=source==='model';
 const filename=(onModel?'':'pressed-')+side;
 const alt=palette[color].title+' платье '+desc[side]+(onModel?' на модели, ИИ-визуализация':', ИИ-ретушь');
 return '<span class="visual '+color+' '+filename+'"><img src="images/'+filename+'.webp" alt="'+alt+'"></span>';
}
let reverse=false, mode='model', selection={color:'black',side:'front',source:'model'};
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('elia:favorites')||'[]').filter(c=>Object.hasOwn(palette,c)))}catch{}
const stateKey='elia:favorites';
function changeSlide(){
 reverse=!reverse;
 $('.hero').classList.toggle('reverse',reverse);
 all('.scene img').forEach((img,i)=>img.setAttribute('aria-hidden',i!==Number(reverse)));
 $('.progress span').textContent=reverse?'02':'01';
}
all('.pager button').forEach(b=>b.onclick=changeSlide);
function swipe(el,cb){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-x)>55 && Math.abs(e.changedTouches[0].clientY-y)<45)cb()},{passive:true});
}
swipe($('.scene'),changeSlide);
all('[data-look]').forEach(btn=>btn.onclick=()=>openProduct(btn.dataset.look,(btn.dataset.look==='ivory')!==reverse?'back':'front','model'));
const menu=$('#menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.setAttribute('aria-expanded','false')});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu.setAttribute('aria-expanded','false');
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if($('#product').open)flipSide();
 else if(!$('#saved').open&&$('.hero').getBoundingClientRect().bottom>0)changeSlide();
});
function renderCards(){
 $('#cards').innerHTML=Object.entries(palette).map(([c,data])=>`
 <article data-id="${c}" data-facing="front">
 <button class="picture" aria-label="Открыть — ${data.title} платье">${visual(c,'front',mode)}</button>
 <button class="fav">${glyph('heart')}</button>
 <div class="cardInfo"><h3>${data.title} платье</h3><button>Со спины</button></div>
 </article>`).join('');
 all('article').forEach(card=>{
  const c=card.dataset.id;
  card.querySelector('.picture').onclick=()=>openProduct(c,card.dataset.facing,mode);
  card.querySelector('.fav').onclick=()=>toggleSaved(c);
  const rotate=card.querySelector('.cardInfo button');
  rotate.onclick=()=>{
   const face=card.dataset.facing=opposite(card.dataset.facing);
   card.querySelector('.picture').innerHTML=visual(c,face,mode);
   rotate.textContent=face==='front'?'Со спины':'Спереди';
  };
  swipe(card.querySelector('.picture'),()=>rotate.click());
 });
 $('#note').textContent=mode==='model'?'Образы на моделях созданы с помощью ИИ. Посадка может отличаться.':'Фото платьев обработаны с помощью ИИ. Откройте карточку, чтобы рассмотреть детали.';
 all('#view button').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode));
 updateSaved();
}
all('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;renderCards()});
function toggleSaved(c){
 if(saved.has(c))saved.delete(c);else saved.add(c);
 try{localStorage.setItem(stateKey,JSON.stringify([...saved]))}catch{}
 updateSaved();
 if($('#saved').open)renderSaved();
}
function updateSaved(){
 const count=$('#favorites b');
 count.hidden=!saved.size;count.textContent=saved.size;
 $('#favorites').setAttribute('aria-label','Избранное, '+saved.size);
 all('article').forEach(a=>{
  const button=a.querySelector('.fav'),c=a.dataset.id,active=saved.has(c);
  button.setAttribute('aria-pressed',active);
  button.setAttribute('aria-label',(active?'Убрать из избранного — ':'В избранное — ')+palette[c].title+' платье');
 });
 const active=saved.has(selection.color);
 $('#save').setAttribute('aria-pressed',active);
 $('#save').innerHTML=glyph('heart')+(active?'Убрать из избранного':'Добавить в избранное');
}
function renderSaved(){
 $('#list').innerHTML=[...saved].map(c=>`<div class="savedItem"><button data-open="${c}">${visual(c,'front','model')}${palette[c].title} платье</button><button data-remove="${c}" aria-label="Убрать из избранного — ${palette[c].title} платье">${glyph('cross')}</button></div>`).join('')||'<p>Здесь появятся платья, которые вы отметите сердечком.</p>';
 all('[data-open]').forEach(b=>b.onclick=()=>{$('#saved').close();openProduct(b.dataset.open,'front',mode)});
 all('[data-remove]').forEach(b=>b.onclick=()=>toggleSaved(b.dataset.remove));
}
$('#favorites').onclick=()=>{renderSaved();$('#saved').showModal()};
$('#saved a').onclick=()=>$('#saved').close();
$('#save').onclick=()=>toggleSaved(selection.color);
function openProduct(color,side,source){
 selection={color,side,source};renderProduct();$('#product').showModal();$('#product').scrollTop=0;
}
function renderProduct(){
 const {color,side,source}=selection;
 $('#big').innerHTML=visual(color,side,source)+'<span class="zoomIcon">'+glyph('zoom')+'</span>';
 $('#color').textContent='Цвет — '+palette[color].color.toLowerCase();
 $('#caption').textContent=source==='photo'?'Вид '+desc[side]+' · ИИ-ретушь':'ИИ-визуализация. Посадка может отличаться.';
 for(const key in selection)all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===selection[key]));
 updateSaved();
 if($('#full').open)showFull();
}
for(const key in selection)all('[data-'+key+']').forEach(b=>b.onclick=()=>{selection[key]=b.dataset[key];renderProduct()});
function flipSide(){selection.side=opposite(selection.side);renderProduct()}
$('#showBack').onclick=()=>openProduct('ivory','back','photo');
$('#flip').onclick=flipSide;
swipe($('#big'),flipSide);
const zoom=$('#magnify');
function showFull(){
 zoom.classList.remove('enlarged');zoom.innerHTML=visual(selection.color,selection.side,selection.source);
}
$('#big').onclick=()=>{showFull();$('#full').showModal()};
zoom.onclick=e=>{
 const r=zoom.firstElementChild.getBoundingClientRect();
 const x=e.detail?(e.clientX-r.left)/r.width:.5,y=e.detail?(e.clientY-r.top)/r.height:.5;
 if(zoom.classList.toggle('enlarged')){
  zoom.scrollLeft=x*zoom.scrollWidth-zoom.clientWidth/2;
  zoom.scrollTop=y*zoom.scrollHeight-zoom.clientHeight/2;
 }
};
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&d.id!=='full'){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
});
renderCards();
