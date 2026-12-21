(() => {
  'use strict';
  function amount(input, integer, min) {
    const raw = input.value.trim();
    const n = Number(raw);
    if (input.validity?.badInput || !(integer ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/).test(raw)
        || !Number.isFinite(n) || n > 1e6 || n < min) return null;
    return n;
  }
  function show(box, title, lines = []) {
    const head = document.createElement('strong');
    head.textContent = title;
    const paras = lines.map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    });
    box.replaceChildren(head, ...paras);
  }
  const yuan = cents => (cents / 100).toFixed(2) + ' 元';
  const plan = document.querySelector('[data-tool="plan-picker"]');
  if (plan) {
    const by = id => plan.querySelector('#mp-' + id);
    const groups = {
      daily: ['先看免费额度与 Go', '记录文件上传次数和常用工具。当前额度充足时无需改变。'],
      research: ['先核对研究工具', '用本人账户核实深度研究、文件分析或推理功能是否满足需求。'],
      code: ['先查重置时间与点数缺口', '偶尔赶工可先估算缺口。如果每周持续受限，再比较可用额度。'],
      google: ['核对 Google One 权益', '按本人账户所在地区，核实功能清单、使用条件和周期。'],
      claude: ['区分短时窗口和周用量', '记录何时达到限额，对比本人账户的 Max 与 Ultra 权益。'],
      api: ['核对 API 账单', '按实际接口、调用量和用量单价核算。个人订阅月费与 API 费用分开。']
    };
    function renderPlan() {
      const budget = amount(by('budget'), false, 0);
      const tasks = amount(by('tasks'), true, 1);
      const other = by('other');
      const custom = other.value || other.validity?.badInput ? amount(other, false, 0) : undefined;
      if (budget === null || tasks === null || custom === null) {
        show(by('out'), '请核对输入。预算和价格可填 0 至 100 万元，保留两位小数。任务数须为 1 至 100 万的整数。');
        return;
      }
      const [title, intro] = groups[by('use').value];
      const ceiling = Math.round(budget * 100);
      const lines = [intro, '预算均摊到每次任务约 ' + yuan(ceiling / tasks) + '。'];
      function compare(name, value) {
        const total = Math.round(value * 100);
        const diff = ceiling - total;
        lines.push(name + '　' + yuan(total) + '，每次约 ' + yuan(total / tasks) +
          (diff < 0 ? '，超预算 ' + yuan(-diff) : '，预算剩余 ' + yuan(diff)) + '。');
      }
      if (custom !== undefined) compare('自填备选', custom);
      show(by('out'), title, lines);
    }
    plan.addEventListener('input', renderPlan);
    by('use').addEventListener('change', renderPlan);
    by('go').addEventListener('click', renderPlan);
    renderPlan();
  }

  const credits = document.querySelector('[data-tool="codex-credits"]');
  if (credits) {
    const by = id => credits.querySelector('#cc-' + id);
    const packs = [250, 500, 1000, 2500];
    // Compare whole packages in 250-point units. The validated input caps the table at 4001 rows.
    function lowestBundle(gap, offers) {
      const units = Math.ceil(gap / 250);
      const dp = [{total: 0, points: 0, n: 0}];
      for (let i = 1; i <= units; i++) {
        let best;
        for (const {size, cents} of offers) {
          const prev = dp[Math.max(0, i - size / 250)];
          const total = prev.total + cents;
          const points = prev.points + size;
          const n = prev.n + 1;
          if (!best || total < best.total ||
              (total === best.total && (points < best.points || (points === best.points && n < best.n)))) {
            best = {total, points, n, size};
          }
        }
        dp.push(best);
      }
      const counts = new Map();
      for (let i = units; i > 0;) {
        const size = dp[i].size;
        counts.set(size, (counts.get(size) || 0) + 1);
        i -= size / 250;
      }
      const bundle = [...counts.keys()].sort((a, b) => b - a)
        .map(size => size + ' 点 × ' + counts.get(size) + ' 包').join(' ＋ ');
      const {total, points} = dp[units];
      return '若允许叠加，按已填价格最低共 ' + yuan(total) + '。' + bundle +
        '，合计 ' + points + ' 点，用后余 ' + (points - gap) + ' 点。请先核实购买次数和跨规格叠加规则，仅供试算。';
    }
    function renderCredits() {
      const need = amount(by('need'), true, 1);
      const have = amount(by('have'), true, 0);
      const out = by('out');
      if (need === null || have === null) {
        show(out, '请填整数点数。预计用量至少 1 点，当前可用量至少 0 点，均不超过 100 万点。');
        return;
      }
      const gap = need - have;
      if (gap <= 0) {
        show(out, '现有点数足够，按预计用量还剩 ' + (-gap) + ' 点。');
        return;
      }
      const lines = [], costs = [];
      for (const size of packs) {
        const field = by('p' + size);
        const count = Math.ceil(gap / size);
        const spare = count * size - gap;
        let line = size + ' 点 × ' + count + ' 包，预计余 ' + spare + ' 点';
        if (field.value || field.validity?.badInput) {
          const price = amount(field, false, 0.01);
          if (price === null) {
            show(out, '请核对 ' + size + ' 点包价格，可填 0.01 至 100 万元，最多两位小数，或留空。');
            return;
          }
          const cents = Math.round(price * 100);
          const total = cents * count;
          costs.push({size, cents, total, spare});
          line += '，总计 ' + yuan(total) + '，每百点约 ' + yuan(cents * 100 / size);
        }
        lines.push(line + '。');
      }
      costs.sort((a,b) => a.total - b.total || a.spare - b.spare);
      const best = costs[0];
      const summary = costs.length > 1
        ? '在已填价格的 ' + costs.length + ' 种单一规格中，' + best.size + ' 点规格总支出最低，为 ' + yuan(best.total) + '。同额时优先少剩点。'
        : '填入至少两种规格的价格，即可比较总支出。';
      if (costs.length > 1) lines.unshift(lowestBundle(gap, costs));
      show(out, '还缺 ' + gap + ' 点', [summary, ...lines]);
    }
    function reset() {
      by('need').value = '720';
      by('have').value = '40';
      for (const size of packs) by('p' + size).value = '';
      renderCredits();
    }
    credits.addEventListener('input', renderCredits);
    by('go').addEventListener('click', renderCredits);
    by('reset').addEventListener('click', reset);
    reset();
  }
})();
