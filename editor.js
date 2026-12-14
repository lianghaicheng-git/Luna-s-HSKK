/* 中文加油站 · 内容编辑器
   纯前端：读现有数据 → 表单编辑 → 自动拼音 → GitHub API 一键发布
   数据仍输出为 window.HSK_LESSONS / window.HSKK，网站原样兼容。 */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var CATS = {
    culture: { zh: '传统知识', vi: 'Kiến thức truyền thống' },
    festival: { zh: '节日节气', vi: 'Lễ hội – tiết khí' },
    history: { zh: '历史文化', vi: 'Lịch sử – văn hóa' },
    idiom: { zh: '成语典故', vi: 'Thành ngữ điển cố' },
    myth: { zh: '神话故事', vi: 'Thần thoại' },
    story: { zh: '日常故事', vi: 'Câu chuyện đời thường' },
    prose: { zh: '散文文学', vi: 'Tản văn văn học' }
  };
  var IMGS = ['cny', 'day', 'festivals', 'gugong', 'history1', 'history2', 'idiom1', 'idiom2',
    'idiom3', 'inventions', 'jieqi', 'midautumn', 'myth1', 'myth2', 'myth3', 'silkroad',
    'tea', 'wall', 'weekend', 'cityvillage'];

  var S = {
    lessons: [],
    hskk: { levels: {}, sections: [] },
    lessonIdx: -1,
    secIdx: -1,
    previews: {}
  };

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function toast(msg, bad) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = 'toast'; }, bad ? 5200 : 2600);
  }
  function setPath(obj, path, val) {
    var parts = path.split('.'), o = obj, i;
    for (i = 0; i < parts.length - 1; i++) { o[parts[i]] = o[parts[i]] || {}; o = o[parts[i]]; }
    o[parts[parts.length - 1]] = val;
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? '' : o[k]; }, obj) || '';
  }
  function trimObj(o) {
    if (!o || typeof o !== 'object') return o;
    var keys = Object.keys(o), out = {}, empty = true;
    keys.forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string') v = v.trim();
      if (v !== '' && v != null) { out[k] = v; empty = false; }
    });
    return empty ? null : out;
  }

  /* ---------- 草稿 ---------- */
  var draftTimer;
  function saveDraftSoon() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 500);
  }
  function saveDraft() {
    try {
      localStorage.setItem('hsk_editor_draft', JSON.stringify({
        lessons: S.lessons, hskk: S.hskk, at: Date.now()
      }));
    } catch (e) { /* 空间不足就忽略 */ }
  }

  /* ---------- 拼音 ---------- */
  function makePinyin(text) {
    if (!text || !window.pinyinPro) return '';
    try {
      var r = window.pinyinPro.pinyin(text, { toneType: 'symbol', type: 'string' });
      r = r.replace(/(\d)\s+(?=\d)/g, '$1')
        .replace(/\s+([，。！？；：、”’）】》」』!?,;:.])/g, '$1')
        .replace(/([“‘（【《「『])\s+/g, '$1')
        .replace(/([：:，,。！？!?；;])\s+([“‘「『（(])/g, '$1$2')
        .replace(/([”’」』）)])\s+/g, '$1')
        .replace(/[ \t]+/g, ' ');
      r = r.replace(/(^|[。！？；!?;]\s*)([a-zà-ÿ])/g, function (m, p, c) { return p + c.toUpperCase(); });
      r = r.replace(/([“‘「『])([a-zà-ÿ])/g, function (m, q, c) { return q + c.toUpperCase(); });
      return r.trim();
    } catch (e) { return ''; }
  }

  /* ---------- 拆分 ---------- */
  function splitText(text, mode, vi) {
    if (!text) return [];
    if (mode === 'para') {
      return text.split(/\n\s*\n/)
        .map(function (s) { return s.replace(/\s*\n\s*/g, ' ').trim(); })
        .filter(Boolean);
    }
    var flat = text.replace(/\s*\n\s*/g, ' ');
    var re = vi ? /[^。！？；.!?;]+[。！？；.!?;]?/g : /[^。！？；!?;]+[。！？；!?;]?/g;
    var matched = flat.match(re) || [];
    return matched.map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* ---------- 初始化数据 ---------- */
  function loadInitial() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('hsk_editor_draft') || 'null'); } catch (e) { saved = null; }
    if (saved && Array.isArray(saved.lessons) && saved.lessons.length) {
      S.lessons = saved.lessons;
      S.hskk = saved.hskk || clone(window.HSKK || { levels: {}, sections: [] });
      return true;
    }
    S.lessons = clone(window.HSK_LESSONS || []);
    S.hskk = clone(window.HSKK || { levels: {}, sections: [] });
    return false;
  }

  /* ---------- 课文列表 ---------- */
  function renderLessonList() {
    var q = ($('#lesson-search').value || '').trim().toLowerCase();
    var wrap = $('#lesson-list');
    var html = '';
    var shown = 0;
    S.lessons.forEach(function (x, i) {
      var title = (x.title && x.title.zh) || '未命名';
      var id = x.id || '';
      if (q && title.toLowerCase().indexOf(q) < 0 && String(id).toLowerCase().indexOf(q) < 0) return;
      shown++;
      html += '<div class="item' + (i === S.lessonIdx ? ' on' : '') + '" data-li="' + i + '">' +
        '<span class="t">' + esc(title) + '</span><span class="b">' + esc(id) + '</span></div>';
    });
    if (!shown) html = '<div class="empty">没有匹配的课文</div>';
    wrap.innerHTML = html;
    $('#lesson-count').textContent = '共 ' + S.lessons.length + ' 篇';
  }

  function currentLesson() { return S.lessons[S.lessonIdx]; }
  function lessonArr(x) {
    if (!x) return [];
    if (Array.isArray(x.paragraphs)) return { arr: x.paragraphs, mode: 'para' };
    if (Array.isArray(x.lines)) return { arr: x.lines, mode: 'line' };
    x.lines = []; return { arr: x.lines, mode: 'line' };
  }

  /* ---------- 课文编辑器 ---------- */
  function renderLessonEditor() {
    var box = $('#lesson-editor');
    var x = currentLesson();
    if (!x) {
      box.innerHTML = '<div class="empty">左边选一篇课文，或点「＋」新增</div>';
      return;
    }
    var m = lessonArr(x);
    var isPara = m.mode === 'para';
    var catOpts = Object.keys(CATS).map(function (k) {
      return '<option value="' + k + '"' + (x.cat === k ? ' selected' : '') + '>' + esc(CATS[k].zh) + '</option>';
    }).join('');
    var imgList = IMGS.slice();
    if (x.img && imgList.indexOf(x.img) < 0) imgList.unshift(x.img);
    var imgOpts = imgList.map(function (k) {
      return '<option value="' + k + '"' + (x.img === k ? ' selected' : '') + '>lesson-' + k + '.jpg</option>';
    }).join('');
    var lvOpts = ['1', '2', '3', '4', '5', '6'].map(function (n) {
      return '<option value="' + n + '"' + (String(x.level) === n ? ' selected' : '') + '>HSK ' + n + '</option>';
    }).join('');

    box.innerHTML =
      '<div class="sect"><h3>基本信息 <span class="badge">' + esc(x.id) + '</span></h3>' +
        '<div class="row">' +
          '<div class="field"><label>编号</label><input data-f="id" value="' + esc(x.id) + '"></div>' +
          '<div class="field"><label>难度</label><select data-f="level">' + lvOpts + '</select></div>' +
          '<div class="field"><label>分类</label><select data-f="cat">' + catOpts + '</select></div>' +
          '<div class="field"><label>配图</label><div class="img-row">' +
            '<select data-f="img">' + imgOpts + '</select>' +
            '<button type="button" id="btn-upload-img" class="ghost" title="上传一张本地图片作为这篇的配图">上传</button>' +
          '</div><input type="file" id="file-img" accept="image/*" hidden>' +
          '<div class="hint" id="img-hint">' + (x.img ? 'assets/lesson-' + esc(x.img) + '.jpg' : '') + '</div>' +
          (S.previews[x.id] ? '<img class="img-thumb" src="' + S.previews[x.id] + '" alt="配图预览">' : '') +
          '</div>' +
        '</div>' +
        '<div class="grid2" style="margin-top:.6rem">' +
          '<div class="field"><label>标题（中文）</label><input data-f="title.zh" value="' + esc(getPath(x, 'title.zh')) + '"></div>' +
          '<div class="field"><label>标题（越南语，可空）</label><input data-f="title.vi" value="' + esc(getPath(x, 'title.vi')) + '"></div>' +
          '<div class="field"><label>简介（中文）</label><input data-f="intro.zh" value="' + esc(getPath(x, 'intro.zh')) + '"></div>' +
          '<div class="field"><label>简介（越南语，可空）</label><input data-f="intro.vi" value="' + esc(getPath(x, 'intro.vi')) + '"></div>' +
        '</div>' +
      '</div>' +

      '<div class="sect"><h3>正文 ' +
        '<span class="mode"><button data-mode="para" class="' + (isPara ? 'on' : '') + '">成段（长文）</button>' +
        '<button data-mode="line" class="' + (!isPara ? 'on' : '') + '">逐句（短文）</button></span>' +
      '</h3>' +
        '<div class="grid2">' +
          '<div class="field"><label>中文正文</label><textarea id="bulk-zh" placeholder="' + (isPara
            ? '把整篇文章粘贴到这里，空一行分一段。'
            : '把短文粘贴到这里，会按句号、问号自动分句。') + '"></textarea></div>' +
          '<div class="field"><label>越南语翻译（可空）</label><textarea id="bulk-vi" placeholder="' + (isPara
            ? '越南语按同样的分段粘贴（空一行一段），拆分时自动对应到每段。'
            : '越南语按句子粘贴，拆分时自动对应到每句。') + '"></textarea></div>' +
        '</div>' +
        '<div class="bar" style="margin-top:.5rem;border:0;padding:0">' +
          '<button id="btn-split" class="primary">拆分并生成拼音</button>' +
          '<button id="btn-pinyin">重新生成全部拼音</button>' +
          '<span class="grow"></span><span class="hint" id="row-info"></span>' +
        '</div>' +
        '<div class="rows" id="rows"></div>' +
      '</div>' +

      '<div class="sect"><h3>预览</h3><div class="preview" id="preview"></div></div>' +

      '<div class="bar">' +
        '<button id="btn-dup">复制一篇</button>' +
        '<button id="btn-del" class="danger">删除这篇</button>' +
        '<span class="grow"></span>' +
        '<button id="btn-preview">刷新预览</button>' +
      '</div>';

    renderRows();
    renderPreview();
    bindLessonEditor();
  }

  function renderRows() {
    var x = currentLesson();
    if (!x) return;
    var m = lessonArr(x), arr = m.arr, isPara = m.mode === 'para';
    var rows = $('#rows');
    if (!arr.length) {
      rows.innerHTML = '<div class="hint">还没有内容。把中文粘到「中文正文」，越南语可选填右边，再点「拆分并生成拼音」。</div>';
      $('#row-info').textContent = '';
      return;
    }
    rows.innerHTML = arr.map(function (it, i) {
      return '<div class="prow">' +
        '<div class="head"><span>' + (isPara ? '第 ' + (i + 1) + ' 段' : '第 ' + (i + 1) + ' 句') + '</span>' +
        '<span><button data-act="up" data-i="' + i + '" class="ghost" style="padding:.05rem .4rem">上移</button>' +
        '<button data-act="down" data-i="' + i + '" class="ghost" style="padding:.05rem .4rem">下移</button>' +
        '<button data-act="del" data-i="' + i + '" class="ghost danger" style="padding:.05rem .4rem">删除</button></span></div>' +
        '<div class="mini">' +
          '<div class="dual">' +
            '<textarea data-i="' + i + '" data-k="zh" placeholder="中文">' + esc(it.zh) + '</textarea>' +
            '<textarea data-i="' + i + '" data-k="vi" class="vix" placeholder="越南语（可空）">' + esc(it.vi) + '</textarea>' +
          '</div>' +
          '<textarea data-i="' + i + '" data-k="p" class="py" placeholder="拼音（留空则自动生成）">' + esc(it.p) + '</textarea>' +
        '</div></div>';
    }).join('');
    $('#row-info').textContent = (isPara ? '共 ' + arr.length + ' 段' : '共 ' + arr.length + ' 句');
  }

  function renderPreview() {
    var x = currentLesson();
    if (!x) return;
    var m = lessonArr(x), arr = m.arr;
    var groups = [];
    if (m.mode === 'para') {
      groups = arr.map(function (it) { return [it]; });
    } else {
      for (var i = 0; i < arr.length; i += 4) groups.push(arr.slice(i, i + 4));
    }
    var html = groups.map(function (g) {
      return '<div class="pp"><div class="zh">' + esc(g.map(function (a) { return a.zh || ''; }).join('')) + '</div>' +
        '<div class="py">' + esc(g.map(function (a) { return a.p || ''; }).join(' ')) + '</div>' +
        '<div class="vi">' + esc(g.map(function (a) { return a.vi || ''; }).join(' ')) + '</div></div>';
    }).join('');
    $('#preview').innerHTML = html || '<span class="hint">暂无内容</span>';
  }

  function bindLessonEditor() {
    var box = $('#lesson-editor');

    box.querySelectorAll('[data-f]').forEach(function (el) {
      el.addEventListener('input', function () {
        var x = currentLesson(); if (!x) return;
        if (el.dataset.f === 'cat') {
          x.cat = el.value; x.catZh = CATS[el.value].zh; x.catVi = CATS[el.value].vi;
        } else {
          setPath(x, el.dataset.f, el.value);
        }
        if (el.dataset.f === 'id') {
          var b = box.querySelector('.sect .badge'); if (b) b.textContent = el.value;
          renderLessonList();
        }
        saveDraftSoon();
      });
    });

    box.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = currentLesson(); if (!x) return;
        var want = b.dataset.mode;
        var m = lessonArr(x);
        if ((want === 'para') === (m.mode === 'para')) return;
        var all = m.arr.map(function (it) { return it.zh || ''; });
        var text = want === 'para' ? all.join('\n\n') : all.join('');
        var pieces = splitText(text, want);
        var next = pieces.map(function (zh) { return { zh: zh, p: makePinyin(zh), vi: '' }; });
        if (want === 'para') { x.paragraphs = next; delete x.lines; }
        else { x.lines = next; delete x.paragraphs; }
        saveDraftSoon();
        renderLessonEditor();
      });
    });

    function bindBulk(id, key) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        try { localStorage.setItem(key, el.value); } catch (e) {}
      });
      try {
        var keep = localStorage.getItem(key);
        if (keep) el.value = keep;
      } catch (e) {}
    }
    bindBulk('#bulk-zh', 'hsk_editor_bulk');
    bindBulk('#bulk-vi', 'hsk_editor_bulk_vi');

    var btnSplit = $('#btn-split');
    if (btnSplit) btnSplit.addEventListener('click', function () {
      var x = currentLesson(); if (!x) return;
      var m = lessonArr(x);
      var zhText = ($('#bulk-zh').value || '').trim();
      var viText = ($('#bulk-vi') ? $('#bulk-vi').value || '' : '').trim();
      if (!zhText) { toast('先把中文粘贴到左边的框里', true); return; }
      var zhParts = splitText(zhText, m.mode, false);
      if (!zhParts.length) { toast('没识别到中文内容', true); return; }
      var viParts = viText ? splitText(viText, m.mode, true) : [];
      var next = zhParts.map(function (zh, i) {
        return { zh: zh, p: makePinyin(zh), vi: viParts[i] || '' };
      });
      if (m.mode === 'para') x.paragraphs = next; else x.lines = next;
      saveDraftSoon();
      renderRows();
      renderPreview();
      try {
        localStorage.removeItem('hsk_editor_bulk');
        localStorage.removeItem('hsk_editor_bulk_vi');
      } catch (e) {}
      $('#bulk-zh').value = '';
      if ($('#bulk-vi')) $('#bulk-vi').value = '';
      var unit = m.mode === 'para' ? ' 段' : ' 句';
      if (viText && viParts.length !== zhParts.length) {
        toast('已拆成 ' + zhParts.length + unit + '，越南语是 ' + viParts.length + unit + '：按顺序对应，多出的留空，请检查', true);
      } else {
        toast('已拆成 ' + zhParts.length + unit + '，并生成拼音' + (viText ? '，中越已对应' : ''));
      }
    });

    var btnPy = $('#btn-pinyin');
    if (btnPy) btnPy.addEventListener('click', function () {
      var x = currentLesson(); if (!x) return;
      var m = lessonArr(x);
      m.arr.forEach(function (it) { it.p = makePinyin(it.zh); });
      saveDraftSoon(); renderRows(); renderPreview(); toast('拼音已重新生成');
    });

    box.querySelectorAll('#rows [data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = currentLesson(); if (!x) return;
        var m = lessonArr(x), arr = m.arr, i = +b.dataset.i, act = b.dataset.act;
        if (act === 'del') arr.splice(i, 1);
        else if (act === 'up' && i > 0) arr.splice(i - 1, 0, arr.splice(i, 1)[0]);
        else if (act === 'down' && i < arr.length - 1) arr.splice(i + 1, 0, arr.splice(i, 1)[0]);
        saveDraftSoon(); renderRows(); renderPreview();
      });
    });

    $('#rows').addEventListener('input', function (e) {
      var t = e.target;
      if (!t.dataset || !t.dataset.k) return;
      var x = currentLesson(); if (!x) return;
      var arr = lessonArr(x).arr;
      var it = arr[+t.dataset.i]; if (!it) return;
      it[t.dataset.k] = t.value;
      saveDraftSoon();
    });

    var up = $('#btn-upload-img'), fi = $('#file-img');
    if (up && fi) {
      up.addEventListener('click', function () {
        var c = cfg();
        if (!c.owner || !c.repo || !c.token) {
          openSettings();
          toast('上传图片需要先填发布设置（令牌）', true);
          return;
        }
        fi.click();
      });
      fi.addEventListener('change', function () {
        var f = fi.files && fi.files[0];
        fi.value = '';
        if (f) uploadImage(f);
      });
    }

    var btnPreview = $('#btn-preview');
    if (btnPreview) btnPreview.addEventListener('click', renderPreview);

    var btnDup = $('#btn-dup');
    if (btnDup) btnDup.addEventListener('click', function () {
      var x = currentLesson(); if (!x) return;
      var maxId = S.lessons.reduce(function (m, it) {
        var n = parseInt(String(it.id || '').replace(/\D/g, ''), 10);
        return isNaN(n) ? m : Math.max(m, n);
      }, 0);
      var c = clone(x);
      c.id = 'L' + String(maxId + 1).padStart(2, '0');
      c.title = { zh: (x.title && x.title.zh || '') + '（副本）', vi: (x.title && x.title.vi) || '' };
      S.lessons.push(c);
      S.lessonIdx = S.lessons.length - 1;
      saveDraftSoon(); renderLessonList(); renderLessonEditor();
      toast('已复制为 ' + c.id);
    });

    var btnDel = $('#btn-del');
    if (btnDel) btnDel.addEventListener('click', function () {
      var x = currentLesson(); if (!x) return;
      if (!confirm('确定删除「' + ((x.title && x.title.zh) || x.id) + '」？删除后要点「发布到网站」才会真正生效。')) return;
      S.lessons.splice(S.lessonIdx, 1);
      S.lessonIdx = Math.min(S.lessonIdx, S.lessons.length - 1);
      saveDraftSoon(); renderLessonList(); renderLessonEditor();
    });
  }

  function selectLesson(i) {
    S.lessonIdx = i;
    renderLessonList();
    renderLessonEditor();
    $('#lesson-editor').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function newLesson() {
    var maxId = S.lessons.reduce(function (m, x) {
      var n = parseInt(String(x.id || '').replace(/\D/g, ''), 10);
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    var l = {
      id: 'L' + String(maxId + 1).padStart(2, '0'),
      level: '1', cat: 'story', catZh: CATS.story.zh, catVi: CATS.story.vi,
      img: 'day',
      title: { zh: '新课文', vi: '' },
      intro: { zh: '', vi: '' },
      paragraphs: [{ zh: '', p: '', vi: '' }]
    };
    S.lessons.push(l);
    S.lessonIdx = S.lessons.length - 1;
    try { localStorage.removeItem('hsk_editor_bulk'); localStorage.removeItem('hsk_editor_bulk_vi'); } catch (e) {}
    saveDraft(); renderLessonList(); renderLessonEditor();
    toast('已新增 ' + l.id + '，填好内容后发布');
  }

  /* ---------- 听力 ---------- */
  function renderHskkList() {
    var secs = (S.hskk && S.hskk.sections) || [];
    var lv = (S.hskk && S.hskk.levels) || {};
    var html = '';
    secs.forEach(function (s, i) {
      var lvName = (lv[s.level] && lv[s.level].zh) || s.level || '';
      var title = (s.title && s.title.zh) || '未命名';
      html += '<div class="item' + (i === S.secIdx ? ' on' : '') + '" data-si="' + i + '">' +
        '<span class="b">' + esc(lvName) + '</span>' +
        '<span class="t">' + esc(title) + '</span>' +
        '<span class="b">' + ((s.items || []).length) + '</span></div>';
    });
    if (!html) html = '<div class="empty">没有板块</div>';
    $('#hskk-list').innerHTML = html;
  }

  function renderHskkEditor() {
    var box = $('#hskk-editor');
    var secs = (S.hskk && S.hskk.sections) || [];
    var s = secs[S.secIdx];
    if (!s) { box.innerHTML = '<div class="empty">左边选一个听力板块</div>'; return; }
    var lv = (S.hskk.levels) || {};
    var lvName = (lv[s.level] && lv[s.level].zh) || s.level;

    var head = '<div class="sect"><h3>' + esc(lvName) + ' · ' + esc((s.title && s.title.zh) || '') +
      ' <span class="badge">' + (s.items || []).length + ' 题</span></h3>' +
      '<div class="grid2">' +
        '<div class="field"><label>板块标题（中文）</label><input data-sf="title.zh" value="' + esc(getPath(s, 'title.zh')) + '"></div>' +
        '<div class="field"><label>板块标题（越南语）</label><input data-sf="title.vi" value="' + esc(getPath(s, 'title.vi')) + '"></div>' +
        '<div class="field"><label>说明（中文）</label><input data-sf="desc.zh" value="' + esc(getPath(s, 'desc.zh')) + '"></div>' +
        '<div class="field"><label>说明（越南语）</label><input data-sf="desc.vi" value="' + esc(getPath(s, 'desc.vi')) + '"></div>' +
      '</div></div>';

    var items = (s.items || []).map(function (it, i) {
      var isVideo = !!it.video;
      return '<div class="prow" data-hi="' + i + '">' +
        '<div class="head"><span>第 ' + (i + 1) + ' 题 · ' + esc(it.kind || '') + '</span>' +
        '<span><button data-hact="up" data-i="' + i + '" class="ghost" style="padding:.05rem .4rem">上移</button>' +
        '<button data-hact="down" data-i="' + i + '" class="ghost" style="padding:.05rem .4rem">下移</button>' +
        '<button data-hact="del" data-i="' + i + '" class="ghost danger" style="padding:.05rem .4rem">删除</button></span></div>' +
        '<div class="mini">' +
          '<label class="hint">题目 / 句子（中文）</label><textarea data-hk="zh" data-i="' + i + '">' + esc(it.zh) + '</textarea>' +
          '<label class="hint">拼音</label><textarea data-hk="p" data-i="' + i + '" class="py">' + esc(it.p) + '</textarea>' +
          '<label class="hint">越南语（可空）</label><input data-hk="vi" data-i="' + i + '" value="' + esc(it.vi) + '">' +
          (isVideo
            ? '<label class="hint">视频文件（例如 assets/video-tea.mp4）</label><input data-hk="video" data-i="' + i + '" value="' + esc(it.video) + '">'
            : '') +
          '<label class="hint">问题（中文）</label><input data-hk="q.zh" data-i="' + i + '" value="' + esc(getPath(it, 'q.zh')) + '">' +
          '<label class="hint">问题（越南语）</label><input data-hk="q.vi" data-i="' + i + '" value="' + esc(getPath(it, 'q.vi')) + '">' +
          '<label class="hint">参考答案（中文）</label><input data-hk="ref.zh" data-i="' + i + '" value="' + esc(getPath(it, 'ref.zh')) + '">' +
          '<label class="hint">参考答案（越南语）</label><input data-hk="ref.vi" data-i="' + i + '" value="' + esc(getPath(it, 'ref.vi')) + '">' +
          '<label class="hint">提示（中文）</label><input data-hk="prompt.zh" data-i="' + i + '" value="' + esc(getPath(it, 'prompt.zh')) + '">' +
          '<label class="hint">提示（越南语）</label><input data-hk="prompt.vi" data-i="' + i + '" value="' + esc(getPath(it, 'prompt.vi')) + '">' +
        '</div></div>';
    }).join('');

    box.innerHTML = head + '<div class="sect"><h3>题目</h3>' +
      '<div class="bar" style="margin:0 0 .6rem;border:0;padding:0">' +
        '<button id="btn-h-new-repeat" class="primary">＋ 新增重复题</button>' +
        '<button id="btn-h-new-video">＋ 新增视频题</button>' +
        '<button id="btn-h-pinyin">重新生成全部拼音</button>' +
      '</div>' +
      '<div class="rows">' + (items || '<div class="hint">还没有题目</div>') + '</div></div>';

    bindHskkEditor();
  }

  function bindHskkEditor() {
    var box = $('#hskk-editor');
    var secs = (S.hskk && S.hskk.sections) || [];
    var s = secs[S.secIdx];
    if (!s) return;

    box.querySelectorAll('[data-sf]').forEach(function (el) {
      el.addEventListener('input', function () {
        setPath(s, el.dataset.sf, el.value);
        saveDraftSoon(); renderHskkList();
      });
    });

    box.querySelectorAll('[data-hk]').forEach(function (el) {
      el.addEventListener('input', function () {
        var items = s.items || [];
        var it = items[+el.dataset.i]; if (!it) return;
        setPath(it, el.dataset.hk, el.value);
        saveDraftSoon();
      });
    });

    box.querySelectorAll('[data-hact]').forEach(function (b) {
      b.addEventListener('click', function () {
        var items = s.items || [], i = +b.dataset.i, act = b.dataset.hact;
        if (act === 'del') items.splice(i, 1);
        else if (act === 'up' && i > 0) items.splice(i - 1, 0, items.splice(i, 1)[0]);
        else if (act === 'down' && i < items.length - 1) items.splice(i + 1, 0, items.splice(i, 1)[0]);
        saveDraftSoon(); renderHskkList(); renderHskkEditor();
      });
    });

    var b1 = $('#btn-h-new-repeat');
    if (b1) b1.addEventListener('click', function () {
      s.items = s.items || [];
      s.items.push({ kind: 'repeat', zh: '', p: '', vi: '', prompt: { zh: '', vi: '' } });
      saveDraftSoon(); renderHskkList(); renderHskkEditor();
    });
    var b2 = $('#btn-h-new-video');
    if (b2) b2.addEventListener('click', function () {
      s.items = s.items || [];
      s.items.push({ kind: 'video', video: 'assets/video-tea.mp4', zh: '', p: '', vi: '', q: { zh: '', vi: '' }, ref: { zh: '', vi: '' } });
      saveDraftSoon(); renderHskkList(); renderHskkEditor();
    });
    var b3 = $('#btn-h-pinyin');
    if (b3) b3.addEventListener('click', function () {
      (s.items || []).forEach(function (it) { it.p = makePinyin(it.zh); });
      saveDraftSoon(); renderHskkEditor(); toast('拼音已重新生成');
    });
  }

  /* ---------- 生成数据文件 ---------- */
  function cleanLessons() {
    return S.lessons.map(function (x) {
      var o = clone(x);
      o.id = x.id;
      o.level = String(x.level || '1');
      o.cat = x.cat;
      o.catZh = (CATS[x.cat] && CATS[x.cat].zh) || x.catZh || '';
      o.catVi = (CATS[x.cat] && CATS[x.cat].vi) || x.catVi || '';
      o.img = x.img || 'day';
      o.title = trimObj(x.title) || { zh: x.id };
      var intro = trimObj(x.intro) || {};
      if (!intro.zh) {
        var body = Array.isArray(x.paragraphs) ? x.paragraphs : (x.lines || []);
        var firstZh = (body[0] && body[0].zh) || '';
        if (firstZh) intro.zh = firstZh.slice(0, 42);
      }
      if (intro.vi == null) intro.vi = '';
      o.intro = intro;
      if (Array.isArray(x.paragraphs)) {
        delete o.lines;
        o.paragraphs = x.paragraphs.map(function (it) {
          var r = { zh: (it.zh || '').trim() };
          if (it.p && it.p.trim()) r.p = it.p.trim();
          if (it.vi && it.vi.trim()) r.vi = it.vi.trim();
          return r;
        }).filter(function (r) { return r.zh; });
      } else {
        delete o.paragraphs;
        o.lines = (x.lines || []).map(function (it) {
          var r = { zh: (it.zh || '').trim() };
          if (it.p && it.p.trim()) r.p = it.p.trim();
          if (it.vi && it.vi.trim()) r.vi = it.vi.trim();
          return r;
        }).filter(function (r) { return r.zh; });
      }
      return o;
    });
  }

  function cleanHskk() {
    var out = clone(S.hskk || { levels: {}, sections: [] });
    (out.sections || []).forEach(function (s) {
      s.items = (s.items || []).map(function (it) {
        var r = clone(it);
        ['zh', 'p', 'vi', 'video', 'img', 'kind'].forEach(function (k) {
          if (typeof r[k] === 'string') r[k] = r[k].trim();
        });
        ['q', 'ref', 'prompt', 'tip'].forEach(function (k) {
          var v = trimObj(r[k]);
          if (v) r[k] = v; else delete r[k];
        });
        return r;
      }).filter(function (r) { return r.zh || r.video; });
    });
    return out;
  }

  function genLessonFile() {
    return 'window.HSK_LESSONS = ' + JSON.stringify(cleanLessons(), null, 2) + ';\n';
  }
  function genHskkFile() {
    return 'window.HSKK = ' + JSON.stringify(cleanHskk(), null, 2) + ';\n';
  }

  /* ---------- GitHub ---------- */
  function cfg() {
    var c = {};
    try { c = JSON.parse(localStorage.getItem('hsk_gh_cfg') || '{}'); } catch (e) { c = {}; }
    return {
      owner: c.owner || '',
      repo: c.repo || '',
      branch: c.branch || 'master',
      token: c.token || ''
    };
  }
  function hdr(c) {
    return {
      'Authorization': 'Bearer ' + c.token,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  }
  function apiUrl(path, c) {
    return 'https://api.github.com/repos/' + c.owner + '/' + c.repo + '/contents/' +
      path.split('/').map(encodeURIComponent).join('/');
  }
  function b64encode(str) {
    var bytes = new TextEncoder().encode(str), bin = '', i;
    for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decode(b64) {
    var bin = atob(String(b64).replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  async function ghGet(path, c) {
    var r = await fetch(apiUrl(path, c) + '?ref=' + encodeURIComponent(c.branch), { headers: hdr(c) });
    if (r.status === 404) return null;
    if (!r.ok) {
      var msg = 'HTTP ' + r.status;
      try { msg = (await r.json()).message || msg; } catch (e) {}
      throw new Error('读取 ' + path + ' 失败：' + msg);
    }
    var j = await r.json();
    return b64decode(j.content);
  }
  async function ghPut(path, content, message, c) {
    var sha = null;
    var r = await fetch(apiUrl(path, c) + '?ref=' + encodeURIComponent(c.branch), { headers: hdr(c) });
    if (r.ok) { sha = (await r.json()).sha; }
    else if (r.status !== 404) {
      var m = 'HTTP ' + r.status;
      try { m = (await r.json()).message || m; } catch (e) {}
      throw new Error('读取 ' + path + ' 失败：' + m);
    }
    var body = { message: message, content: b64encode(content), branch: c.branch };
    if (sha) body.sha = sha;
    var res = await fetch(apiUrl(path, c), { method: 'PUT', headers: hdr(c), body: JSON.stringify(body) });
    if (!res.ok) {
      var em = 'HTTP ' + res.status;
      try { em = (await res.json()).message || em; } catch (e) {}
      throw new Error('提交 ' + path + ' 失败：' + em);
    }
  }
  // 上传二进制文件（图片）：base64 已是纯数据，不再二次编码
  async function ghPutBinary(path, base64, message, c) {
    var sha = null;
    var r = await fetch(apiUrl(path, c) + '?ref=' + encodeURIComponent(c.branch), { headers: hdr(c) });
    if (r.ok) { sha = (await r.json()).sha; }
    else if (r.status !== 404) {
      var m = 'HTTP ' + r.status;
      try { m = (await r.json()).message || m; } catch (e) {}
      throw new Error('读取 ' + path + ' 失败：' + m);
    }
    var body = { message: message, content: base64, branch: c.branch };
    if (sha) body.sha = sha;
    var res = await fetch(apiUrl(path, c), { method: 'PUT', headers: hdr(c), body: JSON.stringify(body) });
    if (!res.ok) {
      var em = 'HTTP ' + res.status;
      try { em = (await res.json()).message || em; } catch (e) {}
      throw new Error('上传 ' + path + ' 失败：' + em);
    }
  }
  // 图片压缩：最大宽 1400px、JPEG 质量 .82，手机照片通常压到 100～300KB
  function drawToJpeg(src, maxW, quality, w0, h0) {
    var scale = Math.min(1, maxW / w0);
    var w = Math.max(1, Math.round(w0 * scale));
    var h = Math.max(1, Math.round(h0 * scale));
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(src, 0, 0, w, h);
    var url = cv.toDataURL('image/jpeg', quality);
    return { dataUrl: url, base64: url.split(',')[1], w: w, h: h, size: Math.round(url.length * 0.75) };
  }
  function compressImage(file, maxW, quality) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file).then(function (bmp) {
        try { return drawToJpeg(bmp, maxW, quality, bmp.width, bmp.height); }
        finally { try { bmp.close && bmp.close(); } catch (e) {} }
      }).catch(function () { return compressImageFallback(file, maxW, quality); });
    }
    return compressImageFallback(file, maxW, quality);
  }
  function compressImageFallback(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          try { resolve(drawToJpeg(img, maxW, quality, img.width, img.height)); }
          catch (e) { reject(new Error('图片处理失败')); }
        };
        img.onerror = function () { reject(new Error('这张图片打不开，换一张试试')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('文件读取失败')); };
      reader.readAsDataURL(file);
    });
  }
  async function uploadImage(file) {
    var x = currentLesson(); if (!x) return;
    var c = cfg();
    if (!c.owner || !c.repo || !c.token) {
      openSettings();
      toast('上传图片需要先填发布设置（令牌）', true);
      return;
    }
    if (!/^image\//.test(file.type)) { toast('请选择图片文件（jpg / png）', true); return; }
    var btn = $('#btn-upload-img');
    if (btn) { btn.disabled = true; btn.textContent = '处理中'; }
    try {
      var out = await compressImage(file, 1400, 0.82);
      if (btn) btn.textContent = '上传中';
      var name = 'assets/lesson-' + x.id + '.jpg';
      await ghPutBinary(name, out.base64, '上传课文配图 ' + x.id, c);
      x.img = x.id;
      S.previews[x.id] = out.dataUrl;
      saveDraft();
      renderLessonEditor();
      toast('配图已上传：' + out.w + '×' + out.h + '，' + Math.round(out.size / 1024) + ' KB');
    } catch (e) {
      toast('上传失败：' + (e && e.message ? e.message : e), true);
      if (btn) { btn.disabled = false; btn.textContent = '上传'; }
    }
  }
  function bumpSW(text) {
    return text.replace(/(const\s+CACHE_VERSION\s*=\s*['"])([^'"]+)(['"])/, function (m, a, v, z) {
      var hit = /v(\d+)$/.exec(v);
      var next = hit ? v.replace(/v\d+$/, 'v' + (parseInt(hit[1], 10) + 1)) : 'hsk-' + Date.now();
      return a + next + z;
    });
  }

  function validateLessons() {
    var out = [];
    S.lessons.forEach(function (x, i) {
      var tag = x.id || ('第 ' + (i + 1) + ' 篇');
      var name = (x.title && x.title.zh) ? ('「' + x.title.zh + '」') : '';
      if (!x.title || !String(x.title.zh || '').trim()) out.push(tag + ' 缺中文标题');
      var arr = Array.isArray(x.paragraphs) ? x.paragraphs : (Array.isArray(x.lines) ? x.lines : null);
      if (!arr) out.push(tag + name + ' 没有正文');
      else if (!arr.length) out.push(tag + name + ' 正文是空的');
      else if (arr.some(function (a) { return !String(a.zh || '').trim(); })) out.push(tag + name + ' 有空白段落/句子');
    });
    return out;
  }

  function parseDataFile(text, name) {
    var i = text.indexOf('=');
    if (i > 0) {
      var body = text.slice(i + 1).trim().replace(/;+\s*$/, '');
      try { return JSON.parse(body); } catch (e) { /* 旧格式，走下面 */ }
    }
    var fn = new Function('window', text + '\nreturn window.' + name + ';');
    return fn({});
  }

  async function pullLatest() {
    var c = cfg();
    if (!c.owner || !c.repo || !c.token) {
      openSettings();
      toast('先填发布设置，才能从网站拉取', true);
      return;
    }
    if (!confirm('会用网站上的最新内容替换当前草稿，你本地没发布的修改会丢失。继续？')) return;
    var btn = $('#btn-pull');
    btn.disabled = true;
    try {
      var lj = await ghGet('lesson-text.js', c);
      var hj = await ghGet('hskk.js', c);
      var lessons = lj ? parseDataFile(lj, 'HSK_LESSONS') : null;
      var hskk = hj ? parseDataFile(hj, 'HSKK') : null;
      if (Array.isArray(lessons)) S.lessons = lessons;
      if (hskk && hskk.sections) S.hskk = hskk;
      saveDraft();
      S.lessonIdx = S.lessons.length ? 0 : -1;
      S.secIdx = 0;
      renderLessonList();
      renderLessonEditor();
      renderHskkList();
      renderHskkEditor();
      toast('已拉取线上最新：' + S.lessons.length + ' 篇课文');
    } catch (e) {
      toast('拉取失败：' + (e && e.message ? e.message : e), true);
    } finally {
      btn.disabled = false;
    }
  }

  async function publish() {
    var c = cfg();
    if (!c.owner || !c.repo || !c.token) {
      openSettings();
      toast('先填发布设置（用户名、仓库、分支、令牌）', true);
      return;
    }
    var btn = $('#btn-publish');
    btn.disabled = true;
    var old = btn.textContent;
    try {
      var issues = validateLessons();
      if (issues.length && !confirm('发布前检查到 ' + issues.length + ' 处问题：\n\n' + issues.slice(0, 10).join('\n') + (issues.length > 10 ? '\n…' : '') + '\n\n仍要继续发布吗？')) {
        return;
      }
      btn.textContent = '提交课文中…';
      await ghPut('lesson-text.js', genLessonFile(), '更新课文内容（编辑器发布）', c);

      btn.textContent = '提交听力中…';
      await ghPut('hskk.js', genHskkFile(), '更新听力内容（编辑器发布）', c);

      btn.textContent = '更新缓存版本…';
      var sw = await ghGet('service-worker.js', c);
      if (sw) await ghPut('service-worker.js', bumpSW(sw), '更新离线缓存版本', c);

      toast('发布成功！等 1～2 分钟，刷新网站就能看到');
    } catch (e) {
      toast('发布失败：' + (e && e.message ? e.message : e), true);
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  /* ---------- 设置 ---------- */
  function openSettings() {
    var c = cfg();
    $('#cfg-owner').value = c.owner;
    $('#cfg-repo').value = c.repo;
    $('#cfg-branch').value = c.branch;
    $('#cfg-token').value = c.token;
    var d = $('#dlg-settings');
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function saveSettings() {
    var c = {
      owner: $('#cfg-owner').value.trim(),
      repo: $('#cfg-repo').value.trim(),
      branch: $('#cfg-branch').value.trim() || 'master',
      token: $('#cfg-token').value.trim()
    };
    try { localStorage.setItem('hsk_gh_cfg', JSON.stringify(c)); } catch (e) {}
    var d = $('#dlg-settings');
    if (typeof d.close === 'function') d.close();
    toast('设置已保存');
  }

  /* ---------- 下载备用 ---------- */
  function download(name, text) {
    var blob = new Blob([text], { type: 'text/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- 启动 ---------- */
  function bindGlobal() {
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tabs button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        $$('.panel').forEach(function (p) { p.classList.remove('on'); });
        var el = $('#panel-' + b.dataset.tab);
        if (el) el.classList.add('on');
        if (b.dataset.tab === 'hskk') { renderHskkList(); if (S.secIdx < 0 && S.hskk.sections.length) S.secIdx = 0; renderHskkEditor(); }
      });
    });

    $('#lesson-search').addEventListener('input', renderLessonList);
    $('#btn-lesson-new').addEventListener('click', newLesson);
    $('#btn-settings').addEventListener('click', openSettings);
    $('#btn-pull').addEventListener('click', pullLatest);
    var be = $('#btn-export');
    if (be) be.addEventListener('click', function () {
      var d = $('#dlg-export');
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    });
    $('#btn-publish').addEventListener('click', publish);
    $('#btn-cfg-save').addEventListener('click', function (e) { e.preventDefault(); saveSettings(); });

    $('#lesson-list').addEventListener('click', function (e) {
      var it = e.target.closest('[data-li]');
      if (it) selectLesson(+it.dataset.li);
    });
    $('#hskk-list').addEventListener('click', function (e) {
      var it = e.target.closest('[data-si]');
      if (!it) return;
      S.secIdx = +it.dataset.si;
      renderHskkList(); renderHskkEditor();
    });

    var dl = $('#btn-dl-lesson'), dh = $('#btn-dl-hskk');
    if (dl) dl.addEventListener('click', function () { download('lesson-text.js', genLessonFile()); });
    if (dh) dh.addEventListener('click', function () { download('hskk.js', genHskkFile()); });
  }

  function init() {
    var hasDraft = loadInitial();
    bindGlobal();
    renderLessonList();
    if (S.lessons.length) { S.lessonIdx = 0; renderLessonEditor(); }
    renderHskkList();
    if (hasDraft) toast('已恢复上次未发布的草稿');
    window.addEventListener('beforeunload', saveDraft);
  }

  /* 调试/自检接口：不参与界面，仅供排查和自动化测试 */
  window.__editorDebug = {
    state: S,
    genLessonFile: genLessonFile,
    genHskkFile: genHskkFile,
    makePinyin: makePinyin,
    splitText: splitText,
    parseDataFile: parseDataFile,
    validateLessons: validateLessons,
    compressImage: compressImage,
    drawToJpeg: drawToJpeg,
    ghPutBinary: ghPutBinary,
    uploadImage: uploadImage,
    bumpSW: bumpSW,
    b64: { encode: b64encode, decode: b64decode }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
