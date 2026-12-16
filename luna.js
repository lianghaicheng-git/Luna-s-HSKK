/* Luna · 行业语言学习（物流 / 海关 / 采购）· V2
   依赖 window.LUNA_INDUSTRIES；暴露 window.LUNA_APP.render
   3 行业 × 10 单元 × 5 步 · 中英并重 + 拼音/越南语可切 · 中文/英文/越南语朗读
   英文句子点开翻卡：三语对照 + 中文/英文/越南语详解 + 关键词对照 · 行业洞察 · 进度 */
(function () {
  'use strict';

  var PASS = 'luna2026';
  var K_PASS = 'hsk_luna_pass';
  var K_DONE = 'hsk_luna_done';
  var K_DISP = 'hsk_luna_disp';
  var STEPS = [
    { k: 'vocab', zh: '术语卡', en: 'Vocabulary' },
    { k: 'patterns', zh: '常用句型', en: 'Patterns' },
    { k: 'dialogue', zh: '情景对话', en: 'Dialogue' },
    { k: 'reading', zh: '行业阅读', en: 'Reading' },
    { k: 'quiz', zh: '小测', en: 'Quiz' }
  ];

  var state = {
    view: 'gate', indId: null, unitId: null, step: 'vocab',
    ans: {}, rans: {}, mSel: null, mOrder: {}, matched: {}, mErr: null, gq: '', flip: null
  };
  var disp = { py: true, vi: true };
  var rootEl = null, bound = false;
  var flipReg = [], curInd = null, curUnit = null, viWarned = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function inds() { return window.LUNA_INDUSTRIES || []; }
  function findInd(id) { var a = inds(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function findUnit(uid) {
    var hit = null;
    inds().forEach(function (ind) {
      (ind.units || []).forEach(function (u) { if (u.id === uid) hit = { ind: ind, unit: u }; });
    });
    return hit;
  }
  function doneMap() { try { return JSON.parse(localStorage.getItem(K_DONE) || '{}'); } catch (e) { return {}; } }
  function unitDoneCount(uid) {
    var d = doneMap()[uid] || {}, n = 0;
    STEPS.forEach(function (s) { if (d[s.k]) n++; });
    return n;
  }
  function markDone(uid, step) {
    var m = doneMap(); m[uid] = m[uid] || {}; m[uid][step] = 1;
    try { localStorage.setItem(K_DONE, JSON.stringify(m)); } catch (e) {}
  }
  function indDoneCount(ind) {
    var n = 0;
    (ind.units || []).forEach(function (u) { if (unitDoneCount(u.id) === 5) n++; });
    return n;
  }
  function totalDone() { var n = 0; inds().forEach(function (ind) { n += indDoneCount(ind); }); return n; }
  function totalUnits() { var n = 0; inds().forEach(function (ind) { n += (ind.units || []).length; }); return n; }
  function unlocked() { try { return sessionStorage.getItem(K_PASS) === '1'; } catch (e) { return false; } }
  function saveDisp() { try { localStorage.setItem(K_DISP, JSON.stringify(disp)); } catch (e) {} }
  function loadDisp() {
    try {
      var d = JSON.parse(localStorage.getItem(K_DISP) || 'null');
      if (d) { disp.py = d.py !== false; disp.vi = d.vi !== false; }
    } catch (e) {}
  }
  function applyDisp() {
    if (!rootEl) return;
    rootEl.classList.toggle('luna-off-py', !disp.py);
    rootEl.classList.toggle('luna-off-vi', !disp.vi);
  }

  /* ---------- 轻提示 ---------- */
  function toast(msg) {
    if (!rootEl) return;
    var t = document.getElementById('luna-toast');
    if (!t) { t = document.createElement('div'); t.id = 'luna-toast'; t.className = 'luna-toast'; rootEl.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { if (t) t.classList.remove('on'); }, 3200);
  }

  /* ---------- 朗读（中 / 英 / 越南语） ---------- */
  function langTag(lang) { return lang === 'en' ? 'en-US' : (lang === 'vi' ? 'vi-VN' : 'zh-CN'); }
  function pickVoice(lang) {
    var vs = [];
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { vs = []; }
    if (lang === 'en') return vs.filter(function (x) { return /^en/i.test(x.lang); })[0] || null;
    if (lang === 'vi') return vs.filter(function (x) { return /^vi/i.test(x.lang); })[0] || null;
    return vs.filter(function (x) { return /^zh-(cn|hans)\b/i.test(x.lang); })[0] || vs.filter(function (x) { return /^zh/i.test(x.lang); })[0] || null;
  }
  function say(text, lang) {
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') { toast('这个浏览器不支持语音朗读'); return; }
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = langTag(lang);
      u.rate = lang === 'en' ? 0.92 : 0.88;
      var v = pickVoice(lang);
      if (v) u.voice = v;
      if (lang === 'vi' && !v && !viWarned) {
        viWarned = true;
        toast('未检测到越南语语音包，朗读可能无声（可在系统“语音/语言”设置里安装 Tiếng Việt）');
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { toast('朗读未能播放'); }
  }
  function sayBtn(text, lang) {
    var l = lang === 'en' ? 'en' : (lang === 'vi' ? 'vi' : 'zh');
    var title = l === 'en' ? 'Listen in English' : (l === 'vi' ? 'Đọc tiếng Việt' : '朗读中文');
    return '<button type="button" class="luna-say luna-say-' + l + '" data-luna="say" data-lang="' + l + '" data-text="' + esc(text) + '" title="' + title + '" aria-label="' + title + '">▶</button>';
  }

  /* ---------- 英文翻卡 ---------- */
  function termsIn(zh, en) {
    if (!zh && !en) return [];
    var pool = [], seen = {};
    function add(list) { (list || []).forEach(function (v) { if (v && v.zh && !seen[v.zh]) { seen[v.zh] = 1; pool.push(v); } }); }
    if (curUnit) add(curUnit.vocab);
    if (curInd) add(glossList(curInd));
    var el = String(en || '').toLowerCase();
    return pool.filter(function (v) {
      return (zh && zh.indexOf(v.zh) >= 0) || (el && v.en && el.indexOf(String(v.en).toLowerCase()) >= 0);
    }).slice(0, 6);
  }
  function regFlip(o) {
    flipReg.push({
      en: o.en || '', zh: o.zh || '', p: o.p || '', vi: o.vi || '',
      d: o.d || null, terms: termsIn(o.zh || '', o.en || '')
    });
    return flipReg.length - 1;
  }
  function enFlip(o) {
    var idx = regFlip(o);
    return '<button type="button" class="luna-en luna-enflip" data-luna="flip" data-fi="' + idx + '" title="点击查看英文详解">' +
      esc(o.en) + '<span class="luna-flip-ic">翻</span></button>';
  }
  function enRow(o) {
    return '<div class="luna-en-row">' + enFlip(o) + sayBtn(o.en, 'en') + '</div>';
  }
  function viRow(vi) {
    if (!vi) return '';
    return '<div class="luna-vi-row"><span class="luna-vi" lang="vi">' + esc(vi) + '</span>' + sayBtn(vi, 'vi') + '</div>';
  }
  function flipItemHtml(it) {
    var terms = (it.terms || []).map(function (v) {
      return '<div class="luna-flip-term">' +
        '<div class="luna-zh-row"><b>' + esc(v.zh) + '</b>' + (v.p ? '<i>' + esc(v.p) + '</i>' : '') + sayBtn(v.zh, 'zh') + '</div>' +
        '<div class="luna-en">' + esc(v.en) + ' ' + sayBtn(v.en, 'en') + '</div>' +
        (v.vi ? viRow(v.vi) : '') + '</div>';
    }).join('');
    var d = it.d && (it.d.zh || it.d.en || it.d.vi) ? it.d : null;
    var detail = d
      ? '<div class="luna-flip-sec"><div class="luna-flip-h">中文详解</div><div>' + esc(d.zh || '') + '</div></div>' +
        '<div class="luna-flip-sec"><div class="luna-flip-h">Explanation in English</div><div>' + esc(d.en || '') + '</div></div>' +
        '<div class="luna-flip-sec"><div class="luna-flip-h">Giải thích bằng tiếng Việt</div><div lang="vi">' + esc(d.vi || '') + '</div></div>'
      : '<div class="luna-flip-sec luna-flip-fallback"><div class="luna-flip-h">逐句详解</div><div>这条旧内容暂无逐条详解，已先给出三语对照和关键词；可对照朗读，再继续学习。</div></div>';
    return '<div class="luna-flip-card" role="dialog" aria-modal="true" aria-label="英文详解">' +
      '<div class="luna-flip-top"><span class="luna-flip-title">英文翻卡 · English · Tiếng Anh</span>' +
      '<button type="button" class="luna-flip-x" data-luna="flip-close" aria-label="关闭">×</button></div>' +
      '<div class="luna-flip-en"><span class="luna-flip-tag">EN</span><span>' + esc(it.en) + '</span>' + sayBtn(it.en, 'en') + '</div>' +
      '<div class="luna-flip-zh"><span class="luna-flip-tag">中</span><span>' + esc(it.zh) + '</span>' + sayBtn(it.zh, 'zh') + '</div>' +
      (it.p ? '<div class="luna-py luna-flip-py">' + esc(it.p) + '</div>' : '') +
      (it.vi ? '<div class="luna-flip-vi"><span class="luna-flip-tag">VI</span><span class="luna-vi" lang="vi">' + esc(it.vi) + '</span>' + sayBtn(it.vi, 'vi') + '</div>' : '') +
      detail +
      (terms ? '<div class="luna-flip-sec"><div class="luna-flip-h">关键词对照</div><div class="luna-flip-terms">' + terms + '</div></div>' : '') +
      '</div>';
  }
  function openFlip(i) {
    var it = flipReg[i]; if (!it || !rootEl) return;
    closeFlip();
    var mask = document.createElement('div');
    mask.className = 'luna-flip-mask'; mask.id = 'luna-flip-mask';
    mask.setAttribute('data-luna', 'flip-close');
    mask.innerHTML = flipItemHtml(it);
    rootEl.appendChild(mask);
    state.flip = i;
    var x = mask.querySelector('.luna-flip-x'); if (x) x.focus();
  }
  function closeFlip() {
    var m = document.getElementById('luna-flip-mask');
    if (m && m.parentNode) m.parentNode.removeChild(m);
    state.flip = null;
  }

  /* ---------- 工具条 ---------- */
  function toolsHtml() {
    return '<div class="luna-tools">' +
      '<button type="button" class="luna-chip' + (disp.py ? ' on' : '') + '" data-luna="toggle" data-k="py">拼音</button>' +
      '<button type="button" class="luna-chip' + (disp.vi ? ' on' : '') + '" data-luna="toggle" data-k="vi">Tiếng Việt</button>' +
      '<button type="button" class="luna-chip" data-luna="lock" title="退出 Luna">锁上</button>' +
      '</div>';
  }

  /* ---------- 密码门 ---------- */
  function gateHtml() {
    return '<div class="luna-gate"><div class="luna-gate-card">' +
      '<div class="luna-title">Luna</div>' +
      '<div class="luna-sub">物流 · 海关 · 采购 ｜ 输入密码进入私人学习区</div>' +
      '<input type="password" id="luna-pass-input" class="luna-pass" placeholder="输入密码" autocomplete="off" aria-label="密码">' +
      '<button type="button" class="luna-btn primary" data-luna="unlock">进入</button>' +
      '<div class="luna-gate-err" id="luna-gate-err"></div>' +
      '</div></div>';
  }

  /* ---------- 首页（行业） ---------- */
  function homeHtml() {
    var all = inds();
    var cards = all.map(function (ind) {
      var n = indDoneCount(ind), tot = (ind.units || []).length;
      var pct = tot ? Math.round(n / tot * 100) : 0;
      return '<button type="button" class="luna-ind" data-luna="industry" data-id="' + esc(ind.id) + '">' +
        '<div class="luna-ind-top"><span class="luna-ind-zh">' + esc(ind.zh) + '</span><span class="luna-ind-en">' + esc(ind.en) + '</span></div>' +
        '<div class="luna-ind-vi">' + esc(ind.vi) + '</div>' +
        '<div class="luna-ind-tag">' + esc(ind.tagline && ind.tagline.zh || '') + '</div>' +
        '<div class="luna-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="luna-ind-foot">已学 ' + n + ' / ' + tot + ' 单元 · 共 ' + (tot * 5) + ' 步</div>' +
        '</button>';
    }).join('');
    return '<div class="luna-head">' +
      '<div class="luna-sub">总进度：已学 ' + totalDone() + ' / ' + totalUnits() + ' 单元 · 点英文句子可翻卡看三语详解 · 支持中文 / 英文 / 越南语朗读</div>' +
      toolsHtml() + '</div>' +
      '<div class="luna-inds">' + cards + '</div>';
  }

  /* ---------- 单元列表 ---------- */
  function industryHtml(ind) {
    var tot = (ind.units || []).length;
    var cards = (ind.units || []).map(function (u, idx) {
      var n = unitDoneCount(u.id);
      var d = doneMap()[u.id] || {};
      var dots = STEPS.map(function (s) { return '<i class="' + (d[s.k] ? 'on' : '') + '"></i>'; }).join('');
      return '<button type="button" class="luna-unit" data-luna="unit" data-id="' + esc(u.id) + '">' +
        '<div class="luna-unit-top"><span class="luna-unit-no">' + (idx + 1 < 10 ? '0' : '') + (idx + 1) + '</span>' +
        '<span class="luna-unit-zh">' + esc(u.zh) + '</span></div>' +
        '<div class="luna-unit-en">' + esc(u.en) + '</div>' +
        '<div class="luna-unit-vi">' + esc(u.vi) + '</div>' +
        '<div class="luna-unit-foot"><span class="luna-dots">' + dots + '</span><span>' + n + '/5</span></div>' +
        '</button>';
    }).join('');
    return '<div class="luna-head">' +
      '<button type="button" class="luna-back" data-luna="back-home">← 返回</button>' +
      '<div class="luna-head-mid"><div class="luna-title">' + esc(ind.zh) + ' · ' + esc(ind.en) + '</div>' +
      '<div class="luna-sub">' + esc(ind.tagline && ind.tagline.zh || '') + '</div>' +
      '<div class="luna-sub">共 ' + tot + ' 单元 · ' + (tot * 5) + ' 个学习步 · 建议每天 1–2 步，可学 1 个月以上</div></div>' +
      '<button type="button" class="luna-btn" data-luna="glossary">术语速查</button>' +
      toolsHtml() + '</div>' +
      '<div class="luna-units">' + cards + '</div>';
  }

  /* ---------- 速查词表 ---------- */
  function glossList(ind) {
    var seen = {}, list = [];
    (ind.units || []).forEach(function (u) {
      (u.vocab || []).forEach(function (v) {
        if (v.zh && !seen[v.zh]) { seen[v.zh] = 1; list.push(v); }
      });
    });
    return list;
  }
  function glossaryRows(list, q) {
    q = String(q || '').trim().toLowerCase();
    var rows = list.filter(function (v) {
      return !q || [v.zh, v.p, v.en, v.vi].some(function (s) { return String(s || '').toLowerCase().indexOf(q) >= 0; });
    });
    if (!rows.length) return '<div class="luna-empty">没有找到匹配的术语</div>';
    return rows.map(function (v) {
      return '<div class="luna-gitem">' +
        '<div class="luna-zh-row"><b class="luna-zh">' + esc(v.zh) + '</b>' + sayBtn(v.zh, 'zh') + '</div>' +
        (v.p ? '<div class="luna-py">' + esc(v.p) + '</div>' : '') +
        enRow({ en: v.en, zh: v.zh, p: v.p || '', vi: v.vi || '', d: v.d || null }) +
        viRow(v.vi) +
        '</div>';
    }).join('');
  }
  function glossaryHtml(ind) {
    var list = glossList(ind);
    return '<div class="luna-head">' +
      '<button type="button" class="luna-back" data-luna="back-industry">← ' + esc(ind.zh) + '</button>' +
      '<div class="luna-head-mid"><div class="luna-title">术语速查 · ' + esc(ind.zh) + '</div>' +
      '<div class="luna-sub">共 ' + list.length + ' 个术语，可搜中文 / 英文 / 越南语 · 点英文可翻卡</div></div>' +
      toolsHtml() + '</div>' +
      '<input type="search" id="luna-gsearch" class="luna-gsearch" placeholder="搜索：仓库 / warehouse / kho" value="' + esc(state.gq) + '">' +
      '<div id="luna-glist" class="luna-glist">' + glossaryRows(list, state.gq) + '</div>';
  }

  /* ---------- 题目：选择 / 填空 / 配对 ---------- */
  function optVi(o) { return o.vi ? '<span class="luna-opt-vi luna-vi" lang="vi">' + esc(o.vi) + '</span>' : ''; }
  function choiceHtml(q, qi, kind) {
    var store = kind === 'rans' ? state.rans : state.ans;
    var chosen = store[qi];
    var answered = chosen !== undefined;
    var opts = q.options.map(function (o, oi) {
      var cls = 'luna-opt';
      if (answered) {
        if (oi === q.answer) cls += ' ok';
        if (oi === chosen && oi !== q.answer) cls += ' bad';
      }
      return '<button type="button" class="' + cls + '" data-luna="' + (kind === 'rans' ? 'ropt' : 'opt') + '" data-qi="' + qi + '" data-oi="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="luna-opt-zh">' + esc(o.zh) + '</span>' +
        '<span class="luna-opt-en">' + esc(o.en) + '</span>' +
        optVi(o) +
        '</button>';
    }).join('');
    var fb = '';
    if (answered) {
      fb = '<div class="luna-fb ' + (chosen === q.answer ? 'ok' : 'bad') + '">' +
        (chosen === q.answer ? '答对了' : '不对，正确答案：' + esc(q.options[q.answer].zh) + ' / ' + esc(q.options[q.answer].en)) +
        '</div>';
    }
    return '<div class="luna-q">' +
      '<div class="luna-q-title"><span class="luna-q-no">' + (qi + 1) + '</span>' +
      '<span class="luna-zh">' + esc(q.q.zh) + '</span></div>' +
      '<div class="luna-q-en luna-en">' + esc(q.q.en) + '</div>' +
      '<div class="luna-q-vi luna-vi" lang="vi">' + esc(q.q.vi || '') + '</div>' +
      '<div class="luna-opts">' + opts + '</div>' + fb + '</div>';
  }

  function fillHtml(q, qi, kind) {
    var store = kind === 'rans' ? state.rans : state.ans;
    var chosen = store[qi];
    var answered = chosen !== undefined;
    var sent = esc(q.sentence || '').replace(/_{2,}/g, '<span class="luna-blank">___</span>');
    var opts = q.options.map(function (o, oi) {
      var cls = 'luna-opt';
      if (answered) {
        if (oi === q.answer) cls += ' ok';
        if (oi === chosen && oi !== q.answer) cls += ' bad';
      }
      return '<button type="button" class="' + cls + '" data-luna="' + (kind === 'rans' ? 'ropt' : 'opt') + '" data-qi="' + qi + '" data-oi="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="luna-opt-zh">' + esc(o.zh) + '</span>' +
        '<span class="luna-opt-en">' + esc(o.en) + '</span>' +
        optVi(o) +
        '</button>';
    }).join('');
    var fb = '';
    if (answered) {
      fb = '<div class="luna-fb ' + (chosen === q.answer ? 'ok' : 'bad') + '">' +
        (chosen === q.answer ? '答对了' : '不对，正确答案：' + esc(q.options[q.answer].zh) + ' / ' + esc(q.options[q.answer].en)) +
        '</div>';
    }
    return '<div class="luna-q luna-q-fill">' +
      '<div class="luna-q-title"><span class="luna-q-no">' + (qi + 1) + '</span>' +
      '<span class="luna-zh">' + esc(q.q.zh) + '</span><span class="luna-badge">填空</span></div>' +
      '<div class="luna-q-en luna-en">' + esc(q.q.en) + '</div>' +
      '<div class="luna-q-vi luna-vi" lang="vi">' + esc(q.q.vi || '') + '</div>' +
      '<div class="luna-fill-sent">' + sent + '</div>' +
      '<div class="luna-opts">' + opts + '</div>' + fb + '</div>';
  }

  function shuffleIdx(n) {
    var a = [], i, k, j, t;
    for (i = 0; i < n; i++) a.push(i);
    for (k = n - 1; k > 0; k--) { j = Math.floor(Math.random() * (k + 1)); t = a[k]; a[k] = a[j]; a[j] = t; }
    return a;
  }

  function matchHtml(q, qi) {
    var pairs = q.pairs || [];
    var order = state.mOrder[qi];
    if (!order) { order = shuffleIdx(pairs.length); state.mOrder[qi] = order; }
    var matched = state.matched[qi] || [];
    var done = matched.length === pairs.length;
    var sel = state.mSel && state.mSel.qi === qi ? state.mSel.i : null;
    var left = pairs.map(function (p, i) {
      var cls = 'luna-mbtn luna-ml' + (matched.indexOf(i) >= 0 ? ' ok' : '') + (sel === i ? ' sel' : '');
      return '<button type="button" class="' + cls + '" data-luna="matchL" data-qi="' + qi + '" data-i="' + i + '"' + (matched.indexOf(i) >= 0 ? ' disabled' : '') + '>' +
        '<span class="luna-opt-zh">' + esc(p.zh) + '</span>' +
        (p.p ? '<span class="luna-opt-py">' + esc(p.p) + '</span>' : '') +
        '</button>';
    }).join('');
    var right = order.map(function (pi, j) {
      var p = pairs[pi];
      var cls = 'luna-mbtn luna-mr' + (matched.indexOf(pi) >= 0 ? ' ok' : '');
      return '<button type="button" class="' + cls + '" data-luna="matchR" data-qi="' + qi + '" data-j="' + j + '"' + (matched.indexOf(pi) >= 0 ? ' disabled' : '') + '>' +
        '<span class="luna-opt-en">' + esc(p.en) + '</span></button>';
    }).join('');
    var err = state.mErr && state.mErr.qi === qi ? '<div class="luna-fb bad">配对错误，再试一次</div>' : '';
    var tip = done ? '<div class="luna-fb ok">配对完成 ✓</div>' : '';
    return '<div class="luna-q luna-q-match">' +
      '<div class="luna-q-title"><span class="luna-q-no">' + (qi + 1) + '</span>' +
      '<span class="luna-zh">' + esc(q.q.zh) + '</span><span class="luna-badge">配对</span></div>' +
      '<div class="luna-q-en luna-en">' + esc(q.q.en) + '</div>' +
      '<div class="luna-q-vi luna-vi" lang="vi">' + esc(q.q.vi || '') + '</div>' +
      '<div class="luna-match"><div class="luna-mcol">' + left + '</div><div class="luna-mcol">' + right + '</div></div>' +
      tip + err + '</div>';
  }

  function questionHtml(q, qi, kind) {
    if (q.type === 'fill') return fillHtml(q, qi, kind);
    if (q.type === 'match') return matchHtml(q, qi, kind);
    return choiceHtml(q, qi, kind);
  }

  /* ---------- 五步内容 ---------- */
  function vocabHtml(u) {
    return '<div class="luna-tipbar">点英文单词或例句 → 翻卡看中文 / 英文 / 越南语三语详解；▶ 可朗读中文、英文、越南语。</div>' +
      '<div class="luna-vocab">' + (u.vocab || []).map(function (v) {
      var ex = '';
      if (v.ex && v.ex.zh) {
        ex = '<div class="luna-ex">' +
          '<div class="luna-zh-row"><span class="luna-ex-zh">' + esc(v.ex.zh) + '</span>' + sayBtn(v.ex.zh, 'zh') + '</div>' +
          (v.ex.p ? '<div class="luna-py">' + esc(v.ex.p) + '</div>' : '') +
          (v.ex.en ? enRow({ en: v.ex.en, zh: v.ex.zh, p: v.ex.p || '', vi: v.ex.vi || '', d: v.d || null }) : '') +
          viRow(v.ex.vi) +
          '</div>';
      }
      return '<div class="luna-card">' +
        '<div class="luna-zh-row"><b class="luna-zh">' + esc(v.zh) + '</b>' + sayBtn(v.zh, 'zh') + '</div>' +
        (v.p ? '<div class="luna-py">' + esc(v.p) + '</div>' : '') +
        enRow({ en: v.en, zh: v.zh, p: v.p || '', vi: v.vi || '', d: v.d || null }) +
        viRow(v.vi) +
        ex + '</div>';
    }).join('') + '</div>';
  }

  function patternsHtml(u) {
    return '<div class="luna-tipbar">常用句型 · 点英文翻卡看三语详解（中文解释 / English / Tiếng Việt）。</div>' +
      (u.patterns || []).map(function (p, i) {
        return '<div class="luna-card luna-line">' +
          '<div class="luna-zh-row"><span class="luna-line-no">' + (i + 1) + '</span><b class="luna-zh">' + esc(p.zh) + '</b>' + sayBtn(p.zh, 'zh') + '</div>' +
          (p.p ? '<div class="luna-py">' + esc(p.p) + '</div>' : '') +
          enRow({ en: p.en, zh: p.zh, p: p.p || '', vi: p.vi || '', d: p.d || null }) +
          viRow(p.vi) +
          '</div>';
      }).join('');
  }

  function dialogueHtml(u) {
    var d = u.dialogue || {};
    var sc = d.scene || {};
    var rows = (d.lines || []).map(function (l) {
      return '<div class="luna-dlg-row ' + (l.who === 'A' ? 'who-a' : 'who-b') + '">' +
        '<span class="luna-who">' + esc(l.who || '') + '</span>' +
        '<div class="luna-dlg-body">' +
          '<div class="luna-zh-row"><span class="luna-zh">' + esc(l.zh) + '</span>' + sayBtn(l.zh, 'zh') + '</div>' +
          (l.p ? '<div class="luna-py">' + esc(l.p) + '</div>' : '') +
          enRow({ en: l.en, zh: l.zh, p: l.p || '', vi: l.vi || '', d: l.d || null }) +
          viRow(l.vi) +
        '</div></div>';
    }).join('');
    return '<div class="luna-tipbar">情景对话 · 点英文翻卡看详解；▶ 分别朗读中文、英文、越南语。</div>' +
      '<div class="luna-scene"><span class="luna-zh">' + esc(sc.zh || '') + '</span>' +
      (sc.en ? enRow({ en: sc.en, zh: sc.zh || '', p: '', vi: sc.vi || '', d: null }) : '') +
      viRow(sc.vi) + '</div>' +
      '<div class="luna-dlg">' + rows + '</div>';
  }

  function readingHtml(u) {
    var r = u.reading || {};
    var t = r.title || {};
    var paras = (r.paragraphs || []).map(function (p) {
      return '<div class="luna-card luna-para">' +
        '<div class="luna-zh-row"><span class="luna-zh">' + esc(p.zh) + '</span>' + sayBtn(p.zh, 'zh') + '</div>' +
        (p.p ? '<div class="luna-py">' + esc(p.p) + '</div>' : '') +
        enRow({ en: p.en, zh: p.zh, p: p.p || '', vi: p.vi || '', d: p.d || null }) +
        viRow(p.vi) +
        '</div>';
    }).join('');
    var qs = (r.quiz || []).map(function (q, qi) { return questionHtml(q, qi, 'rans'); }).join('');
    return '<div class="luna-tipbar">行业阅读 · 点英文段落翻卡看逐段详解。</div>' +
      '<div class="luna-read-head">' +
      '<div class="luna-zh-row"><b class="luna-zh">' + esc(t.zh || '') + '</b>' + sayBtn(t.zh || '', 'zh') + '</div>' +
      (t.en ? enRow({ en: t.en, zh: t.zh || '', p: '', vi: t.vi || '', d: null }) : '') +
      viRow(t.vi) +
      '</div>' + paras +
      '<div class="luna-subhead">阅读理解</div>' + qs;
  }

  function quizHtml(u) {
    var qs = u.quiz || [];
    var answered = 0, correct = 0;
    qs.forEach(function (q, qi) {
      if (state.ans[qi] !== undefined) {
        answered++;
        if (q.type === 'match' || state.ans[qi] === q.answer) correct++;
      }
    });
    var head = '';
    if (answered === qs.length) {
      head = '<div class="luna-score">得分：' + correct + ' / ' + qs.length +
        (correct === qs.length ? ' · 全部正确' : ' · 可以再练一次') +
        ' <button type="button" class="luna-btn" data-luna="quiz-reset">重新做</button></div>';
    }
    return head + qs.map(function (q, qi) { return questionHtml(q, qi, 'ans'); }).join('');
  }

  function tipsHtml(u) {
    if (!u.tips || !u.tips.length) return '';
    return '<details class="luna-tips"><summary>行业贴士 · Tips · Mẹo（' + u.tips.length + '）</summary>' +
      u.tips.map(function (t) {
        return '<div class="luna-tip">' +
          '<div class="luna-zh-row"><span class="luna-zh">' + esc(t.zh) + '</span>' + sayBtn(t.zh, 'zh') + '</div>' +
          (t.en ? enRow({ en: t.en, zh: t.zh || '', p: '', vi: t.vi || '', d: null }) : '') +
          viRow(t.vi) +
          '</div>';
      }).join('') + '</details>';
  }

  function insightHtml(u) {
    var ins = u.insight;
    if (!ins || !ins.zh) return '';
    return '<div class="luna-insight">' +
      '<div class="luna-insight-h">行业洞察 · Industry Insight · Góc nhìn ngành</div>' +
      '<div class="luna-zh-row"><span class="luna-zh">' + esc(ins.zh) + '</span>' + sayBtn(ins.zh, 'zh') + '</div>' +
      (ins.en ? enRow({ en: ins.en, zh: ins.zh, p: '', vi: ins.vi || '', d: null }) : '') +
      viRow(ins.vi) +
      '</div>';
  }

  /* ---------- 单元内页 ---------- */
  function unitHtml(hit) {
    var u = hit.unit, ind = hit.ind;
    var d = doneMap()[u.id] || {};
    var tabs = STEPS.map(function (s, i) {
      return '<button type="button" class="luna-step' + (state.step === s.k ? ' on' : '') + (d[s.k] ? ' done' : '') +
        '" data-luna="step" data-step="' + s.k + '"><span class="luna-step-no">' + (i + 1) + '</span>' +
        '<span class="luna-step-zh">' + s.zh + '</span></button>';
    }).join('');
    var body = '';
    if (state.step === 'vocab') body = vocabHtml(u);
    else if (state.step === 'patterns') body = patternsHtml(u);
    else if (state.step === 'dialogue') body = dialogueHtml(u);
    else if (state.step === 'reading') body = readingHtml(u);
    else body = quizHtml(u);

    var done = !!d[state.step];
    return '<div class="luna-head">' +
      '<button type="button" class="luna-back" data-luna="back-industry">← ' + esc(ind.zh) + '</button>' +
      '<div class="luna-head-mid"><div class="luna-title">' + esc(u.zh) + '</div>' +
      '<div class="luna-sub">' + esc(u.en) + ' · <span lang="vi">' + esc(u.vi) + '</span></div></div>' +
      toolsHtml() + '</div>' +
      (u.intro ? '<div class="luna-intro"><span class="luna-zh">' + esc(u.intro.zh) + '</span>' +
        (u.intro.en ? enRow({ en: u.intro.en, zh: u.intro.zh, p: '', vi: u.intro.vi || '', d: null }) : '') +
        viRow(u.intro.vi) + '</div>' : '') +
      tipsHtml(u) +
      '<div class="luna-steps">' + tabs + '</div>' +
      '<div class="luna-body">' + body + '</div>' +
      insightHtml(u) +
      '<div class="luna-foot">' +
        '<button type="button" class="luna-btn' + (done ? ' done' : ' primary') + '" data-luna="done-step">' + (done ? '✓ 这一步已学完' : '学完这一步 ✓') + '</button>' +
        '<button type="button" class="luna-btn" data-luna="next-step">下一步 →</button>' +
      '</div>';
  }

  /* ---------- 状态重置 ---------- */
  function resetQuiz() {
    state.ans = {}; state.matched = {}; state.mOrder = {};
    state.mSel = null; state.mErr = null; state.rans = {};
  }

  /* ---------- 渲染 ---------- */
  function render() {
    if (!rootEl) rootEl = document.getElementById('luna-root');
    if (!rootEl) return;
    if (!unlocked()) state.view = 'gate';
    if (state.view === 'gate' && unlocked()) state.view = 'home';
    closeFlip();
    flipReg = []; curInd = null; curUnit = null;
    var html = '';
    if (state.view === 'gate') html = gateHtml();
    else if (state.view === 'home') html = homeHtml();
    else if (state.view === 'industry') {
      var ind = findInd(state.indId);
      if (ind) { curInd = ind; html = industryHtml(ind); } else html = homeHtml();
    } else if (state.view === 'glossary') {
      var ind2 = findInd(state.indId);
      if (ind2) { curInd = ind2; html = glossaryHtml(ind2); } else html = homeHtml();
    } else if (state.view === 'unit') {
      var hit = findUnit(state.unitId);
      if (hit) { curInd = hit.ind; curUnit = hit.unit; html = unitHtml(hit); } else html = homeHtml();
    }
    rootEl.innerHTML = html;
    applyDisp();
  }

  /* ---------- 交互 ---------- */
  function tryUnlock() {
    var inp = document.getElementById('luna-pass-input');
    var val = inp ? inp.value : '';
    if (val === PASS) {
      try { sessionStorage.setItem(K_PASS, '1'); } catch (e) {}
      state.view = 'home';
      render();
    } else {
      var err = document.getElementById('luna-gate-err');
      if (err) err.textContent = '密码不对，请再试一次';
      if (inp) { inp.value = ''; inp.focus(); }
    }
  }

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('[data-luna]') : null;
    if (!b) return;
    var act = b.getAttribute('data-luna');
    if (act === 'unlock') { tryUnlock(); return; }
    if (act === 'say') { say(b.getAttribute('data-text'), b.getAttribute('data-lang')); return; }
    if (act === 'flip') { openFlip(+b.getAttribute('data-fi')); return; }
    if (act === 'flip-close') {
      if (b.classList && b.classList.contains('luna-flip-mask') && e.target !== b) return;
      closeFlip(); return;
    }
    if (act === 'toggle') {
      var k = b.getAttribute('data-k');
      if (k === 'py' || k === 'vi') { disp[k] = !disp[k]; saveDisp(); }
      render(); return;
    }
    if (act === 'lock') {
      try { sessionStorage.removeItem(K_PASS); } catch (e) {}
      state.view = 'gate'; resetQuiz();
      render(); return;
    }
    if (act === 'industry') {
      state.indId = b.getAttribute('data-id'); state.view = 'industry'; state.gq = ''; render(); return;
    }
    if (act === 'unit') {
      state.unitId = b.getAttribute('data-id'); state.step = 'vocab';
      resetQuiz(); state.view = 'unit'; render(); return;
    }
    if (act === 'back-home') { state.view = 'home'; resetQuiz(); render(); return; }
    if (act === 'back-industry') {
      state.view = 'industry'; resetQuiz();
      var hit = findUnit(state.unitId); if (hit) state.indId = hit.ind.id;
      render(); return;
    }
    if (act === 'glossary') {
      state.view = 'glossary'; state.gq = '';
      if (!state.indId) { var h0 = findUnit(state.unitId); if (h0) state.indId = h0.ind.id; }
      render(); return;
    }
    if (act === 'step') {
      state.step = b.getAttribute('data-step');
      if (state.step === 'quiz') resetQuiz();
      if (state.step === 'reading') { state.rans = {}; state.matched = {}; state.mOrder = {}; state.mSel = null; state.mErr = null; }
      render(); return;
    }
    if (act === 'done-step') {
      if (state.unitId) markDone(state.unitId, state.step);
      render(); return;
    }
    if (act === 'next-step') {
      var idx = -1;
      STEPS.forEach(function (s, i) { if (s.k === state.step) idx = i; });
      if (idx >= 0 && idx < STEPS.length - 1) {
        state.step = STEPS[idx + 1].k;
        if (state.step === 'quiz') resetQuiz();
        if (state.step === 'reading') { state.rans = {}; state.matched = {}; state.mOrder = {}; state.mSel = null; state.mErr = null; }
        render();
      } else {
        state.view = 'industry'; resetQuiz(); render();
      }
      return;
    }
    if (act === 'opt' || act === 'ropt') {
      var qi = +b.getAttribute('data-qi'), oi = +b.getAttribute('data-oi');
      var store = act === 'ropt' ? state.rans : state.ans;
      if (store[qi] === undefined) { store[qi] = oi; render(); }
      return;
    }
    if (act === 'matchL') {
      var qiL = +b.getAttribute('data-qi'), iL = +b.getAttribute('data-i');
      if ((state.matched[qiL] || []).indexOf(iL) >= 0) return;
      state.mSel = { qi: qiL, i: iL }; state.mErr = null; render(); return;
    }
    if (act === 'matchR') {
      var qiR = +b.getAttribute('data-qi'), jR = +b.getAttribute('data-j');
      var order = state.mOrder[qiR]; if (!order) return;
      var pair = order[jR];
      var m = state.matched[qiR] || [];
      if (m.indexOf(pair) >= 0) return;
      if (!state.mSel || state.mSel.qi !== qiR) { state.mErr = null; render(); return; }
      if (state.mSel.i === pair) {
        m.push(pair); state.matched[qiR] = m; state.mSel = null; state.mErr = null;
        var hitR = findUnit(state.unitId);
        var qq = hitR && (hitR.unit.quiz || [])[qiR];
        if (qq && m.length === (qq.pairs || []).length) state.ans[qiR] = 1;
      } else {
        state.mErr = { qi: qiR, j: jR }; state.mSel = null;
      }
      render(); return;
    }
    if (act === 'quiz-reset') { resetQuiz(); render(); return; }
  }

  function onKey(e) {
    if (e.key === 'Escape' && state.flip !== null) { closeFlip(); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'luna-pass-input') { e.preventDefault(); tryUnlock(); }
  }

  function onInput(e) {
    if (e.target && e.target.id === 'luna-gsearch') {
      state.gq = e.target.value;
      var ind = findInd(state.indId);
      var box = document.getElementById('luna-glist');
      if (ind && box) box.innerHTML = glossaryRows(glossList(ind), state.gq);
    }
  }

  /* ---------- Luna 页头：动态背景 + 壁纸小屋 ---------- */
  function initHero() {
    var hero = document.getElementById('luna-hero');
    if (!hero || hero.getAttribute('data-ready') === '1') return;
    hero.setAttribute('data-ready', '1');
    var bg = document.getElementById('luna-hero-bg');
    var deck = document.getElementById('luna-hero-deck');
    var slides = hero.querySelectorAll('.luna-hero-slide');
    var dots = hero.querySelectorAll('.luna-hero-dot');
    var mascot = hero.querySelector('.luna-hero-mascot-vid');
    var cur = 0, timer = null, inView = false;
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

    function show(n) {
      if (!slides.length) return;
      cur = ((n % slides.length) + slides.length) % slides.length;
      for (var i = 0; i < slides.length; i++) slides[i].classList.toggle('on', i === cur);
      for (var k = 0; k < dots.length; k++) {
        dots[k].classList.toggle('on', k === cur);
        dots[k].setAttribute('aria-current', k === cur ? 'true' : 'false');
      }
    }
    function playVid(v) {
      if (!v || reduce) return;
      try { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    }
    function pauseVid(v) { try { if (v && !v.paused) v.pause(); } catch (e) {} }
    function start() {
      if (reduce || timer || slides.length < 2) return;
      timer = setInterval(function () { show(cur + 1); }, 4200);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function sync() {
      var active = inView && !document.hidden;
      if (active) { playVid(bg); playVid(mascot); start(); }
      else { pauseVid(bg); pauseVid(mascot); stop(); }
    }
    if (deck) {
      deck.addEventListener('click', function (e) {
        var d = e.target && e.target.closest ? e.target.closest('.luna-hero-dot') : null;
        if (d) show(parseInt(d.getAttribute('data-luna-hero-dot'), 10) || 0);
        else show(cur + 1);
        if (timer) { stop(); start(); }
      });
    }
    if ('IntersectionObserver' in window) {
      try {
        var io = new IntersectionObserver(function (ents) {
          inView = !!(ents && ents[0] && ents[0].isIntersecting);
          sync();
        }, { threshold: 0.05 });
        io.observe(hero);
      } catch (e) { inView = hero.offsetParent !== null; sync(); }
    } else {
      inView = hero.offsetParent !== null; sync();
    }
    document.addEventListener('visibilitychange', sync);
    show(0);
  }

  function bind() {
    if (bound) return;
    rootEl = document.getElementById('luna-root');
    if (!rootEl) return;
    rootEl.addEventListener('click', onClick);
    rootEl.addEventListener('keydown', onKey);
    rootEl.addEventListener('input', onInput);
    bound = true;
  }

  function init() { loadDisp(); bind(); initHero(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.LUNA_APP = {
    render: function () { bind(); render(); },
    say: say, openFlip: openFlip, closeFlip: closeFlip, initHero: initHero,
    getFlip: function (i) { return flipReg[i]; },
    flipCount: function () { return flipReg.length; },
    state: state, disp: disp
  };
})();
