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

(()=>{
  const panel=document.getElementById('wechat');
  if(!panel || typeof panel.showModal!=='function') return;
  const open=()=>{if(!panel.open)panel.showModal()};
  document.querySelectorAll('.wx-open').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();open();
  }));
  panel.querySelector('.wx-exit').addEventListener('click',()=>panel.close());
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close();
  });
  panel.addEventListener('close',()=>{
    if(location.hash==='#wechat'&&location.protocol!=='file:')history.replaceState(history.state,'',location.pathname+location.search);
  });
  const byLink=()=>{if(location.hash==='#wechat')open()};
  window.addEventListener('hashchange',byLink);byLink();
})();
(() => {
  const annual = document.querySelector('#cost-year');
  if (annual) {
    const fields = ['monthly','annual','months'].map(id=>document.getElementById(id));
    const price = cents => (cents/100).toFixed(2)+' 元';
    const recalc = () => {
      if (fields.some(e=>!e.validity.valid || !Number.isFinite(e.valueAsNumber))) {
        annual.textContent='请填正数金额，保留到分。月份限 1 到 12 的整数。'; return;
      }
      const [m,y,n]=fields.map(e=>e.valueAsNumber);
      const rate=Math.round(m*100),year=Math.round(y*100),total=rate*n;
      const threshold=Math.floor(year/rate)+1;
      annual.textContent='按月共 '+price(total)+'，年付 '+price(year)+'。'+
        (year===total?'两者费用相同。':(year>total?'按月付':'年付')+'少花 '+price(Math.abs(year-total))+'。')+
        (threshold>12?'一年内按月付不会更贵。':'从第 '+threshold+' 个付费月起，年付更省。');
    };
    fields.forEach(el=>el.addEventListener('input',recalc));recalc();
  }
  const demo=document.getElementById('cache-demo');
  if (demo) demo.addEventListener('click',()=>{
    const inputs=demo.closest('.calc');
    for (const [k,v] of Object.entries({daily:1000,days:1,inQty:10000,outQty:500,inRate:4,outRate:12,cachePct:60,cacheRate:1})) {
      inputs.querySelector('[name="'+k+'"]').value=String(v);
    }
    inputs.querySelector('[name="daily"]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  const before=document.getElementById('before-cv');
  if (before) {
    const box=before.closest('.calc'), fields=[...box.querySelectorAll('[data-field]')];
    let prev=null;
    function loadExample(improved){
      if(fields.some(el=>el.value.trim()&&el.value!==prev?.[el.dataset.field])&&!window.confirm('这会替换当前输入，继续使用虚构示例吗？'))return;
      prev={jd:'活动运营岗位，负责活动执行，使用 Excel 数据透视表汇总到场人数，参与用户调研。',
            words:'Excel，活动执行，数据透视表，用户调研',
            cv:improved?'负责讲座活动执行中的现场签到，按报名编号去重，用 Excel 数据透视表分场次统计报名和到场人数，将到场率表交给负责人。':'用 Excel 整理讲座报名表。'};
      for (const el of fields) el.value=prev[el.dataset.field];
      box.querySelector('[data-action="run"]').click();
    }
    before.addEventListener('click',()=>loadExample(false));
    document.getElementById('after-cv').addEventListener('click',()=>loadExample(true));
  }
})();
