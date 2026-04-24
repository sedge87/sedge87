const csvInput = document.getElementById('csvInput');
const kpiGrid = document.getElementById('kpiGrid');
const insightList = document.getElementById('insightList');
const previewTable = document.getElementById('previewTable');

let distributionChart;
let trendChart;

csvInput.addEventListener('change', handleUpload);

function handleUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (loadEvent) => {
    const text = loadEvent.target.result;
    const rows = parseCsv(text);
    if (!rows.length) return;

    const headers = rows[0];
    const bodyRows = rows.slice(1).filter((r) => r.some((cell) => cell.trim() !== ''));
    const records = bodyRows.map((row) =>
      Object.fromEntries(headers.map((header, idx) => [header, row[idx] ?? '']))
    );

    const numericColumns = headers.filter((h) =>
      records.some((r) => !Number.isNaN(Number(r[h])) && r[h] !== '')
    );

    renderKpis(headers, records, numericColumns);
    renderInsights(headers, records, numericColumns);
    renderTable(headers, records);
    renderCharts(headers, records, numericColumns);
  };

  reader.readAsText(file);
}

function parseCsv(text) {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) =>
      line
        .split(',')
        .map((cell) => cell.trim().replace(/^"|"$/g, ''))
    );
}

function renderKpis(headers, records, numericColumns) {
  const missingCount = records.reduce((total, row) => {
    return total + headers.reduce((sub, h) => sub + (row[h] === '' ? 1 : 0), 0);
  }, 0);

  const primaryNumeric = numericColumns[0];
  const numericValues = primaryNumeric
    ? records.map((r) => Number(r[primaryNumeric])).filter((v) => !Number.isNaN(v))
    : [];
  const avg = numericValues.length
    ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2)
    : '—';

  const cards = [
    ['Rows', records.length],
    ['Columns', headers.length],
    ['Numeric Fields', numericColumns.length],
    [`Avg ${primaryNumeric || ''}`.trim(), avg],
    ['Missing Values', missingCount],
  ];

  kpiGrid.innerHTML = cards
    .map(
      ([label, value]) =>
        `<div class="kpi"><small>${label}</small><strong>${value}</strong></div>`
    )
    .join('');
}

function renderInsights(headers, records, numericColumns) {
  const insights = [];

  if (numericColumns.length) {
    const key = numericColumns[0];
    const values = records.map((r) => Number(r[key])).filter((v) => !Number.isNaN(v));
    const max = Math.max(...values);
    const min = Math.min(...values);
    insights.push(`${key} ranges from ${min} to ${max}.`);
  }

  const categorical = headers.find((h) => !numericColumns.includes(h));
  if (categorical) {
    const counts = countBy(records.map((r) => r[categorical] || 'Unknown'));
    const [topLabel, topValue] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
    if (topLabel) {
      insights.push(`Most frequent ${categorical} is "${topLabel}" (${topValue} rows).`);
    }
  }

  const totalCells = records.length * headers.length;
  const missing = records.reduce(
    (total, row) => total + headers.reduce((sub, h) => sub + (row[h] === '' ? 1 : 0), 0),
    0
  );
  const missingRate = totalCells ? ((missing / totalCells) * 100).toFixed(1) : '0.0';
  insights.push(`Missing-data rate is ${missingRate}%.`);

  if (!insights.length) insights.push('Upload a dataset to generate insights.');

  insightList.innerHTML = insights.map((line) => `<li>${line}</li>`).join('');
}

function renderTable(headers, records) {
  const previewRows = records.slice(0, 15);
  const headerRow = `<tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>`;
  const body = previewRows
    .map((row) => `<tr>${headers.map((h) => `<td>${row[h] ?? ''}</td>`).join('')}</tr>`)
    .join('');

  previewTable.innerHTML = `${headerRow}${body}`;
}

function renderCharts(headers, records, numericColumns) {
  if (distributionChart) distributionChart.destroy();
  if (trendChart) trendChart.destroy();

  const categorical = headers.find((h) => !numericColumns.includes(h));
  if (categorical) {
    const counts = countBy(records.map((r) => r[categorical] || 'Unknown'));
    const labels = Object.keys(counts).slice(0, 8);
    const values = labels.map((l) => counts[l]);

    distributionChart = new Chart(document.getElementById('distributionChart'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: `${categorical} distribution`,
          data: values,
          backgroundColor: '#60a5fa',
          borderRadius: 6,
        }],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  if (numericColumns.length) {
    const yKey = numericColumns[0];
    const labels = records.map((_, i) => `Row ${i + 1}`);
    const yValues = records.map((r) => Number(r[yKey])).filter((v) => !Number.isNaN(v));

    trendChart = new Chart(document.getElementById('trendChart'), {
      type: 'line',
      data: {
        labels: labels.slice(0, yValues.length),
        datasets: [{
          label: yKey,
          data: yValues,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.2)',
          tension: 0.3,
          fill: true,
        }],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }
}

function countBy(values) {
  return values.reduce((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}
