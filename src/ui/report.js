// Full-life report: self-contained HTML and paginated PDF (html2canvas + jsPDF, Tamil text rendered by the browser).
import { S } from './i18n.js';
import {
  summaryHTML, chartsHTML, dasaHTML, predHTML, yogasHTML, nowHTML, lifeHTML, remedyHTML, disclaimerHTML, esc, dobStr, timeStr,
} from './views.js';
import { fmtD } from '../engine/predict.js';

export function reportBody(c, an, pl) {
  const T = (k) => S[k][pl];
  const sec = (title, html) => `<h2 class="rsec">${title}</h2>${html}`;
  return `<div class="report">
    <header class="rhead">
      <div class="om">ॐ</div>
      <h1>${T('reportTitle')}</h1>
      <p class="rname">${esc(c.input.name)}</p>
      <p class="muted">${dobStr(c, pl)} · ${timeStr(c, pl)} · ${esc(c.input.placeName || '')}</p>
      <p class="muted small">${T('generatedBy')} · ${fmtD(new Date(), pl)}</p>
    </header>
    ${sec(T('birthDetails'), summaryHTML(c, an, pl, pl))}
    ${sec(S.tabs.charts[pl], chartsHTML(c, an, pl))}
    ${sec(S.tabs.pred[pl], predHTML(c, an, pl, pl, { report: true }))}
    ${sec(S.tabs.yogas[pl], yogasHTML(c, an, pl, pl))}
    ${sec(S.tabs.dasa[pl], dasaHTML(c, an, pl, pl, { report: true }))}
    ${sec(S.tabs.now[pl], nowHTML(c, an, pl, pl))}
    ${sec(S.tabs.remedy[pl], remedyHTML(c, an, pl, pl))}
    ${sec(T('lifeTitle'), lifeHTML(c, an, pl, pl, { fromNow: false, report: true }))}
    ${disclaimerHTML(pl)}
  </div>`;
}

export function wrapDocument(title, body, css, pl) {
  return `<!doctype html><html lang="${pl ? 'ta' : 'en'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${css}</style></head>
<body class="report-page">${body}</body></html>`;
}
export function reportHTMLDocument(c, an, pl, css) {
  return wrapDocument(`${c.input.name} — ${S.reportTitle[pl]}`, reportBody(c, an, pl), css, pl);
}
export function reportPDF(c, an, pl, onProgress) {
  return htmlToPDF(reportBody(c, an, pl), onProgress);
}

const PAGE_W = 794, PAGE_H = 1123, MARGIN = 40;

/** Render report HTML to a multi-page A4 PDF. Returns a Blob. */
export async function htmlToPDF(bodyHtml, onProgress = () => {}) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
  const host = document.createElement('div');
  host.className = 'pdf-host';
  host.style.cssText = `position:absolute;left:0;top:0;width:${PAGE_W}px;background:#fffdf7;z-index:-1;`;
  host.innerHTML = bodyHtml;
  document.body.appendChild(host);
  try {
    await (document.fonts && document.fonts.ready);
    await new Promise((r) => setTimeout(r, 50));
    const hr = host.getBoundingClientRect();
    const hostTop = hr.top;
    const baseX = hr.left + window.scrollX, baseY = hr.top + window.scrollY;
    const atoms = [...host.querySelectorAll('p, li, tr, h1, h2, h3, h4, summary, .year, svg, .note, .grid3, .yh, .yp, .seg, .antara')]
      .map((el) => { const r = el.getBoundingClientRect(); return [r.top - hostTop, r.bottom - hostTop]; })
      .filter(([a, b]) => b - a < PAGE_H - 2 * MARGIN);
    const total = host.scrollHeight;
    const usable = PAGE_H - 2 * MARGIN;
    const breaks = [0];
    while (breaks[breaks.length - 1] + 1 < total) {
      const top = breaks[breaks.length - 1];
      let y = Math.min(top + usable, total);
      if (y < total) {
        const ok = (yy) => !atoms.some(([a, b]) => a < yy - 0.5 && b > yy + 0.5);
        let yy = y;
        while (yy > top + usable * 0.5 && !ok(yy)) yy -= 2;
        y = yy > top + usable * 0.5 ? yy : y;
      }
      breaks.push(y);
    }
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
    const ptW = pdf.internal.pageSize.getWidth(), ptH = pdf.internal.pageSize.getHeight();
    const scale = 1.15;
    const pages = breaks.length - 1;
    // render in chunks to keep canvases small
    let p = 0;
    while (p < pages) {
      const chunkStart = breaks[p];
      let q = p;
      while (q < pages && breaks[q + 1] - chunkStart <= 6000) q++;
      if (q === p) q = p + 1;
      const chunkEnd = breaks[q];
      const canvas = await html2canvas(host, {
        x: baseX, y: baseY + chunkStart, width: PAGE_W, height: chunkEnd - chunkStart, scale, backgroundColor: '#fffdf7',
        logging: false, useCORS: true,
      });
      for (let i = p; i < q; i++) {
        const h = breaks[i + 1] - breaks[i];
        const pc = document.createElement('canvas');
        pc.width = PAGE_W * scale; pc.height = PAGE_H * scale;
        const ctx = pc.getContext('2d');
        ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, pc.width, pc.height);
        ctx.drawImage(canvas, 0, (breaks[i] - chunkStart) * scale, PAGE_W * scale, h * scale, 0, MARGIN * scale, PAGE_W * scale, h * scale);
        ctx.fillStyle = '#8a6d4b'; ctx.font = `${11 * scale}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText(`${i + 1} / ${pages}`, (PAGE_W / 2) * scale, (PAGE_H - 16) * scale);
        if (i > 0) pdf.addPage();
        pdf.addImage(pc.toDataURL('image/jpeg', 0.6), 'JPEG', 0, 0, ptW, ptH);
        onProgress((i + 1) / pages);
      }
      p = q;
      await new Promise((r) => setTimeout(r, 0));
    }
    return pdf.output('blob');
  } finally {
    host.remove();
  }
}
