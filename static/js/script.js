/* ═══════════════════════════════════════════════════════════════════════════
   SentimentIQ — Stock Market Sentiment Analyzer
   Global JavaScript
   ═══════════════════════════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// 1. Dark Mode
// ─────────────────────────────────────────────────────────────────────────────
(function initDarkMode() {
  const html = document.documentElement;
  const btn = document.getElementById('darkToggle');
  const icon = document.getElementById('darkIcon');

  function applyTheme(dark) {
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (icon) {
      icon.className = dark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    }
  }

  // Load saved preference
  const saved = localStorage.getItem('siq-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved ? saved === 'dark' : prefersDark;
  applyTheme(isDark);

  if (btn) {
    btn.addEventListener('click', function () {
      const nowDark = html.getAttribute('data-theme') !== 'dark';
      applyTheme(nowDark);
      localStorage.setItem('siq-theme', nowDark ? 'dark' : 'light');
    });
  }
})();

// ─────────────────────────────────────────────────────────────────────────────
// 2. Navbar Scroll Effect
// ─────────────────────────────────────────────────────────────────────────────
(function initNavbar() {
  const nav = document.getElementById('mainNavbar');
  if (!nav) return;
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

// ─────────────────────────────────────────────────────────────────────────────
// 3. Scroll Animation (IntersectionObserver)
// ─────────────────────────────────────────────────────────────────────────────
(function initScrollAnimations() {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.animate-fade-up, .animate-fade-left').forEach(function (el) {
    observer.observe(el);
  });
})();

// ─────────────────────────────────────────────────────────────────────────────
// 4. Hero Particles
// ─────────────────────────────────────────────────────────────────────────────
(function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const colors = ['#2563eb', '#7c3aed', '#06b6d4', '#22c55e', '#f59e0b'];
  const count = 25;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const duration = Math.random() * 15 + 10;
    const delay = Math.random() * 10;

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      bottom: -20px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(p);
  }
})();

// ─────────────────────────────────────────────────────────────────────────────
// 5. Counter Animations (Hero stats)
// ─────────────────────────────────────────────────────────────────────────────
(function initCounters() {
  const counters = document.querySelectorAll('.hero-stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const step = 16;
      const increment = target / (duration / step);
      let current = 0;

      const timer = setInterval(function () {
        current = Math.min(current + increment, target);
        el.textContent = Math.floor(current).toLocaleString();
        if (current >= target) clearInterval(timer);
      }, step);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(function (c) { observer.observe(c); });
})();

// ─────────────────────────────────────────────────────────────────────────────
// 6. Company Suggestions (Analyze Form)
// ─────────────────────────────────────────────────────────────────────────────
const POPULAR_COMPANIES = [
  'Apple', 'Tesla', 'Google', 'Amazon', 'Microsoft', 'Meta', 'NVIDIA',
  'Netflix', 'Twitter', 'Uber', 'Airbnb', 'Spotify', 'Shopify', 'Zoom',
  'Adobe', 'Salesforce', 'Intel', 'AMD', 'Qualcomm', 'Samsung',
  'JPMorgan', 'Goldman Sachs', 'BlackRock', 'Berkshire Hathaway',
  'Reliance Industries', 'Tata', 'Infosys', 'Wipro', 'HDFC', 'ICICI',
];

function setCompany(name) {
  const input = document.getElementById('company');
  if (input) {
    input.value = name;
    hideSuggestions();
    input.focus();
  }
}

function hideSuggestions() {
  const box = document.getElementById('companySuggestions');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
}

(function initSuggestions() {
  const input = document.getElementById('company');
  const box = document.getElementById('companySuggestions');
  if (!input || !box) return;

  input.addEventListener('input', function () {
    const q = this.value.trim().toLowerCase();
    if (q.length < 2) { hideSuggestions(); return; }

    const matches = POPULAR_COMPANIES.filter(function (c) {
      return c.toLowerCase().includes(q);
    }).slice(0, 6);

    if (!matches.length) { hideSuggestions(); return; }

    box.innerHTML = matches.map(function (c) {
      return `<div class="suggestion-item" onclick="setCompany('${c}')">${c}</div>`;
    }).join('');
    box.style.display = 'block';
  });

  document.addEventListener('click', function (e) {
    if (!input.contains(e.target) && !box.contains(e.target)) hideSuggestions();
  });
})();

// ─────────────────────────────────────────────────────────────────────────────
// 7. Analyze Form — Loading State
// ─────────────────────────────────────────────────────────────────────────────
(function initAnalyzeFormLoading() {
  const form = document.getElementById('analyzeForm');
  const btn = document.getElementById('analyzeBtn');
  if (!form || !btn) return;

  form.addEventListener('submit', function () {
    const textEl = btn.querySelector('.btn-text');
    const loadEl = btn.querySelector('.btn-loading');
    if (textEl) textEl.classList.add('d-none');
    if (loadEl) loadEl.classList.remove('d-none');
    btn.disabled = true;

    // Show overlay
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `
      <div class="loading-spinner"></div>
      <div class="loading-text">Fetching & analyzing news...</div>
      <div class="loading-text" style="font-size:0.75rem; color:#475569; margin-top:0.25rem">
        Powered by VADER NLP
      </div>
    `;
    document.body.appendChild(overlay);
  });
})();

// ─────────────────────────────────────────────────────────────────────────────
// 8. Initialize Charts (Analyze Results Page)
// ─────────────────────────────────────────────────────────────────────────────
function initAnalyzePage() {
  const data = window.ANALYSIS_DATA;
  if (!data) { console.error('SentimentIQ: ANALYSIS_DATA not found'); return; }

  // Defer until DOM is fully painted so canvas elements exist
  function run() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(100,116,139,0.1)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  // ── 8a. Sentiment Pie Chart
  (function () {
    const ctx = document.getElementById('sentimentPieChart');
    if (!ctx) return;
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Positive', 'Negative', 'Neutral'],
        datasets: [{
          data: [
            data.summary.positive,
            data.summary.negative,
            data.summary.neutral,
          ],
          backgroundColor: ['#22c55e', '#ef4444', '#64748b'],
          hoverBackgroundColor: ['#16a34a', '#dc2626', '#475569'],
          borderWidth: 0,
          hoverOffset: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total ? ((ctx.raw / total) * 100).toFixed(1) : 0;
                return ` ${ctx.label}: ${ctx.raw} articles (${pct}%)`;
              }
            }
          }
        }
      }
    });
  })();

  // ── 8b. Sentiment Trend Line Chart
  (function () {
    const ctx = document.getElementById('trendLineChart');
    if (!ctx) return;
    const trend = data.trend;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: trend.labels,
        datasets: [
          {
            label: 'Positive',
            data: trend.positive,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34,197,94,0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Negative',
            data: trend.negative,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239,68,68,0.08)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Neutral',
            data: trend.neutral,
            borderColor: '#64748b',
            backgroundColor: 'rgba(100,116,139,0.05)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: { color: tickColor, font: { size: 11 }, boxWidth: 12, padding: 12 }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { size: 10 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: tickColor, font: { size: 10 }, precision: 0 }
          }
        }
      }
    });
  })();

  // ── 8c. Model Performance Bar Chart
  (function () {
    const ctx = document.getElementById('perfBarChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Accuracy', 'Precision', 'Recall', 'F1 Score'],
        datasets: [{
          label: 'Performance (%)',
          data: [86, 84, 82, 83],
          backgroundColor: [
            'rgba(37,99,235,0.75)',
            'rgba(34,197,94,0.75)',
            'rgba(6,182,212,0.75)',
            'rgba(245,158,11,0.75)',
          ],
          borderColor: [
            'rgba(37,99,235,1)',
            'rgba(34,197,94,1)',
            'rgba(6,182,212,1)',
            'rgba(245,158,11,1)',
          ],
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) { return ` ${ctx.raw}%`; }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { size: 11, weight: '600' } }
          },
          y: {
            beginAtZero: false,
            min: 75,
            max: 100,
            grid: { color: gridColor },
            ticks: {
              color: tickColor,
              font: { size: 10 },
              callback: function (v) { return v + '%'; }
            }
          }
        }
      }
    });

    // Animate progress bars
    setTimeout(function () {
      document.querySelectorAll('.metric-progress .progress-bar').forEach(function (bar) {
        const w = bar.dataset.width;
        bar.style.transition = 'width 1s ease';
        bar.style.width = w + '%';
      });
    }, 300);
  })();

  // ── 8d. Init Table
  initTable(data.articles);
  } // end run()

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. DataTable — Search, Sort, Pagination
// ─────────────────────────────────────────────────────────────────────────────
function initTable(rawArticles) {
  const tableBody = document.getElementById('tableBody');
  const searchInput = document.getElementById('tableSearch');
  const rowsPerPageSelect = document.getElementById('rowsPerPage');
  const prevBtn = document.getElementById('prevPage');
  const nextBtn = document.getElementById('nextPage');
  const pageIndicator = document.getElementById('pageIndicator');
  const paginationInfo = document.getElementById('paginationInfo');
  const headers = document.querySelectorAll('#resultsTable thead th.sortable');

  if (!tableBody) return;

  let allRows = Array.from(tableBody.querySelectorAll('tr'));
  let filteredRows = [...allRows];
  let currentPage = 1;
  let rowsPerPage = 10;
  let sortCol = -1;
  let sortAsc = true;

  function getRowText(row, col) {
    const cells = row.querySelectorAll('td');
    return cells[col] ? cells[col].textContent.trim().toLowerCase() : '';
  }

  function filterRows(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
      filteredRows = [...allRows];
    } else {
      filteredRows = allRows.filter(function (row) {
        return row.textContent.toLowerCase().includes(q);
      });
    }
    currentPage = 1;
    render();
  }

  function sortRows(col) {
    if (sortCol === col) {
      sortAsc = !sortAsc;
    } else {
      sortCol = col;
      sortAsc = true;
    }

    filteredRows.sort(function (a, b) {
      const av = getRowText(a, col);
      const bv = getRowText(b, col);
      const numA = parseFloat(av);
      const numB = parseFloat(bv);
      const isNum = !isNaN(numA) && !isNaN(numB);
      if (isNum) return sortAsc ? numA - numB : numB - numA;
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    // Update header icons
    headers.forEach(function (th) {
      const icon = th.querySelector('.sort-icon');
      if (icon) icon.className = 'bi bi-arrow-down-up sort-icon';
    });
    const activeHeader = document.querySelector(`[data-col="${col}"] .sort-icon`);
    if (activeHeader) {
      activeHeader.className = sortAsc
        ? 'bi bi-arrow-up sort-icon text-primary'
        : 'bi bi-arrow-down sort-icon text-primary';
    }

    currentPage = 1;
    render();
  }

  function render() {
    const start = (currentPage - 1) * rowsPerPage;
    const end = rowsPerPage === 9999 ? filteredRows.length : start + rowsPerPage;
    const pageRows = filteredRows.slice(start, end);
    const totalPages = rowsPerPage === 9999 ? 1 : Math.ceil(filteredRows.length / rowsPerPage);

    // Show/hide rows
    allRows.forEach(function (row) { row.style.display = 'none'; });
    pageRows.forEach(function (row) { row.style.display = ''; });

    // Update row numbers
    pageRows.forEach(function (row, i) {
      const numCell = row.querySelector('.row-num');
      if (numCell) numCell.textContent = start + i + 1;
    });

    // Pagination info
    if (paginationInfo) {
      const showing = Math.min(end, filteredRows.length);
      paginationInfo.textContent = `Showing ${start + 1}–${showing} of ${filteredRows.length} articles`;
    }

    if (pageIndicator) pageIndicator.textContent = `${currentPage} / ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;

    // Empty state
    const existing = tableBody.querySelector('.no-results-row');
    if (existing) existing.remove();
    if (filteredRows.length === 0) {
      const cols = tableBody.closest('table').querySelectorAll('thead th').length;
      const row = document.createElement('tr');
      row.className = 'no-results-row';
      row.innerHTML = `<td colspan="${cols}" class="text-center py-4 text-muted">
        <i class="bi bi-search me-2"></i>No articles match your search.
      </td>`;
      tableBody.appendChild(row);
    }
  }

  // Event listeners
  if (searchInput) {
    searchInput.addEventListener('input', function () { filterRows(this.value); });
  }

  if (rowsPerPageSelect) {
    rowsPerPageSelect.addEventListener('change', function () {
      rowsPerPage = this.value === '50' ? 9999 : parseInt(this.value, 10);
      currentPage = 1;
      render();
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { if (currentPage > 1) { currentPage--; render(); } });

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
      if (currentPage < totalPages) { currentPage++; render(); }
    });
  }

  headers.forEach(function (th) {
    th.addEventListener('click', function () {
      sortRows(parseInt(this.dataset.col, 10));
    });
  });

  // Initial render
  render();
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. Export CSV (client-side via Flask endpoint)
// ─────────────────────────────────────────────────────────────────────────────
function exportCSV() {
  const data = window.ANALYSIS_DATA;
  if (!data) return;

  const btn = document.getElementById('csvBtn');
  if (btn) { btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Exporting...'; btn.disabled = true; }

  fetch('/export/csv', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ articles: data.articles, company: data.company }),
  })
    .then(function (r) { return r.blob(); })
    .then(function (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.company.replace(/ /g, '_')}_sentiment.csv`;
      a.click();
      URL.revokeObjectURL(url);
    })
    .catch(function () { alert('CSV export failed. Please try again.'); })
    .finally(function () {
      if (btn) { btn.innerHTML = '<i class="bi bi-file-earmark-spreadsheet me-1"></i>Export CSV'; btn.disabled = false; }
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 11. Export PDF (client-side via jsPDF)
// ─────────────────────────────────────────────────────────────────────────────
function exportPDF() {
  const data = window.ANALYSIS_DATA;
  if (!data) return;

  const btn = document.getElementById('pdfBtn');
  if (btn) { btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Generating...'; btn.disabled = true; }

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor(37, 99, 235);
    doc.text('Stock Market Sentiment Analysis Report', 105, 18, { align: 'center' });

    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(`Company: ${data.company}`, 105, 26, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, 105, 32, { align: 'center' });

    // Summary box
    doc.setDrawColor(37, 99, 235);
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(14, 38, 182, 28, 3, 3, 'FD');

    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`Total Articles: ${data.summary.total}`, 20, 48);
    doc.text(`Positive: ${data.summary.positive} (${data.summary.positive_pct}%)`, 20, 55);
    doc.text(`Negative: ${data.summary.negative} (${data.summary.negative_pct}%)`, 80, 55);
    doc.text(`Neutral: ${data.summary.neutral} (${data.summary.neutral_pct}%)`, 140, 55);
    doc.text(`Overall Sentiment: ${data.summary.overall_sentiment}  |  Avg Score: ${data.summary.avg_score}`, 20, 62);

    // Table header
    const headers = [['#', 'Headline', 'Score', 'Sentiment', 'Source', 'Date']];
    const rows = data.articles.map(function (a, i) {
      const headline = a.headline.length > 55 ? a.headline.substring(0, 52) + '...' : a.headline;
      return [i + 1, headline, a.score, a.sentiment, a.source, a.date];
    });

    doc.autoTable({
      startY: 72,
      head: headers,
      body: rows,
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      didParseCell: function (data) {
        if (data.section === 'body' && data.column.index === 3) {
          const sentiment = data.cell.raw;
          if (sentiment === 'Positive') data.cell.styles.textColor = [22, 163, 74];
          else if (sentiment === 'Negative') data.cell.styles.textColor = [220, 38, 38];
          else data.cell.styles.textColor = [100, 116, 139];
        }
      },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 80 },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 24, halign: 'center' },
        4: { cellWidth: 28 },
        5: { cellWidth: 22 },
      },
      margin: { left: 14, right: 14 },
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('Generated by SentimentIQ — VADER NLP | B.Tech Minor Project', 105, 290, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 195, 290, { align: 'right' });
    }

    doc.save(`${data.company.replace(/ /g, '_')}_sentiment_report.pdf`);
  } catch (e) {
    console.error('PDF export error:', e);
    alert('PDF generation failed. Please ensure jsPDF is loaded.');
  } finally {
    if (btn) { btn.innerHTML = '<i class="bi bi-file-earmark-pdf me-1"></i>Export PDF'; btn.disabled = false; }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. Analyze Form Only (no results loaded)
// ─────────────────────────────────────────────────────────────────────────────
function initAnalyzeFormOnly() {
  // Nothing extra needed; suggestions and loading are handled globally
}

// ─────────────────────────────────────────────────────────────────────────────
// 13. Auto-dismiss flash alerts
// ─────────────────────────────────────────────────────────────────────────────
(function initFlashAutoDismiss() {
  setTimeout(function () {
    document.querySelectorAll('.flash-alert').forEach(function (el) {
      const bsAlert = bootstrap && bootstrap.Alert ? new bootstrap.Alert(el) : null;
      if (bsAlert) bsAlert.close();
      else el.style.display = 'none';
    });
  }, 6000);
})();
