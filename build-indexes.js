// Generates lightweight metadata-only index files for fast initial mobile page loads.
// Full episode lists in series-data.js (6.9 MB) and anime-data.js (1.6 MB) are lazy-loaded on demand.
const fs = require("fs");
const path = require("path");

function buildIndex(sourceFile, targetFile, globalKey, flagKey) {
  global.window = {};
  delete require.cache[require.resolve(path.resolve(sourceFile))];
  require(path.resolve(sourceFile));
  const full = Array.isArray(global.window[globalKey]) ? global.window[globalKey] : [];
  const slim = full.map((item) => {
    const copy = { ...item };
    const seasonCount = Array.isArray(copy.seasons) ? copy.seasons.length : 0;
    delete copy.seasons;
    copy.seasons = [];
    copy.seasonCount = seasonCount;
    copy._needsFullSeasons = seasonCount > 0;
    return copy;
  });
  const header = `// Auto-generated lightweight index from ${sourceFile} — do not edit manually.\n// Run: node build-indexes.js\n`;
  const body = `window.${flagKey} = true;\nwindow.${globalKey} = ${JSON.stringify(slim)};\n`;
  fs.writeFileSync(targetFile, header + body, "utf8");
  const appCopy = path.join("cinewatch-app", targetFile);
  if (fs.existsSync("cinewatch-app")) {
    fs.writeFileSync(appCopy, header + body, "utf8");
  }
  const origKB = (fs.statSync(sourceFile).size / 1024).toFixed(1);
  const slimKB = (fs.statSync(targetFile).size / 1024).toFixed(1);
  console.log(`${targetFile}: ${slim.length} items | ${origKB} KB -> ${slimKB} KB`);
}

buildIndex("series-data.js", "series-index.js", "_SERIES_DATA", "_SERIES_INDEX_ONLY");
buildIndex("anime-data.js", "anime-index.js", "_ANIME_DATA", "_ANIME_INDEX_ONLY");
