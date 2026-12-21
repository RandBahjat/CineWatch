// Safe CSS minifier preserving strings, data URIs, and calc() operators.
const fs = require("fs");
const path = require("path");

function minifyCss(css) {
  const strings = [];
  // 1. Protect quoted strings & url(...) contents so data URIs and content strings stay untouched
  let out = css.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
    const idx = strings.length;
    strings.push(m);
    return `__CW_STR_${idx}__`;
  });

  // 2. Remove block comments
  out = out.replace(/\/\*[\s\S]*?\*\//g, "");

  // 3. Collapse whitespace safely
  out = out
    .replace(/\r?\n|\t/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    // Restore required space after media/supports/not/and/or keywords before '('
    .replace(/\b(and|or|not|only)\(/gi, "$1 (")
    .trim();

  // 4. Restore protected strings
  out = out.replace(/__CW_STR_(\d+)__/g, (_, i) => strings[Number(i)]);
  return out;
}

for (const file of ["movie.css", "browse-fix.css"]) {
  const src = fs.readFileSync(file, "utf8");
  const min = minifyCss(src);
  const openSrc = (src.match(/\{/g) || []).length;
  const closeSrc = (src.match(/\}/g) || []).length;
  const openMin = (min.match(/\{/g) || []).length;
  const closeMin = (min.match(/\}/g) || []).length;
  if (openSrc !== closeSrc || openMin !== closeMin || openMin === 0) {
    throw new Error(`Brace mismatch in ${file}: src=${openSrc}/${closeSrc}, min=${openMin}/${closeMin}`);
  }
  const minFile = file.replace(/\.css$/, ".min.css");
  fs.writeFileSync(minFile, min, "utf8");
  if (fs.existsSync("cinewatch-app")) {
    fs.writeFileSync(path.join("cinewatch-app", minFile), min, "utf8");
  }
  const origKB = (Buffer.byteLength(src, "utf8") / 1024).toFixed(1);
  const minKB = (Buffer.byteLength(min, "utf8") / 1024).toFixed(1);
  const pct = (((origKB - minKB) / origKB) * 100).toFixed(1);
  console.log(`${minFile}: ${origKB} KB -> ${minKB} KB (-${pct}%) | braces=${openMin}/${closeMin}`);
}
