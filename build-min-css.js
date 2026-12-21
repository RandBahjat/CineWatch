// Safe single-pass CSS minifier preserving strings, data URIs, :not(), and calc().
const fs = require("fs");
const path = require("path");

function minifyCss(css) {
  const strings = [];
  // Single-pass: strip /* ... */ comments while protecting quoted strings (so apostrophes inside comments never eat CSS)
  let out = css.replace(/\/\*[\s\S]*?\*\/|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, (match, str) => {
    if (!str) return ""; // it's a comment -> remove
    const idx = strings.length;
    strings.push(str);
    return `__CW_STR_${idx}__`;
  });

  out = out
    .replace(/\r?\n|\t/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    // Restore space after @media/@supports keywords only (never after ':' like :not())
    .replace(/(?<!:)\b(and|or|not|only)\(/gi, "$1 (")
    .trim();

  out = out.replace(/__CW_STR_(\d+)__/g, (_, i) => strings[Number(i)]);
  return out;
}

for (const file of ["movie.css", "browse-fix.css"]) {
  const src = fs.readFileSync(file, "utf8");
  const min = minifyCss(src);
  const openMin = (min.match(/\{/g) || []).length;
  const closeMin = (min.match(/\}/g) || []).length;
  if (openMin !== closeMin || openMin === 0) {
    throw new Error(`Brace mismatch in ${file}: min=${openMin}/${closeMin}`);
  }
  const minFile = file.replace(/\.css$/, ".min.css");
  fs.writeFileSync(minFile, min, "utf8");
  if (fs.existsSync("cinewatch-app")) {
    fs.writeFileSync(path.join("cinewatch-app", minFile), min, "utf8");
  }
  const origKB = (Buffer.byteLength(src, "utf8") / 1024).toFixed(1);
  const minKB = (Buffer.byteLength(min, "utf8") / 1024).toFixed(1);
  console.log(`${minFile}: ${origKB} KB -> ${minKB} KB | braces=${openMin}/${closeMin}`);
}
