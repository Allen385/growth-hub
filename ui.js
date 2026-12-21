(()=>{
'use strict';
const input=document.getElementById('find'),out=document.querySelector('.hits');
if(input&&out){
const rows=JSON.parse(document.getElementById('search-rows').textContent);
function search(){
 const v=input.value.trim().toLowerCase().replace(/\s+/g,'');
 out.replaceChildren();if(!v)return;
 const hits=rows.filter(r=>r[2].toLowerCase().replace(/\s+/g,'').includes(v)).sort((a,b)=>Number(b[0].toLowerCase().includes(v))-Number(a[0].toLowerCase().includes(v))).slice(0,7);
 for (const [label,to] of hits){const a=document.createElement('a');a.textContent=label+' ↗';a.href=to;out.appendChild(a)}
 if(!hits.length)out.textContent='试试「成本」「会员」或「简历」。'
}
input.addEventListener('input',search);
document.querySelectorAll('[data-find]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.find;search();input.focus()}));
input.addEventListener('keydown',e=>{if(e.key==='Enter')out.querySelector('a')?.click();if(e.key==='Escape'){input.value='';search()}})
}
})();
