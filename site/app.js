import {mountArt} from './art.js';
import {lookup} from './guide.js';
const dialog=document.querySelector('#guide'), input=document.querySelector('#question'), answer=document.querySelector('#answer');
let current;
document.querySelectorAll('[data-guide]').forEach(button=>button.addEventListener('click',()=>{dialog.showModal();input.focus();}));
document.querySelector('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>current?.abort());
async function ask() {
  const question=input.value.trim();
  if(!question){input.focus();return;}
  current?.abort();
  const controller=new AbortController();
  current=controller;
  answer.textContent='…';
  const timer=setTimeout(()=>controller.abort(),8000);
  let result;
  try {result=await Promise.race([
    lookup(question,controller.signal),
    new Promise(resolve=>controller.signal.addEventListener('abort',()=>resolve(lookup(question,controller.signal,null)),{once:true}))
  ]);} finally {clearTimeout(timer);}
  if(current!==controller || !dialog.open)return;
  const {record,lang,mode}=result;
  const p=document.createElement('p');
  p.lang=lang;
  p.textContent=record?.[lang] || (lang==='pl'?'Nie znalazłem odpowiedzi w portfolio. Spróbuj zapytać o projekt, technologię lub doświadczenie.':'I couldn’t find that in the portfolio. Try a project name, a technology or an experience question.');
  const label=document.createElement('small');label.textContent=mode;
  answer.replaceChildren(label,p);
  if(record){
    const link=document.createElement('a');link.href=record.url;link.textContent=record.title+' ↗';
    if(record.url.startsWith('#'))link.addEventListener('click',()=>dialog.close());
    answer.append(link);
  }
}
dialog.querySelector('form').addEventListener('submit',e=>{e.preventDefault();ask();});
document.querySelectorAll('#examples button').forEach(button=>button.addEventListener('click',()=>{input.value=button.textContent;ask();}));
mountArt();
