const fs = require('fs');
const path = require('path');
const https = require('https');
const dns = require('dns');
const {
  S3Client,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  ListMultipartUploadsCommand,
  ListPartsCommand,
  CompleteMultipartUploadCommand,
  PutObjectCommand
} = require('@aws-sdk/client-s3');
const { NodeHttpHandler } = require('@smithy/node-http-handler');

const httpsAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 20,
  timeout: 120000
});

const R2_CONFIG = {
  region: 'auto',
  endpoint: 'https://e3bec917f8b60cb1a2ca14c07469f535.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: '02709ea3500727b8d620141a4cc5407b',
    secretAccessKey: 'cb72b1e67b42bad16d5964ae391b60db18fc79be72635a32d67a62902064e663'
  },
  forcePathStyle: true,
  maxAttempts: 10,
  requestHandler: new NodeHttpHandler({
    httpsAgent,
    connectionTimeout: 45000,
    requestTimeout: 180000
  })
};

const BUCKET = 'cinewatch';
const s3Client = new S3Client(R2_CONFIG);

const VIDEO_FILE = 'E:\\HandBrake_Output\\The.Man.With.The.Bag.2026.2160P.Multi.Audio.Hindi.English.Tamil.Telugu.Amzn.Web-Dl.Ddp5.1.H.265.Kmmovies.Com.2.mp4';
const VIDEO_KEY = 'The_Man_with_the_Bag_2026_4K_UHD.mp4';

const ASS_FILE = 'E:\\the.man.with.the.bag.(2026).eng.1cd.(14225812)\\The Man With The Bag 2026 NORDiC 1080p AMZN WEB-DL H 265-NORViNE.ass';
const SUBTITLE_VTT_LOCAL = 'E:\\The_Man_with_the_Bag_2026_English.vtt';
const SUBTITLE_KEY = 'The_Man_with_the_Bag_2026_English.vtt';

const LOG_FILE = 'E:\\the_man_with_the_bag_2026_upload.log';
const PART_SIZE = 20 * 1024 * 1024; // 20MB parts
const CONCURRENCY = 3; // 3 parallel streams

function logMsg(msg) {
  const timestamp = new Date().toLocaleTimeString();
  const formatted = `[${timestamp}] ${msg}`;
  console.log(formatted);
  try {
    fs.appendFileSync(LOG_FILE, formatted + '\n');
  } catch (e) {}
}

function formatAssTime(t) {
  const parts = t.trim().split(':');
  if (parts.length !== 3) return null;
  const h = parts[0].padStart(2, '0');
  const m = parts[1].padStart(2, '0');
  const secParts = parts[2].split('.');
  const s = (secParts[0] || '00').padStart(2, '0');
  const ms = ((secParts[1] || '00') + '0').slice(0, 3);
  return `${h}:${m}:${s}.${ms}`;
}

function assToVtt(assContent) {
  const lines = assContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const cues = [];

  for (const line of lines) {
    if (!line.startsWith('Dialogue:')) continue;
    const raw = line.slice('Dialogue:'.length).trim();
    // 10 comma-separated fields; 10th field is Text (may contain commas)
    const fields = raw.split(',');
    if (fields.length < 10) continue;

    const start = formatAssTime(fields[1]);
    const end = formatAssTime(fields[2]);
    const textRaw = fields.slice(9).join(',');
    if (!start || !end) continue;

    const cleaned = textRaw
      .replace(/\{[^}]*\}/g, '')
      .replace(/\\N/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\h/g, ' ')
      .trim();

    if (!cleaned || /Sailor420|Enjoy single-line sub/i.test(cleaned)) continue;
    cues.push({ start, end, text: cleaned });
  }

  const body = cues.map(c => `${c.start} --> ${c.end}\n${c.text}`).join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

async function uploadSubtitleIfNeeded() {
  try {
    let vttContent = null;
    if (fs.existsSync(SUBTITLE_VTT_LOCAL)) {
      vttContent = fs.readFileSync(SUBTITLE_VTT_LOCAL, 'utf8');
    } else if (fs.existsSync(ASS_FILE)) {
      logMsg('[SUBTITLE] Found English ASS subtitle, converting to WebVTT...');
      const assData = fs.readFileSync(ASS_FILE, 'utf8');
      vttContent = assToVtt(assData);
      try {
        fs.writeFileSync(SUBTITLE_VTT_LOCAL, vttContent, 'utf8');
      } catch (e) {}
    }

    if (vttContent) {
      logMsg(`[SUBTITLE] Uploading ${SUBTITLE_KEY} to Cloudflare R2...`);
      await s3Client.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: SUBTITLE_KEY,
        Body: Buffer.from(vttContent, 'utf8'),
        ContentType: 'text/vtt; charset=utf-8'
      }));
      logMsg(`[SUBTITLE] English subtitle uploaded: https://pub-8831c11f477044598f386d280daece6c.r2.dev/${SUBTITLE_KEY}`);
    }
  } catch (err) {
    logMsg(`[SUBTITLE WARN] Subtitle upload note: ${err.message}`);
  }
}

async function getOrInitMultipartUpload() {
  logMsg('[INIT] Checking for existing multipart uploads on R2...');
  try {
    const listRes = await s3Client.send(new ListMultipartUploadsCommand({
      Bucket: BUCKET,
      Prefix: VIDEO_KEY
    }));

    if (listRes.Uploads && listRes.Uploads.length > 0) {
      const existing = listRes.Uploads.find(u => u.Key === VIDEO_KEY);
      if (existing) {
        logMsg(`[RESUME] Found existing multipart upload ID: ${existing.UploadId}`);
        return existing.UploadId;
      }
    }
  } catch (err) {
    logMsg(`[WARN] ListMultipartUploads check failed: ${err.message}`);
  }

  logMsg('[NEW] Starting new multipart upload on Cloudflare R2...');
  const createRes = await s3Client.send(new CreateMultipartUploadCommand({
    Bucket: BUCKET,
    Key: VIDEO_KEY,
    ContentType: 'video/mp4'
  }));
  logMsg(`[NEW] Created upload ID: ${createRes.UploadId}`);
  return createRes.UploadId;
}

async function getAlreadyUploadedParts(uploadId) {
  const completedParts = [];
  let partNumberMarker = undefined;

  while (true) {
    try {
      const res = await s3Client.send(new ListPartsCommand({
        Bucket: BUCKET,
        Key: VIDEO_KEY,
        UploadId: uploadId,
        PartNumberMarker: partNumberMarker
      }));

      if (res.Parts && res.Parts.length > 0) {
        for (const part of res.Parts) {
          completedParts.push({
            PartNumber: part.PartNumber,
            ETag: part.ETag
          });
        }
      }

      if (res.IsTruncated) {
        partNumberMarker = res.NextPartNumberMarker;
      } else {
        break;
      }
    } catch (err) {
      logMsg(`[WARN] Error listing uploaded parts: ${err.message}`);
      break;
    }
  }

  return completedParts;
}

function waitNetwork() {
  return new Promise((resolve) => {
    const check = () => {
      dns.lookup('e3bec917f8b60cb1a2ca14c07469f535.r2.cloudflarestorage.com', (err) => {
        if (!err) return resolve();
        logMsg('[NETWORK CHECK] Connection offline, waiting 10 seconds...');
        setTimeout(check, 10000);
      });
    };
    check();
  });
}

async function uploadPartWithRetry(uploadId, partNumber, totalParts, fileFd, startOffset, length, maxRetries = 15) {
  const buffer = Buffer.alloc(length);
  fs.readSync(fileFd, buffer, 0, length, startOffset);

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await s3Client.send(new UploadPartCommand({
        Bucket: BUCKET,
        Key: VIDEO_KEY,
        UploadId: uploadId,
        PartNumber: partNumber,
        Body: buffer
      }));
      return res.ETag;
    } catch (err) {
      if (attempt === maxRetries) {
        throw new Error(`Part ${partNumber} failed permanently after ${maxRetries} attempts: ${err.message}`);
      }
      const backoff = Math.min(attempt * 2500, 15000);
      logMsg(`[RETRY] Part ${partNumber}/${totalParts} error: ${err.message}. Retrying in ${backoff / 1000}s...`);
      await waitNetwork();
      await new Promise(r => setTimeout(r, backoff));
    }
  }
}

function autoUpdateDataFiles() {
  const publicVideoUrl = `https://pub-8831c11f477044598f386d280daece6c.r2.dev/${VIDEO_KEY}`;
  const publicSubtitleUrl = `https://pub-8831c11f477044598f386d280daece6c.r2.dev/${SUBTITLE_KEY}`;

  // 1. Update movies-data.js & cinewatch-app/movies-data.js
  const movieFiles = [
    path.join(__dirname, 'movies-data.js'),
    path.join(__dirname, 'cinewatch-app', 'movies-data.js')
  ];
  for (const filePath of movieFiles) {
    if (!fs.existsSync(filePath)) continue;
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      if (content.includes('The Man with the Bag') && !content.includes(publicVideoUrl)) {
        content = content.replace(
          /(title:\s*["']The Man with the Bag["'],[\s\S]*?)(is4k:\s*false,)/,
          `$1fourkVideoUrl: "${publicVideoUrl}",\n    is4k: true,\n    subtitles: [{"label":"English","file":"${publicSubtitleUrl}","srclang":"en","default":true}],`
        );
        fs.writeFileSync(filePath, content, 'utf8');
        logMsg(`[AUTO-UPDATE] Updated ${filePath} with 4K stream & subtitles!`);
      }
    } catch (e) {
      logMsg(`[AUTO-UPDATE WARN] Could not update ${filePath}: ${e.message}`);
    }
  }

  // 2. Add to fourk-data.js & cinewatch-app/fourk-data.js
  const fourkFiles = [
    path.join(__dirname, 'fourk-data.js'),
    path.join(__dirname, 'cinewatch-app', 'fourk-data.js')
  ];
  const fourkBlock = `  {\n    id: "the-man-with-the-bag-2026",\n    title: "The Man with the Bag",\n    type: "Movie",\n    year: 2026,\n    rating: 6.5,\n    age: "PG",\n    duration: "1h 53m",\n    genres: ["Action", "Adventure", "Comedy", "Family"],\n    poster: "https://www.themoviedb.org/t/p/w1280/s5nq2q5tB9N0nUYsZE9LR1BuQw6.jpg",\n    backdrop: "https://image.tmdb.org/t/p/original/7SGz2lSS2JC2vIsoyfjX9ubYntD.jpg",\n    videoUrl: "${publicVideoUrl}",\n    trailerUrl: "https://youtu.be/PEVkJHLq4rQ?si=V89cQj2KofPJwbqn",\n    overview: "When Santa Claus's enchanted sack of presents is stolen by Swizzle—a disgruntled, shiny-obsessed elf—Santa recruits Vance, a local thief on the Naughty List, to help get it back. With his magic fading and Christmas at risk, Santa teams up with Vance and a crew of quirky misfits to pull off a high-stakes heist and save the holiday.",\n    overviewKurdish: "کاتێک تورەگە سیحراوییەکەی بابانوئێل لەلایەن «سویزڵ»ەوە دەدزرێت—کە جینێکی تووڕە و حەزی لە شتە بریقەدارەکانە—بابانوئێل داوای یارمەتی لە «ڤانس» دەکات، دزێکی ناوچەکە کە ناوی لە لیستی خراپەکاندایە، بۆ ئەوەی بیدۆزنەوە. لە کاتێکدا هێزە سیحراوییەکەی بابانوئێل کەم دەکات و کریسمس دەکەوێتە مەترسییەوە، لەگەڵ ڤانس و کۆمەڵێک هاوکاری جیاوازدا هەوڵی ئەنجامدانی دزییەکی مەترسیدار دەدەن بۆ گەڕاندنەوەی تورەگەکە و ڕزگارکردنی جەژنەکە.",\n    director: "Adam Shankman",\n    cast: ["Arnold Schwarzenegger", "Alan Ritchson", "Awkwafina", "Berkeley James", "Liza Koshy", "Kyle Mooney", "Adrian Martinez", "Jane Krakowski", "Ken Jeong"],\n    trending: true,\n    featured: true,\n    is4k: true,\n    seasons: [],\n    subtitles: [{"label":"English","file":"${publicSubtitleUrl}","srclang":"en","default":true}]\n  },\n\n`;
  for (const filePath of fourkFiles) {
    if (!fs.existsSync(filePath)) continue;
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      if (!content.includes('the-man-with-the-bag-2026')) {
        content = content.replace('window._FOURK_DATA = [', `window._FOURK_DATA = [\n\n${fourkBlock}`);
        fs.writeFileSync(filePath, content, 'utf8');
        logMsg(`[AUTO-UPDATE] Added The Man with the Bag (2026) to ${filePath}!`);
      }
    } catch (e) {
      logMsg(`[AUTO-UPDATE WARN] Could not update ${filePath}: ${e.message}`);
    }
  }
}

async function startResumableUpload() {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      fs.writeFileSync(LOG_FILE, `=== CINEWATCH 4K UPLOAD LOG: THE MAN WITH THE BAG (2026) 4K UHD ===\nStarted: ${new Date().toISOString()}\n\n`);
    } else {
      fs.appendFileSync(LOG_FILE, `\n=== RESUMED CINEWATCH 4K UPLOAD: THE MAN WITH THE BAG (2026) ===\nResumed at: ${new Date().toISOString()}\n\n`);
    }
  } catch (e) {}

  if (!fs.existsSync(VIDEO_FILE)) {
    logMsg(`[FATAL] Target video file not found at: ${VIDEO_FILE}`);
    process.exit(1);
  }

  const stat = fs.statSync(VIDEO_FILE);
  const totalBytes = stat.size;
  const totalParts = Math.ceil(totalBytes / PART_SIZE);
  const totalGB = (totalBytes / (1024 * 1024 * 1024)).toFixed(2);

  logMsg('========================================================================');
  logMsg(' LIVE CLOUDFLARE R2 UPLOAD: The Man with the Bag (2026) 4K UHD');
  logMsg(` Target Key : ${VIDEO_KEY}`);
  logMsg(` Source File: ${VIDEO_FILE}`);
  logMsg(` File Size  : ${totalGB} GB (${totalBytes.toLocaleString()} bytes)`);
  logMsg(` Total Parts: ${totalParts} (Part size: 20MB) | Parallel Streams: ${CONCURRENCY}`);
  logMsg('========================================================================');

  await uploadSubtitleIfNeeded();

  const uploadId = await getOrInitMultipartUpload();
  const alreadyUploaded = await getAlreadyUploadedParts(uploadId);
  const completedParts = [...alreadyUploaded];
  const uploadedPartNums = new Set(alreadyUploaded.map(p => p.PartNumber));

  logMsg(`[STATUS] Already verified uploaded: ${alreadyUploaded.length}/${totalParts} parts.`);

  const pendingParts = [];
  for (let i = 1; i <= totalParts; i++) {
    if (!uploadedPartNums.has(i)) {
      pendingParts.push(i);
    }
  }

  if (pendingParts.length === 0) {
    logMsg('[SUCCESS] All parts already uploaded! Finalizing multipart upload...');
  } else {
    logMsg(`[START] Uploading remaining ${pendingParts.length} parts...`);
  }

  const fileFd = fs.openSync(VIDEO_FILE, 'r');
  let activeIndex = 0;
  let finishedCount = alreadyUploaded.length;
  let currentUploadedBytes = alreadyUploaded.reduce((acc, p) => {
    const isLast = p.PartNumber === totalParts;
    const sz = isLast ? (totalBytes - (p.PartNumber - 1) * PART_SIZE) : PART_SIZE;
    return acc + sz;
  }, 0);

  const startTime = Date.now();
  let bytesSinceStart = 0;

  function renderProgress(justUploadedBytes) {
    bytesSinceStart += justUploadedBytes;
    currentUploadedBytes += justUploadedBytes;

    const percent = Math.min(100, Math.floor((currentUploadedBytes / totalBytes) * 100));
    const elapsedSec = (Date.now() - startTime) / 1000;
    const speedMBps = elapsedSec > 0 ? (bytesSinceStart / (1024 * 1024)) / elapsedSec : 0;
    const remainingBytes = Math.max(0, totalBytes - currentUploadedBytes);
    const etaSec = speedMBps > 0 ? (remainingBytes / (1024 * 1024)) / speedMBps : 0;
    const etaMin = Math.floor(etaSec / 60);
    const etaRemainderSec = Math.floor(etaSec % 60);
    const etaStr = `${etaMin}m ${etaRemainderSec.toString().padStart(2, '0')}s`;

    const barWidth = 25;
    const filled = Math.round((percent / 100) * barWidth);
    const bar = '█'.repeat(filled) + '░'.repeat(barWidth - filled);

    logMsg(`[PROGRESS] [${bar}] ${percent}% | ${(currentUploadedBytes / (1024 * 1024 * 1024)).toFixed(2)} GB / ${totalGB} GB | Part ${finishedCount}/${totalParts} | Speed: ${speedMBps.toFixed(1)} MB/s | ETA: ${etaStr}`);
  }

  async function worker() {
    while (activeIndex < pendingParts.length) {
      const idx = activeIndex++;
      const pNum = pendingParts[idx];
      const startOffset = (pNum - 1) * PART_SIZE;
      const length = Math.min(PART_SIZE, totalBytes - startOffset);

      try {
        const etag = await uploadPartWithRetry(uploadId, pNum, totalParts, fileFd, startOffset, length);
        completedParts.push({ PartNumber: pNum, ETag: etag });
        finishedCount++;
        renderProgress(length);
      } catch (err) {
        logMsg(`[ERROR] Failed to upload part ${pNum}: ${err.message}`);
        fs.closeSync(fileFd);
        process.exit(1);
      }
    }
  }

  const workers = [];
  for (let i = 0; i < CONCURRENCY; i++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  fs.closeSync(fileFd);

  logMsg('[FINALIZE] Assembling and finalizing multipart upload in Cloudflare R2...');
  completedParts.sort((a, b) => a.PartNumber - b.PartNumber);

  await s3Client.send(new CompleteMultipartUploadCommand({
    Bucket: BUCKET,
    Key: VIDEO_KEY,
    UploadId: uploadId,
    MultipartUpload: {
      Parts: completedParts.map(p => ({ PartNumber: p.PartNumber, ETag: p.ETag }))
    }
  }));

  logMsg('========================================================================');
  logMsg('[SUCCESS] The Man with the Bag (2026) 4K UHD is LIVE on CineWatch!');
  logMsg(`Public Stream URL: https://pub-8831c11f477044598f386d280daece6c.r2.dev/${VIDEO_KEY}`);
  logMsg('========================================================================');

  autoUpdateDataFiles();
}

startResumableUpload().catch(err => {
  logMsg(`[FATAL ERROR] ${err.stack || err.message}`);
  process.exit(1);
});
