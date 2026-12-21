(() => {
  'use strict';
  const samples = {
    'resume-check': {
      role:'数据分析实习生',
      cv:'参与电商订单复盘，协助团队讨论转化率变化。\n用 SQL 编写去重规则，核对重复导入的订单，异常清单交给运营同事复核。'
    },
    'jd-match': {
      jd:'使用 SQL 进行数据清洗，按周整理运营指标，能用 Power BI 制作报表。',
      cv:'用 SQL 编写去重规则，完成数据清洗，提交异常订单清单。', words:''
    },
    'project-star': {
      s:'模拟客服工单中，退货咨询常被模型归为申请退款',
      t:'负责检查分类结果，找出误判原因',
      a:'整理两类工单的分界规则，用原误判样例复测',
      r:'该样例分类正确，原型目前仅在本机演示'
    }
  };
  const skills = ('SQL|Power BI|Python|Excel|Tableau|Java|JavaScript|TypeScript|Go|C#|C++|HTML|CSS|Vue|React|Spring Boot|Linux|Docker|Git|API|MySQL|Redis|A/B 测试|机器学习|模型评测|提示词|数据分析|数据清洗|可视化|用户增长|用户运营|社群运营|内容运营|活动策划|活动执行|需求分析|用户调研|跨部门协作|风险管理|文案撰写|项目管理|财务分析|视频剪辑|平面设计|摄影|预算管理|销售|采购|供应链|英语|沟通能力|客户服务|Figma|Photoshop').split('|');
  const action = /编写|编制|清洗|核对|验证|核验|整理|分析|设计|搭建|开发|构建|排查|制定|独立完成|策划|访谈|组织|实施|修改|调研|撰写|测试|复盘了|制作|上线了|重构|维护|绘制|分类|标注|协调|解决/;
  const outcome = /交给|交付|验收|通过测试|正式上线|投入使用|提交|产出|收到反馈|用于|复用|采纳|采用|获奖|分类正确|(?:提升|增加|降低|减少|节省|下降|覆盖|缩短|增长|完成|处理)[^\n。]{0,10}\d/;
  const lines = v=>v.split(/[\n。！？；]+/u).map(s=>s.trim()).filter(Boolean);
  const clean = v=>v.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const meaningful = v=>/[\p{L}\p{N}]/u.test(v);
  const slice = (text,at=0) => {
    const start=Math.max(0,at-32);
    return (start?'…':'')+text.slice(start,start+115)+(text.length>start+115?'…':'');
  };
  function locate(source,word){
    const s=clean(source), w=clean(word);
    if(!w)return -1;
    let index=-1;
    while((index=s.indexOf(w,index+1))!==-1){
      if(/^[a-z0-9]/.test(w)&&/[a-z0-9_]/.test(s[index-1]||''))continue;
      if(/[a-z0-9]$/.test(w)&&/[a-z0-9_]/.test(s[index+w.length]||''))continue;
      return index;
    }
    return -1;
  }
  function diagnose(v,add){
    if(!v.role||!v.cv)return add('请填写目标岗位和一段脱敏经历。');
    if(v.cv.length<8)return add('请补充一条完整经历，写明做过的事情。');
    const records=lines(v.cv).filter(meaningful).map(s=>({
      s,a:action.test(s),r:outcome.test(s),vague:/参与|配合|协助|跟进|团队负责/.test(s)
    }));
    if(!records.length)return add('请填入至少一句可以检查的经历。');
    const focus=records.find(x=>x.vague&&!x.a)||records.find(x=>!x.a)||records.find(x=>!x.r)||records[0];
    add(v.role+' · 先核对这一句','strong');
    add('“'+slice(focus.s)+'”');
    add(focus.a?'找到动作线索。能否分清你和同事分别完成的部分？':'个人行动还需核对。你亲手处理了什么，用什么方法完成？');
    add(focus.r?'看到了结果线索。核对是否已经交付，涉及数字时补上时间范围与比较基准。':'结果线索较少。写出交付物、使用人或验收情况。尚未采用就写实际进度。');
    if(records.length>1){
      const best=records.find(x=>x!==focus && (x.a||x.r));
      if(best)add('同一项目可以从这句找细节“'+slice(best.s)+'”。先核对是否属于同一次工作。');
    }
    add('共检查 '+records.length+' 句，其中 '+records.filter(x=>x.a).length+' 句有动作线索，'+records.filter(x=>x.r).length+' 句有结果线索。');
  }
  function compare(v,add){
    if(!v.cv||(!v.jd&&!v.words))return add('请填写简历片段，再提供职位描述或自选关键词。');
    const terms=v.words?v.words.split(/[，,、；;\n]/).map(s=>s.trim()).filter(Boolean):skills.filter(s=>locate(v.jd,s)>=0);
    const words=[...new Map(terms.map(w=>[clean(w),w])).values()];
    if(!words.length)return add('没有识别到词表中的技能，请手动选出岗位的具体要求。');
    if(words.length>12||words.some(w=>w.length>36||!meaningful(w)))return add('请手动选择 1 至 12 个重点词，每项最多 36 字，不能只有符号。');
    const entries=lines(v.cv);
    const found=[],missing=[];
    for(const word of words){
      const ex=entries.find(s=>locate(s,word)>=0);
      if(ex)found.push([word,slice(ex,locate(ex,word))]);else missing.push(word);
    }
    add('字面命中 '+found.length+' / '+words.length+' 项','strong');
    add(missing.length?'未找到原词 · '+missing.join('、'):'所选词都在原文出现。请核对否定句和实际用法。');
    for(const [word,ex] of found)add(word+' · “'+ex+'”');
    add('只在能描述真实做法时补充词语。“没使用过”也可能被命中，结果不能代替对经验的判断。');
  }
  function organize(v,add){
    if(!v.s||!v.t||!v.a)return add('请先写项目背景、你的任务以及实际行动。结果可以稍后补。');
    const piece=s=>s.replace(/[。；，,.、\s]+$/u,'');
    add('经历草稿 · 按你的原文整理','strong');
    add([piece(v.s),piece(v.t)].join('，')+'。'+[piece(v.a),piece(v.r)].filter(Boolean).join('。')+'。');
    add(v.r?'核对结果是否有可说明的依据，保留测试范围与项目阶段。':'结果待补。交付了什么？谁核对过？如果还在测试，写清当前进度即可。');
    if(/参与|协助|支持/.test(v.a)&&!action.test(v.a))add('行动还可以写得更具体。试着补上一项你亲手完成的检查或修改。');
  }
  const handlers={'resume-check':diagnose,'jd-match':compare,'project-star':organize};
  for(const key of Object.keys(handlers)){
    const box=document.querySelector('[data-tool="'+key+'"]');
    if(!box)continue;
    const fields=Array.from(box.querySelectorAll('[data-field]'));
    const output=box.querySelector('.result');
    const controls=name=>box.querySelector('[data-action="'+name+'"]');
    const empty='填写材料，或点“试用虚构示例”查看效果。';
    let demo=false;
    function add(text,tag='p'){
      const p=document.createElement(tag);
      p.textContent=text;
      output.appendChild(p);
    }
    function clear(){
      demo=false;
      for(const el of fields)el.value='';
      output.textContent=empty;
    }
    function run(){
      output.textContent='';
      const v={};
      if(demo)add('虚构示例，仅供练习。');
      for(const el of fields){
        const value=el.value.trim();
        if(value.length>el.maxLength||(value&&!meaningful(value)))return add('请检查输入长度，内容不能只含符号。');
        if(/(?:\b1[3-9]\d{9}\b|[\w.-]+@[\w.-]+\.[A-Z]{2,}|\b\d{17}[\dX]\b)/i.test(value))return add('可能包含联系方式或证件号码，请先打码。');
        v[el.dataset.field]=value;
      }
      handlers[key](v,add);
    }
    controls('demo').addEventListener('click',()=>{
      if(!demo&&fields.some(el=>el.value.trim())&&!window.confirm('示例将替换现有输入。确定继续吗？'))return;
      demo=true;
      for(const el of fields)el.value=samples[key][el.dataset.field];
      run();
    });
    controls('run').addEventListener('click',run);
    controls('clear').addEventListener('click',()=>{clear();fields[0].focus()});
    for(const el of fields)el.addEventListener('input',()=>{demo=false;output.textContent='内容已变动，请重新检查。'});
    window.addEventListener('pagehide',clear);
    window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
  }
})();
