'use strict';
const money = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const d=document.querySelector('#discount');
function render(){const p=Number(d.value)/100;const result=(45000-4200)*(1-p)-20500-12000;const change=(result/8300-1)*100;document.querySelector('#pct').textContent=d.value+'%';document.querySelector('#result').textContent=money(result);document.querySelector('#delta').textContent=change.toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1})+'%';const bar=document.querySelector('#sim-bar');if(bar){bar.style.width=Math.max(0,result/8300*100)+'%';bar.style.background=p===0?'var(--p)':'var(--risk)';}}
d.addEventListener('input',render);document.querySelector('#reset').addEventListener('click',()=>{d.value=0;render()});render();
const phone=document.querySelector('#phone');
function phoneDigits(raw){let digits=String(raw).replace(/\D/g,'');if(digits.length>11&&digits.startsWith('55'))digits=digits.slice(2);return digits.slice(0,11)}
function maskPhone(raw){const n=phoneDigits(raw);if(!n)return '';if(n.length<3)return '('+n;const rest=n.slice(2);if(rest.length<=4)return '('+n.slice(0,2)+') '+rest;const split=rest.length>8?5:4;return '('+n.slice(0,2)+') '+rest.slice(0,split)+'-'+rest.slice(split)}
phone.addEventListener('input',()=>{phone.value=maskPhone(phone.value)});
phone.addEventListener('paste',e=>{const value=e.clipboardData?.getData('text');if(value&&phoneDigits(value).length>=10){e.preventDefault();phone.value=maskPhone(value)}});
// Visual motion is progressive enhancement; the static page remains readable.
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
if(!reduced.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}},{threshold:.08});
 document.documentElement.classList.add('js-motion');
 document.querySelectorAll('[data-reveal]').forEach(el=>observer.observe(el));
 // Never keep focused content invisible.
 document.addEventListener('focusin',e=>{const section=e.target.closest('[data-reveal]');if(section)section.classList.add('is-visible')});
 // Finite count-up: actual example data, no invented metrics.
 const count=document.querySelector('[data-count]');
 if(count){const end=Number(count.dataset.count),start=performance.now();const tick=now=>{const progress=Math.min(1,(now-start)/850);count.textContent=money(Math.round(end*(1-Math.pow(1-progress,3))));if(progress<1&&!reduced.matches)requestAnimationFrame(tick);else count.textContent=money(end)};requestAnimationFrame(tick)}
 reduced.addEventListener?.('change',e=>{if(e.matches){document.documentElement.classList.remove('js-motion');observer.disconnect()}});
}
const tabs=[...document.querySelectorAll('[role=tab]')];
function selectTab(i,focus=false){
 tabs.forEach((tab,j)=>{const active=j===i;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;const panel=document.getElementById(tab.getAttribute('aria-controls'));panel.hidden=!active;});
 if(focus){tabs[i].focus({preventScroll:true});tabs[i].scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'auto':'smooth'})}
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>selectTab(i));
 tab.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();selectTab(j,true)});
});
const sticky=document.querySelector('.floating-cta'),progress=document.querySelector('.scroll-progress'),hero=document.querySelector('#inicio'),access=document.querySelector('#acesso');
let scheduled=false;function onScroll(){scheduled=false;const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);progress.style.width=Math.max(0,Math.min(100,scrollY/max*100))+'%';const a=access.getBoundingClientRect();sticky.hidden=hero.getBoundingClientRect().bottom>0||a.top<innerHeight+100||a.bottom<0}
function scheduleScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(onScroll)}}
window.addEventListener('scroll',scheduleScroll,{passive:true});window.addEventListener('resize',scheduleScroll,{passive:true});onScroll();

const form=document.querySelector('#lead');form.addEventListener('submit',e=>e.preventDefault());
