/* 中文加油站 PWA Service Worker
   策略：
   - 核心资源（HTML/JS/图片/视频）安装时预缓存 → 首次打开即离线可用
   - 音频（official/audio/*.mp3，约 350MB）运行时缓存 → 听过一次后离线可听
   - 视频/音频请求支持 HTTP Range（206），保证拖动进度条正常
*/
const CACHE_VERSION = 'hsk-v10';
const STATIC_CACHE = 'hsk-static-' + CACHE_VERSION;
const MEDIA_CACHE  = 'hsk-media-'  + CACHE_VERSION;

const abs = p => new URL(p, self.registration.scope).href;

const PRECACHE = [
  "./",
  "index.html",
  "manifest.json",
  "app.js",
  "dict-data.js",
  "exam-content.js",
  "example-basic.js",
  "example-more.js",
  "example-pinyin.js",
  "example-vi.js",
  "foundation-content.js",
  "gltf-exporter.js",
  "hanzi-data.js",
  "hanzi-writer.min.js",
  "hsk_data.js",
  "hskk.js",
  "lesson-text.js",
  "luna.css",
  "luna.js",
  "luna-logistics.js",
  "luna-customs.js",
  "luna-procurement.js",
  "new-modules.js",
  "official-data.js",
  "official-text.js",
  "pet-3d.js",
  "practice-content.js",
  "practice-extra-1.js",
  "practice-extra-2.js",
  "practice-extra-3.js",
  "practice-extra-4.js",
  "practice-extra-5.js",
  "practice-extra-5b.js",
  "practice-extra-6.js",
  "practice-extra-6b.js",
  "practice-extra-7.js",
  "practice-extra-7b.js",
  "practice-extra-8.js",
  "practice-extra-8b.js",
  "practice-extra-9.js",
  "practice-extra-9b.js",
  "practice-extra-grammar.js",
  "sentences-basic.js",
  "speak-content.js",
  "study-content.js",
  "study-extra.js",
  "study-grammar-extra.js",
  "three.min.js",
  "translate-sentences.js",
  "assets/avatar.png",
  "assets/calendar.png",
  "assets/card-grammar.png",
  "assets/card-hskk.png",
  "assets/card-listen.png",
  "assets/card-practice.png",
  "assets/card-read.png",
  "assets/card-words.png",
  "assets/course.png",
  "assets/describe-family.png",
  "assets/describe-park.png",
  "assets/hero-bg-exam.jpg",
  "assets/hero-bg-grammar.jpg",
  "assets/hero-bg-hskk.jpg",
  "assets/hero-bg-lesson.jpg",
  "assets/hero-bg-me.jpg",
  "assets/hero-bg-practice.jpg",
  "assets/hero-bg-speak.jpg",
  "assets/hero-bg-translate.jpg",
  "assets/hero-bg-words.jpg",
  "assets/hero-bg.png",
  "assets/hero-mobile.png",
  "assets/lesson-cityvillage.jpg",
  "assets/lesson-cny.jpg",
  "assets/lesson-day.jpg",
  "assets/lesson-festivals.jpg",
  "assets/lesson-gugong.jpg",
  "assets/lesson-history1.jpg",
  "assets/lesson-history2.jpg",
  "assets/lesson-idiom1.jpg",
  "assets/lesson-idiom2.jpg",
  "assets/lesson-idiom3.jpg",
  "assets/lesson-inventions.jpg",
  "assets/lesson-jieqi.jpg",
  "assets/lesson-midautumn.jpg",
  "assets/lesson-myth1.jpg",
  "assets/lesson-myth2.jpg",
  "assets/lesson-myth3.jpg",
  "assets/lesson-silkroad.jpg",
  "assets/lesson-tea.jpg",
  "assets/luna/corgi-hero.jpg",
  "assets/luna/wall-panda-rail.jpg",
  "assets/luna/wall-panda-drink.jpg",
  "assets/luna/wall-dogs.jpg",
  "assets/lesson-wall.jpg",
  "assets/lesson-weekend.jpg",
  "assets/logo.png",
  "assets/panda-exam.png",
  "assets/panda-grammar.png",
  "assets/panda-hskk.png",
  "assets/panda-lesson.png",
  "assets/panda-me.png",
  "assets/panda-practice.png",
  "assets/panda-speak.png",
  "assets/panda-translate.png",
  "assets/panda-words.png",
  "assets/pet-panda.png",
  "assets/pwa-icon-192.png",
  "assets/pwa-icon-512.png",
  "assets/pwa-icon-maskable-512.png",
  "assets/side-panda.png",
  "assets/video-beijing.mp4",
  "assets/video-colors.mp4",
  "assets/video-forbiddencity.mp4",
  "assets/video-greatwall.mp4",
  "assets/video-greeting.mp4",
  "assets/video-qianmen.mp4",
  "assets/video-restaurant.mp4",
  "assets/video-shanghai.mp4",
  "assets/video-silkroad.mp4",
  "assets/video-weather.mp4"
];

// 安装：逐个预缓存（单个失败不影响整体）
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(STATIC_CACHE);
    await Promise.all(PRECACHE.map(async p => {
      try {
        const res = await fetch(abs(p), { cache: 'no-cache' });
        if (res && res.ok) await cache.put(abs(p), res);
      } catch (e) { /* 忽略单个资源失败 */ }
    }));
    self.skipWaiting();
  })());
});

// 激活：清掉旧版本缓存
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== STATIC_CACHE && k !== MEDIA_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const isMedia = url => /\.(mp4|webm|mp3|m4a|ogg|wav)$/i.test(url);

// Range 请求：从完整缓存里切出 206 片段
async function sliceRange(request, cached) {
  const buf = await cached.arrayBuffer();
  const size = buf.byteLength;
  const range = request.headers.get('range') || '';
  const m = /bytes=(\d+)-(\d*)/.exec(range);
  let start = m ? parseInt(m[1], 10) : 0;
  let end = (m && m[2]) ? parseInt(m[2], 10) : size - 1;
  if (isNaN(start) || start < 0) start = 0;
  if (isNaN(end) || end >= size) end = size - 1;
  const chunk = buf.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(chunk.byteLength),
      'Content-Type': cached.headers.get('Content-Type') || 'application/octet-stream'
    }
  });
}

// 媒体：缓存优先。缓存里存的是完整 200 响应；有 Range 头则切 206
async function handleMedia(request) {
  const cache = await caches.open(MEDIA_CACHE);
  const cacheKey = request.url;
  let cached = await cache.match(cacheKey, { ignoreVary: true, ignoreSearch: false });

  if (!cached) {
    // 首次访问：拉完整文件存入缓存（不带 Range），再按需切片
    try {
      const fullReq = new Request(cacheKey, { method: 'GET' });
      const res = await fetch(fullReq);
      if (res && res.status === 200 && res.ok) {
        await cache.put(cacheKey, res.clone());
        cached = res;
      } else if (res && res.status === 206) {
        // 服务器返回 206 则不缓存，直接透传
        return res;
      } else {
        return res;
      }
    } catch (e) {
      return fetch(request).catch(() => new Response('', { status: 504 }));
    }
  }

  const range = request.headers.get('range');
  if (range) {
    try { return await sliceRange(request, cached); }
    catch (e) { return cached; }
  }
  return cached;
}

// 静态资源：缓存优先，后台更新
async function handleStatic(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) {
    // 后台静默更新
    fetch(request).then(res => { if (res && res.ok) cache.put(request, res.clone()); }).catch(() => {});
    return cached;
  }
  try {
    const res = await fetch(request);
    if (res && res.ok && res.status === 200 && request.method === 'GET') cache.put(request, res.clone());
    return res;
  } catch (e) {
    // 导航请求离线时回退到 index.html
    if (request.mode === 'navigate') {
      const fallback = await cache.match(abs('index.html')) || await cache.match(abs('./'));
      if (fallback) return fallback;
    }
    return new Response('离线且未缓存', { status: 503 });
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (!url.startsWith('http')) return;

  if (isMedia(url)) {
    event.respondWith(handleMedia(req));
  } else {
    event.respondWith(handleStatic(req));
  }
});
