// Classic script (no ES module) so the pages also work when opened straight from disk.
window.Toolkit = (function () {
  "use strict";

  function parseDelimited(text, delimiter) {
    var rows = [], row = [], field = "", inQuotes = false, i = 0;
    var d = delimiter || ",";
    while (i < text.length) {
      var ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }
      if (ch === '"') { inQuotes = true; i++; continue; }
      if (ch === d) { row.push(field); field = ""; i++; continue; }
      if (ch === "\r") { i++; continue; }
      if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
      field += ch; i++;
    }
    if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ""); });
  }

  function guessDelimiter(text) {
    var sample = text.split(/\r?\n/).slice(0, 5).join("\n");
    var counts = { ",": 0, ";": 0, "\t": 0 };
    for (var i = 0; i < sample.length; i++) if (sample[i] in counts) counts[sample[i]]++;
    var best = ",";
    for (var k in counts) if (counts[k] > counts[best]) best = k;
    return best;
  }

  function toCsv(rows, delimiter) {
    var d = delimiter || ",";
    return rows.map(function (r) {
      return r.map(function (v) {
        var s = v == null ? "" : String(v);
        return /["\r\n]/.test(s) || s.indexOf(d) >= 0 ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(d);
    }).join("\r\n");
  }

  function el(id) { return document.getElementById(id); }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  return { parseDelimited: parseDelimited, guessDelimiter: guessDelimiter, toCsv: toCsv, el: el, download: download };
})();