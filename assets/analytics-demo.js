(() => {
  const samples = {
    7: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      enquiries: [7, 10, 9, 13, 16, 11, 10],
      qualified: [3, 4, 4, 6, 8, 5, 5],
      calls: 14,
      projects: 5
    },
    30: {
      labels: ['1–5', '6–10', '11–15', '16–20', '21–25', '26–30'],
      enquiries: [22, 32, 28, 41, 59, 66],
      qualified: [8, 15, 12, 16, 25, 29],
      calls: 42,
      projects: 16
    },
    90: {
      labels: ['Weeks 1–2', '3–4', '5–6', '7–8', '9–10', '11–13'],
      enquiries: [88, 109, 97, 126, 158, 208],
      qualified: [37, 50, 40, 56, 71, 92],
      calls: 126,
      projects: 49
    }
  };

  const activity = [
    { account: 'Northline Interiors', task: 'Office site refresh', stage: 'Qualified', state: 'qualified', days: 0 },
    { account: 'Cedar & Co.', task: 'Discovery call', stage: 'Call booked', state: 'booked', days: 2 },
    { account: 'Brightpath Consulting', task: 'New service pages', stage: 'New enquiry', state: 'new', days: 4 },
    { account: 'Harbor Works', task: 'Project kickoff', stage: 'In progress', state: 'active', days: 9 },
    { account: 'Evergreen Labs', task: 'Company profile', stage: 'Qualified', state: 'qualified', days: 18 },
    { account: 'Kindred Studio', task: 'Landing page review', stage: 'In progress', state: 'active', days: 31 },
    { account: 'Ventura Desk', task: 'Admin panel concept', stage: 'Call booked', state: 'booked', days: 62 }
  ];

  const rangeButtons = [...document.querySelectorAll('[data-range]')];
  const byId = (id) => document.getElementById(id);
  const canvas = byId('trend-chart');
  const ctx = canvas.getContext('2d');
  const number = new Intl.NumberFormat('en-IN');
  let selected = 30;

  function count(values) {
    return values.reduce((total, value) => total + value, 0);
  }

  function drawChart(data) {
    if (!ctx) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!(width && height)) return;
    const dpi = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    const margin = { left: 31, right: 8, top: 10, bottom: 25 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const floor = margin.top + plotHeight;
    const peak = Math.max(...data.enquiries);
    const maximum = 4 * Math.ceil(peak / 4);
    const column = plotWidth / data.labels.length;

    ctx.lineWidth = 1;
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.textBaseline = 'middle';
    for (let index = 0; index <= 4; index++) {
      const y = floor - index * plotHeight / 4;
      ctx.strokeStyle = index === 0 ? '#c7d2e7' : '#e7edf8';
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(width - margin.right, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillStyle = '#53617a';
      ctx.fillText(String(maximum * index / 4), margin.left - 6, y);
    }

    const bar = Math.min(25, column * .27);
    for (let index = 0; index < data.labels.length; index++) {
      const center = margin.left + column * (index + .5);
      const first = plotHeight * data.enquiries[index] / maximum;
      const second = plotHeight * data.qualified[index] / maximum;
      ctx.fillStyle = '#526af0';
      ctx.fillRect(center - bar - 1.5, floor - first, bar, first);
      ctx.fillStyle = '#18a58b';
      ctx.fillRect(center + 1.5, floor - second, bar, second);
      ctx.fillStyle = '#53617a';
      ctx.textAlign = 'center';
      ctx.fillText(data.labels[index], center, floor + 15, column - 3);
    }
  }

  function updateChartData(data) {
    const entries = new DocumentFragment();
    data.labels.forEach((label, index) => {
      const term = document.createElement('dt');
      term.textContent = label;
      const desc = document.createElement('dd');
      desc.textContent = data.enquiries[index] + ' enquiries, ' + data.qualified[index] + ' qualified';
      entries.append(term, desc);
    });
    byId('data-points').replaceChildren(entries);
  }

  function updateActivity(days) {
    const records = activity.filter((row) => row.days < days).map((entry) => {
      const row = document.createElement('tr');
      const account = document.createElement('th');
      account.scope = 'row';
      account.textContent = entry.account;
      const task = document.createElement('td');
      task.textContent = entry.task;
      const stage = document.createElement('td');
      const status = document.createElement('span');
      status.className = 'status status-' + entry.state;
      status.textContent = entry.stage;
      stage.append(status);
      const updated = document.createElement('td');
      updated.textContent = entry.days === 0 ? 'Today' : entry.days + ' days ago';
      row.append(account, task, stage, updated);
      return row;
    });
    byId('activity-rows').replaceChildren(...records);
  }

  function updateRange(days, announce = true) {
    selected = days;
    const data = samples[days];
    const enquiries = count(data.enquiries);
    const qualified = count(data.qualified);
    const values = { enquiries, qualified, calls: data.calls, projects: data.projects };
    for (const key of ['enquiries', 'qualified', 'calls']) byId('metric-' + key).textContent = number.format(values[key]);
    byId('metric-rate').textContent = Math.round(data.calls * 100 / enquiries) + '%';
    for (const [key, value] of Object.entries(values)) {
      const progress = byId('pipe-' + key);
      progress.max = enquiries;
      progress.value = value;
      byId('pipe-' + key + '-text').textContent = number.format(value);
    }

    for (const button of rangeButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.range) === days));
    byId('trend-range').textContent = 'Last ' + days + ' days';
    byId('chart-description').textContent = enquiries + ' total enquiries and ' + qualified + ' qualified leads.';
    if (announce) byId('range-announcement').textContent = 'Showing the last ' + days + ' days. ' + enquiries + ' enquiries and ' + qualified + ' qualified leads.';
    drawChart(data);
    updateChartData(data);
    updateActivity(days);
  }

  rangeButtons.forEach((button) => button.addEventListener('click', () => updateRange(Number(button.dataset.range))));
  updateRange(selected, false);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => drawChart(samples[selected]));
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', () => drawChart(samples[selected]));
  }
})();
