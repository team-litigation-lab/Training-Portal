/* 📄 A revoked person's records as a Word document (.docx), for the backup Users → Revoke (and 🧹 the revoked-trainees sweep)
   downloads when no Google Drive is set up (app.js revokeUser, usersRevokedSweep). It is the only copy once the delete goes
   ahead, so it holds everything the records hold, laid out to be read: the account, then each kind of record under its own
   heading, a table per record. Nothing secret goes in: any field named like a password, token or secret is left out.
   A real .docx (Office Open XML in a zip, built here: no library), so Word, Google Docs and LibreOffice open it as it is.

     LSHRecordsWord.blob(doc)       → a Blob of the .docx
     LSHRecordsWord.download(doc, fileName)
   doc: { title, subtitle, people: [{ name, records }] }  (records: what functions/_purge.js collectUserRecords returns, or
   the sweep's { account, course }) */
(function () {
'use strict';
const SECRET = /password|passwd|^pwd$|(token|secret|salt|hash)$/i;   // ("passed", "pass_mark" and the like stay)
// (characters XML 1.0 can't carry: dropped, so a stray control character in a trainee's text never breaks the file)
const xmlText = (v) => String(v == null ? '' : v).replace(/[^\u0009\u000A\u000D -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- the words: runs, paragraphs, tables -------------------------------------------------------------------------------
function run(text, o) {
    o = o || {};
    const rpr = (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.color ? `<w:color w:val="${o.color}"/>` : '') +
        (o.mono ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' : '') + (o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : '');
    // (each line of a value its own line in Word)
    return String(text == null ? '' : text).split(/\r?\n/).map((line, i) => (i ? '<w:r><w:br/></w:r>' : '') +
        `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${xmlText(line)}</w:t></w:r>`).join('');
}
function para(text, o) {
    o = o || {};
    const ppr = (o.after != null ? `<w:spacing w:before="${o.before || 0}" w:after="${o.after}"/>` : '') + (o.keep ? '<w:keepNext/>' : '');
    return `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ''}${run(text, o)}</w:p>`;
}
const BORDER = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="B8BFCC"/>`).join('');
function table(rows, widths, head) {
    const grid = `<w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    const tr = (cells, isHead) => `<w:tr>${isHead ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : ''}${cells.map((c, i) => {
        const shade = isHead ? '<w:shd w:val="clear" w:color="auto" w:fill="1E2340"/>' : (c && c.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.shade}"/>` : '');
        const body = c && c.xml ? c.xml : para(c && typeof c === 'object' ? c.text : c, isHead ? { b: true, color: 'FFFFFF', sz: 18 } : Object.assign({ sz: 18 }, c && typeof c === 'object' ? c : {}));
        return `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/>${shade}</w:tcPr>${body}</w:tc>`; }).join('')}</w:tr>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>${BORDER}</w:tblBorders>` +
        `<w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr>${grid}` +
        (head ? tr(head, true) : '') + rows.map(r => tr(r, false)).join('') + '</w:tbl>' + para('', { after: 120 });
}
const h1 = (t) => para(t, { b: true, sz: 36, color: '1E2340', after: 80 });
const h2 = (t) => para(t, { b: true, sz: 28, color: 'DB8437', before: 240, after: 100, keep: true });
const h3 = (t) => para(t, { b: true, sz: 22, color: '1E2340', before: 120, after: 60, keep: true });

// ---- the values ----------------------------------------------------------------------------------------------------------
// (a field that holds JSON as text, as the simulators' data columns do, is read as what it holds)
function parsed(v) {
    if (typeof v !== 'string' || !/^\s*[[{]/.test(v)) return v;
    try { return JSON.parse(v); } catch (e) { return v; }
}
function clean(v) {
    v = parsed(v);
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(k => { if (!SECRET.test(k)) o[k] = clean(v[k]); }); return o; }
    return v;
}
const label = (k) => String(k).replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
const empty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
function cell(v) {
    if (v == null || v === '') return { text: '—', color: '8A93A6' };
    if (typeof v === 'object') return { text: JSON.stringify(v, null, 1), mono: true, sz: 15 };
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    return String(v);
}
// one record: its fields, two columns (what it is, what it says)
function fields(obj, W) {
    const keys = Object.keys(obj).filter(k => !empty(obj[k]));
    if (!keys.length) return para('(empty)', { i: true, color: '8A93A6', sz: 18 });
    return table(keys.map(k => [{ text: label(k), b: true, shade: 'F3F5F9' }, cell(obj[k])]), [Math.round(W * 0.26), W - Math.round(W * 0.26)]);
}

// ---- the report ----------------------------------------------------------------------------------------------------------
const W = 13680;   // the text's width on a landscape Letter page with half-inch margins, in twentieths of a point
const SECTIONS = [
    ['submissions', 'Submitted activities'], ['simulatorResults', 'Simulator results'], ['calsim', 'Calendaring simulator'],
    ['gcalDrafts', 'Google Calendar Sim: saved calendars'], ['gcalReviews', 'Google Calendar Sim: evaluations'],
    ['topicAccess', 'Program access'], ['draftingDrafts', 'Drafting drafts'], ['emailPractice', 'Email practice'],
    ['activityLog', 'Activity log']
];
// (each record headed by what it is and when, where the record says)
const titleOf = (r, i) => {
    const what = r.activity_title || r.simulator || r.scenario || r.track || r.topic_key || r.topic || r.template || r.action || r.subject || '';
    const when = r.submitted_at || r.created_at || r.updated_at || r.at || r.timestamp || '';
    return `${i + 1}. ${what || 'Record'}${when ? ' · ' + when : ''}`;
};
function person(p) {
    const r = clean(p.records || {}), acct = r.account || {};
    let x = h2(`${p.name || [acct.first_name, acct.last_name].filter(Boolean).join(' ') || acct.full_name || acct.username || 'Trainee'}`);
    x += h3('Account') + fields(acct, W);
    // the summary first: how many of each
    const counts = SECTIONS.map(([k, t]) => [t, String((r[k] || []).length)]).concat([['Course records (training programs)', String((r.course || []).length)]]);
    x += h3('What is in this record') + table(counts.map(([t, n]) => [t, n]), [Math.round(W * 0.5), W - Math.round(W * 0.5)], ['Record', 'How many']);
    SECTIONS.forEach(([k, t]) => {
        const list = r[k] || [];
        if (!list.length) return;
        x += h3(`${t} (${list.length})`);
        list.forEach((it, i) => { x += para(titleOf(it || {}, i), { b: true, sz: 19, before: 60, after: 40, keep: true }) + fields(it || {}, W); });
    });
    (r.course || []).forEach(c => {
        x += h3(`Training program: ${c.label || c.prefix || 'course'}`);
        (c.keys || []).forEach(k => { x += para(String(k.key || ''), { b: true, sz: 19, before: 60, after: 40, keep: true, mono: true }) +
            (k.value && typeof k.value === 'object' && !Array.isArray(k.value) ? fields(k.value, W) : table([[cell(k.value)]], [W])); });
    });
    // anything else the records carry (a field added later is never lost from the copy)
    const known = new Set(['account', 'course'].concat(SECTIONS.map(s => s[0])));
    const rest = {}; Object.keys(r).forEach(k => { if (!known.has(k) && !empty(r[k])) rest[k] = r[k]; });
    if (Object.keys(rest).length) x += h3('Other details') + fields(rest, W);
    return x;
}
function documentXml(doc) {
    let body = h1(doc.title || 'Training records') + (doc.subtitle ? para(doc.subtitle, { sz: 20, color: '4A5266', after: 200 }) : '');
    (doc.people || []).forEach((p, i) => { body += (i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '') + person(p); });
    if (!(doc.people || []).length) body += para('No one to list.', { i: true });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
        body + '<w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="720" w:right="1080" w:bottom="720" w:left="1080" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>';
}
const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
const PARTS = (doc) => [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', STYLES],
    ['word/document.xml', documentXml(doc)]
];

// ---- the zip (stored, no compression: every Word opens it) ----------------------------------------------------------------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
    const enc = new TextEncoder(), out = [], central = []; let off = 0;
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(([name, text]) => {
        const n = enc.encode(name), data = enc.encode(text), crc = crc32(data);
        const lh = new DataView(new ArrayBuffer(30));
        [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, date, 2], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, n.length, 2], [28, 0, 2]]
            .forEach(([o, v, s]) => s === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
        const ch = new DataView(new ArrayBuffer(46));
        [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, date, 2], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, n.length, 2],
         [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, s]) => s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
        out.push(new Uint8Array(lh.buffer), n, data); central.push(new Uint8Array(ch.buffer), n);
        off += 30 + n.length + data.length;
    });
    const size = central.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4], [20, 0, 2]]
        .forEach(([o, v, s]) => s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true));
    return out.concat(central, [new Uint8Array(end.buffer)]);
}
const MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const blob = (doc) => new Blob(zip(PARTS(doc)), { type: MIME });
function download(doc, fileName) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob(doc));
    a.download = /\.docx$/i.test(fileName) ? fileName : fileName + '.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return a.download;
}
window.LSHRecordsWord = { blob, download, parts: PARTS };
})();
