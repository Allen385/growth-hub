(() => {
  'use strict';
  const amount = n => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' 元';
  function unit(n) {
    if (n > 0 && n < 0.00000001) return '低于 0.00000001 元';
    return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 8 }) + ' 元';
  }
  function mount(slug, calculate) {
    const root = document.querySelector('[data-tool="' + slug + '"]');
    if (!root) return;
    const inputs = Array.from(root.querySelectorAll('input[name]'));
    const output = root.querySelector('[data-output]');
    function refresh() {
      const values = {};
      for (const input of inputs) {
        if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) {
          const label = input.closest('label').textContent.trim();
          const rules = input.step === '1' ? '，请填整数' : '，最小步长为 ' + input.step;
          output.textContent = label + '需填写 ' + input.min + ' 至 ' + input.max + ' 之间的数值' + rules + '。';
          return;
        }
        values[input.name] = input.valueAsNumber;
      }
      output.textContent = calculate(values);
    }
    inputs.forEach(input => input.addEventListener('input', refresh));
    root.querySelector('[data-reset]').addEventListener('click', () => {
      inputs.forEach(input => { input.value = input.defaultValue; });
      refresh();
    });
    refresh();
  }
  mount('task-cost', ({ tasks, aFee, aOk, bFee, bOk }) => {
    if (aOk > tasks || bOk > tasks) return '合格数不能超过同批任务数。一次任务只计一次合格。';
    if (!aOk || !bOk) return '有方案合格数为零，无法比较每条成本。请先核对验收结果。';
    const a = aFee / aOk;
    const b = bFee / bOk;
    const pass = n => (100 * n / tasks).toLocaleString('zh-CN', {maximumFractionDigits: 2}) + '%';
    const details = 'A 每条 ' + unit(a) + '（合格率 ' + pass(aOk) + '），B 每条 ' + unit(b) + '（合格率 ' + pass(bOk) + '）。';
    if (Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * 2) return details + '两者每条费用相同。';
    return details + (a < b ? 'A' : 'B') + ' 每条少花 ' + unit(Math.abs(a - b)) + '。';
  });
  mount('team-budget', ({ budget, reserve, dev, ops, care }) => {
    const cents = Math.round(budget * 100);
    const held = Math.round(cents * Math.round(reserve * 100) / 10000);
    const usable = cents - held;
    const weights = [dev, ops, care].map(v => Math.round(v * 100));
    const total = weights.reduce((a, b) => a + b, 0);
    if (!total) return '至少给一个部门设置大于零的权重。';
    if (!usable) return '全部预算已预留，可分配金额为 0 元。降低预留比例后可继续分配。';
    const exact = weights.map(w => usable * (w / total));
    const shares = exact.map(Math.floor);
    const left = usable - shares.reduce((a, b) => a + b, 0);
    const order = [0, 1, 2].sort((a, b) => (exact[b] - shares[b]) - (exact[a] - shares[a]));
    for (let i = 0; i < left; i++) shares[order[i]]++;
    const split = ['研发', '运营', '客服'].map((s, i) => s + ' ' + amount(shares[i] / 100)).join('，');
    return '预留 ' + amount(held / 100) + '，可分 ' + amount(usable / 100) + '。' + split + '。';
  });
  mount('token-cost', ({ daily, days, inQty, outQty, inRate, outRate, cachePct, cacheRate }) => {
    if (!inQty && !outQty) return '输入和输出均为零。请填入至少一项实际用量。';
    if (!inRate && !outRate && !(cachePct && cacheRate)) return '两项单价均为零。请先核对费用单位和实际单价。';
    const portion = cachePct / 100;
    const baseline = inQty * inRate / 1e6;
    const x = inQty * ((1 - portion) * inRate + portion * cacheRate) / 1e6;
    const saved = (baseline - x) * daily * days;
    const y = outQty * outRate / 1e6;
    const day = daily * (x + y);
    if (day * days > 1e12) return '估算总额过大，请核对请求数和每百万 Token 的计价单位。';
    const total = n => n > 0 && n < 0.01 ? unit(n) : amount(n);
    return '每次 ' + unit(x + y) + '，每天 ' + total(day) + '。' + days + ' 天共 ' + total(day * days) +
      '，其中输入 ' + total(daily * days * x) + '、输出 ' + total(daily * days * y) + '。' + (cachePct && inQty ? '相较普通输入计费，合计' + (saved < 0 ? '多花 ' : '少花 ') + total(Math.abs(saved)) + '。' : '');
  });
})();
