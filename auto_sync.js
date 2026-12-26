/**
 * CineWatch Safe Auto-Sync, Cache-Buster & GitHub Publisher
 *
 * Usage:
 *   node auto_sync.js          -> Watch for file saves, verify syntax, sync folders, bump ?v=, and push to GitHub
 *   node auto_sync.js --once   -> Run once right now (used by Publish_Changes.bat)
 *   node auto_sync.js --no-push -> Sync + rebuild indexes + bump ?v= locally without pushing to GitHub
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT_DIR = __dirname;
const APP_DIR = path.join(ROOT_DIR, "cinewatch-app");

const NODE_EXE = process.execPath;
const GIT_EXE = fs.existsSync("C:\\Program Files\\Git\\cmd\\git.exe")
  ? "C:\\Program Files\\Git\\cmd\\git.exe"
  : "git";

const ONCE_MODE = process.argv.includes("--once");
const NO_PUSH = process.argv.includes("--no-push");

// Core web files kept in sync between root and cinewatch-app/
const SYNCED_FILES = [
  "index.html",
  "news.html",
  "about.html",
  "movies-data.js",
  "series-data.js",
  "series-index.js",
  "anime-data.js",
  "anime-index.js",
  "fourk-data.js",
  "movie.js",
  "movie.css",
  "browse-fix.css",
  "browse-filters.js",
  "browse-filters.css",
  "welcome-disclaimer.js",
  "welcome-disclaimer.css",
  "security-gate.js",
  "security-gate.css",
  "api.js",
  "ai-assistant.js",
  "sw.js",
  "auth-posters-wall.jpg"
];

// Files watched for live changes (excludes auto-generated index files to prevent loops)
const WATCHED_FILES = new Set(
  SYNCED_FILES.filter((f) => f !== "series-index.js" && f !== "anime-index.js")
);

// JS files that must pass `node --check` before syncing or pushing
const JS_SYNTAX_CHECK_FILES = SYNCED_FILES.filter((f) => f.endsWith(".js"));

// Assets referenced with ?v=... in index.html
const INDEX_VERSIONED_ASSETS = [
  "movie.css",
  "browse-fix.css",
  "welcome-disclaimer.css",
  "browse-filters.css",
  "api.js",
  "movies-data.js",
  "series-index.js",
  "anime-index.js",
  "fourk-data.js",
  "movie.js",
  "browse-filters.js",
  "ai-assistant.js",
  "welcome-disclaimer.js"
];

// Extra tool files we also allow committing when changed
const EXTRA_COMMIT_FILES = [
  "auto_sync.js",
  "auto-update-episodes.js",
  ".github/workflows/auto-episodes.yml",
  "Start_Auto_Sync.bat",
  "Publish_Changes.bat",
  "serve-app.js",
  "build-indexes.js",
  ".vscode/tasks.json"
];

function timestampTag() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    "_" +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

function log(msg) {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${msg}`);
}

function filesDiffer(fileA, fileB) {
  if (!fs.existsSync(fileA) || !fs.existsSync(fileB)) return true;
  const bufA = fs.readFileSync(fileA);
  const bufB = fs.readFileSync(fileB);
  return !bufA.equals(bufB);
}

function checkJsSyntax(filePath) {
  try {
    execFileSync(NODE_EXE, ["--check", filePath], {
      cwd: ROOT_DIR,
      stdio: "pipe"
    });
    return { ok: true };
  } catch (err) {
    const stderr = err.stderr ? err.stderr.toString("utf8").trim() : err.message;
    return { ok: false, error: stderr };
  }
}

function runGit(args) {
  return execFileSync(GIT_EXE, args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  }).trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function bumpVersionInFile(filePath, assetNames, versionTag) {
  if (!fs.existsSync(filePath) || assetNames.length === 0) return false;
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  for (const asset of assetNames) {
    // Only version local relative asset references (never external URLs like .../turnstile/v0/api.js)
    const re = new RegExp(`(?<![/\\w.-])(${escapeRegExp(asset)})(?:\\?v=[0-9A-Za-z_\\-]+)?`, "g");
    content = content.replace(re, `$1?v=${versionTag}`);
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    return true;
  }
  return false;
}

function getGitModifiedFiles() {
  try {
    const out = runGit(["status", "--porcelain"]);
    const modified = new Set();
    for (const line of out.split(/\r?\n/)) {
      if (!line.trim()) continue;
      let file = line.slice(3).trim();
      if (file.startsWith('"') && file.endsWith('"')) {
        file = file.slice(1, -1);
      }
      modified.add(file.replace(/\\/g, "/"));
    }
    return modified;
  } catch {
    return new Set();
  }
}

function syncBidirectional(preferredSourceMap) {
  if (!fs.existsSync(APP_DIR)) return [];
  const synced = [];

  for (const rel of SYNCED_FILES) {
    const rootPath = path.join(ROOT_DIR, rel);
    const appPath = path.join(APP_DIR, rel);

    if (!fs.existsSync(rootPath) && !fs.existsSync(appPath)) continue;

    if (!fs.existsSync(appPath)) {
      fs.copyFileSync(rootPath, appPath);
      synced.push(rel);
      continue;
    }
    if (!fs.existsSync(rootPath)) {
      fs.copyFileSync(appPath, rootPath);
      synced.push(rel);
      continue;
    }

    if (!filesDiffer(rootPath, appPath)) continue;

    const preferred = preferredSourceMap && preferredSourceMap.get(rel);
    const rootMtime = fs.statSync(rootPath).mtimeMs;
    const appMtime = fs.statSync(appPath).mtimeMs;

    if (preferred === "app" || (!preferred && appMtime > rootMtime + 1500)) {
      fs.copyFileSync(appPath, rootPath);
      log(`Synced cinewatch-app/${rel} -> ${rel}`);
    } else {
      fs.copyFileSync(rootPath, appPath);
      log(`Synced ${rel} -> cinewatch-app/${rel}`);
    }
    synced.push(rel);
  }

  return synced;
}

function needsIndexRebuild(sourceFile, indexFile) {
  const srcPath = path.join(ROOT_DIR, sourceFile);
  const idxPath = path.join(ROOT_DIR, indexFile);
  if (!fs.existsSync(srcPath)) return false;
  if (!fs.existsSync(idxPath)) return true;
  return fs.statSync(srcPath).mtimeMs > fs.statSync(idxPath).mtimeMs;
}

function runSyncPipeline(changedSet = null, preferredSourceMap = null) {
  log("Checking changes...");

  // 1. Pull any edits made inside cinewatch-app/ into root first
  if (preferredSourceMap && preferredSourceMap.size > 0) {
    syncBidirectional(preferredSourceMap);
  }

  // 2. Determine which files changed (from watcher or git status)
  const gitModified = getGitModifiedFiles();
  const changed = new Set(changedSet || []);
  for (const f of gitModified) {
    const base = f.startsWith("cinewatch-app/") ? f.slice("cinewatch-app/".length) : f;
    if (SYNCED_FILES.includes(base) || EXTRA_COMMIT_FILES.includes(base)) {
      changed.add(base);
    }
  }

  // Also detect root vs cinewatch-app drift
  if (fs.existsSync(APP_DIR)) {
    for (const rel of SYNCED_FILES) {
      if (filesDiffer(path.join(ROOT_DIR, rel), path.join(APP_DIR, rel))) {
        changed.add(rel);
      }
    }
  }

  // 3. Syntax-check ALL changed JS files before touching anything
  const jsToCheck = JS_SYNTAX_CHECK_FILES.filter(
    (f) => changed.has(f) || ONCE_MODE
  );
  for (const jsFile of jsToCheck) {
    const full = path.join(ROOT_DIR, jsFile);
    if (!fs.existsSync(full)) continue;
    const res = checkJsSyntax(full);
    if (!res.ok) {
      console.error(`\n[ERROR] Syntax error in ${jsFile} — sync/push ABORTED to protect your live site!`);
      console.error(res.error);
      console.error("Fix the syntax error and save again.\n");
      return false;
    }
  }
  if (jsToCheck.length > 0) {
    log(`Syntax check passed (${jsToCheck.length} JS files OK).`);
  }

  // 4. Rebuild slim indexes whenever series-data.js or anime-data.js changed or is newer
  const rebuildIndexes =
    changed.has("series-data.js") ||
    changed.has("anime-data.js") ||
    needsIndexRebuild("series-data.js", "series-index.js") ||
    needsIndexRebuild("anime-data.js", "anime-index.js");

  if (rebuildIndexes && fs.existsSync(path.join(ROOT_DIR, "build-indexes.js"))) {
    log("Rebuilding series-index.js & anime-index.js...");
    execFileSync(NODE_EXE, [path.join(ROOT_DIR, "build-indexes.js")], {
      cwd: ROOT_DIR,
      stdio: "inherit"
    });
    changed.add("series-index.js");
    changed.add("anime-index.js");
  }

  // 5. Bump ?v=<timestamp> cache-busters so browsers & Cloudflare load fresh edits immediately
  const vTag = timestampTag();
  const assetsToBumpInIndex = INDEX_VERSIONED_ASSETS.filter((a) => changed.has(a));
  if (assetsToBumpInIndex.length > 0) {
    const bumped = bumpVersionInFile(
      path.join(ROOT_DIR, "index.html"),
      assetsToBumpInIndex,
      vTag
    );
    if (bumped) {
      log(`Bumped ?v=${vTag} in index.html for: ${assetsToBumpInIndex.join(", ")}`);
      changed.add("index.html");
    }
  }

  const lazyDataToBumpInMovieJs = ["series-data.js", "anime-data.js"].filter((a) =>
    changed.has(a)
  );
  if (lazyDataToBumpInMovieJs.length > 0) {
    const bumpedMovie = bumpVersionInFile(
      path.join(ROOT_DIR, "movie.js"),
      lazyDataToBumpInMovieJs,
      vTag
    );
    if (bumpedMovie) {
      log(`Bumped ?v=${vTag} in movie.js for lazy-loaded: ${lazyDataToBumpInMovieJs.join(", ")}`);
      changed.add("movie.js");
      // Also bump movie.js in index.html so browser loads updated movie.js
      bumpVersionInFile(path.join(ROOT_DIR, "index.html"), ["movie.js"], vTag);
      changed.add("index.html");
    }
  }

function syncRootToApp() {
  if (!fs.existsSync(APP_DIR)) return;
  for (const rel of SYNCED_FILES) {
    const rootPath = path.join(ROOT_DIR, rel);
    const appPath = path.join(APP_DIR, rel);
    if (fs.existsSync(rootPath) && filesDiffer(rootPath, appPath)) {
      fs.copyFileSync(rootPath, appPath);
      log(`Synced ${rel} -> cinewatch-app/${rel}`);
    }
  }
}

function isCacheBusterOnlyConflict(relPath) {
  if (relPath.startsWith("cinewatch-app/")) return true;
  if (relPath !== "index.html" && relPath !== "movie.js") return false;
  const full = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(full)) return false;
  const text = fs.readFileSync(full, "utf8");
  const blocks = text.match(/<<<<<<<[\s\S]*?=======[\s\S]*?>>>>>>>[^\r\n]*/g);
  if (!blocks || blocks.length === 0) return false;
  for (const block of blocks) {
    const match = block.match(/<<<<<<<[^\r\n]*\r?\n([\s\S]*?)=======\r?\n([\s\S]*?)>>>>>>>[^\r\n]*/);
    if (!match) return false;
    const stripV = (s) => s.replace(/\?v=[0-9A-Za-z_.-]+/g, "?v=X").trim();
    if (stripV(match[1]) !== stripV(match[2])) return false;
  }
  return true;
}

function pullMergeAndPush(filesToStage) {
  try {
    log("Pushing to GitHub (origin main)...");
    runGit(["push", "origin", "main"]);
    return true;
  } catch (pushErr) {
    const pushStderr = pushErr.stderr ? pushErr.stderr.toString("utf8").trim() : pushErr.message;
    if (!/rejected|fetch first|non-fast-forward/i.test(pushStderr)) {
      throw pushErr;
    }

    log("GitHub has newer updates (e.g. Auto-Episode Bot) — fetching and merging cleanly...");
    runGit(["fetch", "origin", "main"]);

    let hadMergeConflict = false;
    try {
      runGit(["merge", "origin/main", "--no-edit"]);
    } catch (_mergeErr) {
      hadMergeConflict = true;
    }

    if (hadMergeConflict) {
      const conflicted = runGit(["diff", "--name-only", "--diff-filter=U"])
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const allAutoResolvable =
        conflicted.length > 0 && conflicted.every((f) => isCacheBusterOnlyConflict(f));

      if (!allAutoResolvable) {
        try { runGit(["merge", "--abort"]); } catch (_) {}
        throw new Error(
          `Merge conflict in: ${conflicted.join(", ")}. Run git pull manually to resolve.`
        );
      }

      log(`Auto-resolving cache-buster merge conflict in: ${conflicted.join(", ")}`);
      runGit(["checkout", "--ours", "--", ...conflicted]);

      // Rebuild indexes & refresh ?v= tags so both remote episodes and local edits load fresh
      if (fs.existsSync(path.join(ROOT_DIR, "build-indexes.js"))) {
        execFileSync(NODE_EXE, [path.join(ROOT_DIR, "build-indexes.js")], {
          cwd: ROOT_DIR,
          stdio: "inherit"
        });
      }
      const vTag = timestampTag();
      bumpVersionInFile(
        path.join(ROOT_DIR, "index.html"),
        ["series-index.js", "anime-index.js", "movie.js"],
        vTag
      );
      bumpVersionInFile(
        path.join(ROOT_DIR, "movie.js"),
        ["series-data.js", "anime-data.js"],
        vTag
      );
      syncRootToApp();
      runGit(["add", "--", ...filesToStage]);
      runGit(["commit", "--no-edit"]);
    }

    log("Retrying push to GitHub (origin main)...");
    runGit(["push", "origin", "main"]);
    return true;
  }
}

  // 6. Sync all updated files root -> cinewatch-app/
  syncRootToApp();

  if (NO_PUSH) {
    log("Local sync & cache-bust complete (--no-push).");
    return true;
  }

  // 7. Stage ONLY CineWatch web & sync files (never stray untracked files or giant binaries)
  const filesToStage = [];
  for (const rel of SYNCED_FILES) {
    if (fs.existsSync(path.join(ROOT_DIR, rel))) filesToStage.push(rel);
    if (fs.existsSync(path.join(APP_DIR, rel))) filesToStage.push(`cinewatch-app/${rel}`);
  }
  for (const rel of EXTRA_COMMIT_FILES) {
    if (fs.existsSync(path.join(ROOT_DIR, rel))) filesToStage.push(rel);
  }

  try {
    runGit(["add", "--", ...filesToStage]);
    const stagedDiff = runGit(["diff", "--cached", "--name-only"]);

    if (stagedDiff) {
      const stagedList = stagedDiff.split(/\r?\n/).filter(Boolean);
      const summaryNames = stagedList
        .filter((f) => !f.startsWith("cinewatch-app/"))
        .slice(0, 4)
        .join(", ");
      const commitMsg = `Update CineWatch (${summaryNames || stagedList.length + " files"})`;

      log(`Committing ${stagedList.length} file(s): ${commitMsg}`);
      runGit(["commit", "-m", commitMsg]);
    } else {
      let aheadCount = 0;
      try {
        aheadCount = parseInt(runGit(["rev-list", "--count", "origin/main..HEAD"]), 10) || 0;
      } catch (_) {}
      if (aheadCount === 0) {
        log("Everything is already synced and up to date on GitHub.");
        return true;
      }
      log(`Found ${aheadCount} unpushed local commit(s) — syncing with GitHub...`);
    }

    pullMergeAndPush(filesToStage);
    log("DONE! Live on GitHub -> cinewatch.watch will update in ~30-60 seconds.");
    return true;
  } catch (err) {
    const stderr = err.stderr ? err.stderr.toString("utf8").trim() : err.message;
    console.error(`[GIT ERROR] ${stderr}`);
    return false;
  }
}

if (ONCE_MODE) {
  const ok = runSyncPipeline();
  process.exit(ok ? 0 : 1);
} else {
  log("CineWatch Auto-Sync is running! Watching for saves...");
  log("Edit any catalog/code file and save (Ctrl+S) — it will auto-check, sync, bust cache, and push to GitHub.");
  log("Press Ctrl+C to stop.\n");

  // Run an initial sync check on startup if there are already local edits
  runSyncPipeline();

  let timer = null;
  let running = false;
  let ignoreUntil = Date.now() + 2000;
  let pendingFiles = new Set();
  let preferredSource = new Map();

  function scheduleSync(fileName, sourceSide) {
    if (running || Date.now() < ignoreUntil) return;
    if (!WATCHED_FILES.has(fileName)) return;
    pendingFiles.add(fileName);
    preferredSource.set(fileName, sourceSide);

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (running) return;
      running = true;
      const batch = new Set(pendingFiles);
      const pref = new Map(preferredSource);
      pendingFiles.clear();
      preferredSource.clear();
      try {
        log(`Detected save in: ${Array.from(batch).join(", ")}`);
        runSyncPipeline(batch, pref);
      } finally {
        ignoreUntil = Date.now() + 2000;
        running = false;
      }
    }, 2500);
  }

  fs.watch(ROOT_DIR, { persistent: true }, (_eventType, filename) => {
    if (!filename) return;
    const clean = filename.replace(/\\/g, "/");
    if (WATCHED_FILES.has(clean)) scheduleSync(clean, "root");
  });

  if (fs.existsSync(APP_DIR)) {
    fs.watch(APP_DIR, { persistent: true }, (_eventType, filename) => {
      if (!filename) return;
      const clean = filename.replace(/\\/g, "/");
      if (WATCHED_FILES.has(clean)) scheduleSync(clean, "app");
    });
  }
}
