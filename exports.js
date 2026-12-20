export const authorLine = (au) => {
  if (!au.length) return "No authors listed";
  return au.slice(0, 6).map(x => x.fore ? `${x.last} ${x.fore}` : x.last).join(", ") + (au.length > 6 ? ", et al." : "");
};

function download(name, text, mime) {
  const blob = text instanceof Blob ? text : new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function toRIS(items) {
  return items.map((a) => {
    const L = ["TY  - JOUR", `TI  - ${a.title}`];
    a.authors.forEach(x => L.push(`AU  - ${x.fore ? x.last + ", " + x.fore : x.last}`));
    if (a.journal) L.push(`JO  - ${a.journal}`);
    if (a.year) L.push(`PY  - ${a.year}`);
    if (a.volume) L.push(`VL  - ${a.volume}`);
    if (a.issue) L.push(`IS  - ${a.issue}`);
    if (a.pages) { const [sp, ep] = a.pages.split("-"); L.push(`SP  - ${sp}`); if (ep) L.push(`EP  - ${ep}`); }
    if (a.doi) L.push(`DO  - ${a.doi}`);
    const ab = a.abstract.map(s => (s.label ? s.label + ": " : "") + s.text).join(" ");
    if (ab) L.push(`AB  - ${ab}`);
    L.push(`UR  - https://pubmed.ncbi.nlm.nih.gov/${a.pmid}/`, `AN  - ${a.pmid}`, "ER  - ");
    return L.join("\r\n");
  }).join("\r\n\r\n") + "\r\n";
}
const csvCell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // neutralize spreadsheet formulas
  return `"${s.replace(/"/g, '""')}"`;
};
function toCSV(items) {
  const head = ["PMID", "Title", "Authors", "Journal", "Year", "Volume", "Issue", "Pages", "DOI", "Types", "URL", "Abstract"];
  const rows = items.map(a => [a.pmid, a.title, a.authors.map(x => x.fore ? `${x.last} ${x.fore}` : x.last).join("; "),
    a.journal, a.year, a.volume, a.issue, a.pages, a.doi, a.types.join("; "),
    `https://pubmed.ncbi.nlm.nih.gov/${a.pmid}/`, a.abstract.map(s => (s.label ? s.label + ": " : "") + s.text).join(" ")]);
  return "﻿" + [head, ...rows].map(r => r.map(csvCell).join(",")).join("\r\n");
}
/* Minimal PDF writer: plain text, Helvetica, Letter size, multiple pages. No libraries. */
function toPDF(items) {
  const W = 612, H = 792, M = 54, MAXC = 95;
  const clean = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "?");
  const wrap = (text, width) => {
    const out = [];
    clean(text).split(/\n+/).forEach((para) => {
      let line = "";
      para.split(/\s+/).forEach((w) => {
        const next = line ? line + " " + w : w;
        if (next.length > width && line) { out.push(line); line = w; } else { line = next; }
      });
      out.push(line);
    });
    return out;
  };
  const blocks = [{ t: "Reading list (PubMed)", b: true, s: 16, gap: 4 },
                  { t: `${items.length} reference(s), exported ${new Date().toISOString().slice(0, 10)}`, s: 9, gap: 12 }];
  items.forEach((a, i) => {
    wrap(`${i + 1}. ${a.title}`, MAXC).forEach(t => blocks.push({ t, b: true, s: 10 }));
    wrap(`${authorLine(a.authors)}. ${a.journal}${a.year ? ", " + a.year : ""}.`, MAXC).forEach(t => blocks.push({ t, s: 9 }));
    const pubmedUrl = `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(a.pmid)}/`;
    blocks.push({ t: `PubMed: ${pubmedUrl}`, s: 9, link: pubmedUrl, c: true });
    if (a.doi) {
      const doiUrl = "https://doi.org/" + a.doi.split("/").map(encodeURIComponent).join("/");
      blocks.push({ t: `DOI: ${doiUrl}`, s: 9, link: doiUrl, c: true });
    }
    if (a.abstract.length) {
      wrap(a.abstract.map(s => (s.label ? s.label + ": " : "") + s.text).join(" "), MAXC).forEach(t => blocks.push({ t, s: 9 }));
    }
    blocks.push({ t: "", s: 6, gap: 6 });
  });

  const pages = [[]];
  let y = H - M;
  blocks.forEach((bl) => {
    const lh = bl.s * 1.4;
    if (y - lh < M) { pages.push([]); y = H - M; }
    if (bl.t) pages[pages.length - 1].push({ ...bl, y: y - bl.s });
    y -= lh + (bl.gap || 0);
  });

  const esc = (s) => s.replace(/[\\()]/g, (m) => "\\" + m);
  const objs = [];
  const add = (s) => { objs.push(s); return objs.length; };
  const catalogId = add(null), pagesId = add(null);
  const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = [];
  pages.forEach((pg) => {
    let content = "BT\n";
    const annIds = [];
    pg.forEach((l) => {
      // link lines are blue; the rest of the text is black
      content += `${l.c ? "0 0.25 0.6 rg" : "0 g"} /${l.b ? "F2" : "F1"} ${l.s} Tf 1 0 0 1 ${M} ${l.y.toFixed(1)} Tm (${esc(clean(l.t))}) Tj\n`;
      if (l.link) {
        // Estimated width (Helvetica averages about 0.55 em per character), slightly generous
        const x2 = (M + clean(l.t).length * l.s * 0.55 + 2).toFixed(1);
        annIds.push(add(`<< /Type /Annot /Subtype /Link /Rect [${M} ${(l.y - 2).toFixed(1)} ${x2} ${(l.y + l.s).toFixed(1)}] ` +
                        `/Border [0 0 0] /A << /S /URI /URI (${esc(clean(l.link))}) >> >>`));
      }
    });
    content += "ET";
    const cId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const pId = add(null);
    const annots = annIds.length ? ` /Annots [${annIds.map(i => i + " 0 R").join(" ")}]` : "";
    objs[pId - 1] = `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] ` +
                    `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >>${annots} /Contents ${cId} 0 R >>`;
    kids.push(`${pId} 0 R`);
  });
  objs[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;

  let out = "%PDF-1.4\n";
  const offsets = [];
  objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
         offsets.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") +
         `trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R >>\n` +
         `startxref\n${xref}\n%%EOF\n`;
  return new Blob([out], { type: "application/pdf" });
}
export const citation = (a) => `${authorLine(a.authors)}. ${a.title}. ${a.journal}. ${a.year}` +
  `${a.volume ? ";" + a.volume : ""}${a.issue ? "(" + a.issue + ")" : ""}${a.pages ? ":" + a.pages : ""}.` +
  `${a.doi ? " doi:" + a.doi : ""} PMID: ${a.pmid}`;
export function exportPapers(format, items) {
  if (format === 'ris') download('reading_list.ris', toRIS(items), 'application/x-research-info-systems');
  if (format === 'csv') download('reading_list.csv', toCSV(items), 'text/csv;charset=utf-8');
  if (format === 'pdf') download('reading_list.pdf', toPDF(items), 'application/pdf');
}
