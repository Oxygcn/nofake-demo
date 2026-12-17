'use strict';
const one = selector => document.querySelector(selector);
const menu = one('.menu');
const links = one('#links');
function toggleMenu(open){
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open',open);
}
document.addEventListener('click',e=>toggleMenu(menu.contains(e.target) && !links.classList.contains('open')));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && links.classList.contains('open')){toggleMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
const studies=[
  ['party.jpg','Вместо привычного отчёта с вечеринки начинаем с утра. В пустом зале звонит телефон. Герой поднимает трубку и слышит собственный голос со вчерашнего вечера.',
  'В каждой следующей сцене — ещё один звонок и одна подсказка о том, что за продукт вчера представили. Финал собирает подсказки в короткую историю запуска.',1],
  ['portrait.jpg','Представьте показ, где первым на подиум выходит силуэт. Один свет, один поворот плеча, одна узнаваемая линия кроя.',
  'На афише оставляем только контур. В коротком ролике показываем, как движется ткань. В витрине повторяем тот же поворот. Проверка простая — узнают ли коллекцию без подписи?',2],
  ['dinner.jpg','Представим, что нужно пригласить город на ужин. Что, если длина стола совпадёт с длиной дома? Тогда сам фасад станет частью шутки.',
  'В продолжении вдоль улицы появятся отдельные места за этим столом. На каждом — приглашение с адресом. Общий план привлечёт взгляд, а деталь подскажет, куда идти.',1]
];
const study=one('#study'),brief=one('#brief'),form=one('form'),note=one('#note'),topic=one('#topic'),draft=one('#draft'),result=one('#result'),statusText=one('[role=status]');
document.querySelectorAll('[data-study]').forEach(button=>button.onclick=()=>{
  const id=Number(button.dataset.study);
  const [picture,idea,why,task]=studies[id];
  study.classList.toggle('wide',id===2);
  one('.studyPic').src='assets/'+picture;
  one('#studyTitle').textContent=button.querySelector('span:last-child').textContent;
  one('.essay p').textContent=idea;
  one('.essay p+p').textContent=why;
  study.querySelector('[data-talk]').dataset.task=task;
  study.showModal();
  study.scrollTop=0;
});
document.querySelectorAll('dialog').forEach(box=>{
  box.querySelector('.close').onclick=()=>box.close();
  box.addEventListener('click',e=>{
    if(e.target!==box)return;
    const rect=box.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
  });
});
document.querySelectorAll('[data-talk]').forEach(button=>button.onclick=()=>{
  one('.receiver').classList.toggle('picked-up',button.matches('.handset,.answer'));
  if(study.open)study.close();
  if(button.dataset.task&&!note.value)topic.elements[Number(button.dataset.task)].checked=true;
  brief.showModal();
  brief.scrollTop=0;
});
const callHeading=one('#callTitle').innerHTML;
note.oninput=()=>{
  one('#count').textContent=note.value.length+' / '+note.maxLength;
  one('#note-error').textContent='';
  note.removeAttribute('aria-invalid');
};
form.onsubmit=e=>{
  e.preventDefault();
  if(!note.value.trim()){
    note.setAttribute('aria-invalid','true');
    one('#note-error').textContent='Добавьте пару слов о проекте.';
    note.focus();
    return;
  }
  result.value='Здравствуйте, NoFake! '+form.elements.task.value+'.\n\n'+note.value.trim()+'\n\nДавайте обсудим, с чего начать?';
  one('#callTitle').textContent='Черновик готов';
  statusText.textContent='';
  form.hidden=true;draft.hidden=false;
  result.focus();
};
one('#back').onclick=()=>{
  form.hidden=false;draft.hidden=true;
  one('#callTitle').innerHTML=callHeading;
  note.focus();
};
one('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(result.value);
    statusText.textContent='Скопировано. Теперь текст можно вставить в письмо.';
  }catch{
    result.focus();result.select();
    statusText.textContent='Текст выделен. Выберите «Копировать» на устройстве.';
  }
};
