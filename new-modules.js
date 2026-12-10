/* 新模块：单词双向听写 + HSKK + 翻译 + 课文
   依赖 window.HSK_LESSONS / window.HSKK / window.HSK_DICT
   挂载 window.HSK_NEW = { renderWrite, renderTranslate, renderLessons, renderHskk, ... } */
(() => {
  'use strict';
  const data = window.HSK_DATA || [];
  const lessons = window.HSK_LESSONS || [];
  const hskk = window.HSKK || { sections: [] };
  const DICT = window.HSK_DICT || { zh2vi: {}, vi2zh: {} };

  // 归一化用于比对
  const norm = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const normLoose = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[đĐ]/g, 'd').replace(/[\s，,。.！!？?；;：:、·\-—'""“”‘’()（）\[\]]+/g, '').trim();

  // ============ 1. 单词双向听写 ============
  // 模式：zh2vi（显示中文写越南语） / vi2zh（显示越南语写中文）
  function writePool(level, mode, order) {
    const grp = ['7', '8', '9'].includes(level) ? '7-9' : level;
    const list = data
      .map((v, id) => ({ ...v, id, han: String(v.w || '').replace(/[0-9]+$/u, ''), level: String(v.lvl).split('（')[0] }))
      .filter(v => (level === 'all' ? true : v.level === grp))
      .filter(v => v.han && typeof v.vi === 'string' && v.vi.trim());
    if (order === 'random') return shuffle(list);
    return list;
  }
  function shuffle(a) { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }

  // 逐字/逐词比对，返回 {ok, code, from, seg} —— 文案由 app.js 用 L() 渲染
  function compareAnswer(expected, got, mode) {
    const e = normLoose(expected), g = normLoose(got);
    if (e === g) return { ok: true, code: 'ok', from: -1, seg: '' };
    if (!got.trim()) return { ok: false, code: 'empty', from: -1, seg: '' };
    let i = 0; while (i < e.length && i < g.length && e[i] === g[i]) i++;
    const from = Math.max(0, i - 1);
    const eSeg = normLoose(expected).slice(from, from + 4);
    const gSeg = normLoose(got).slice(from, from + 4);
    return { ok: false, code: 'mismatch', from, seg: mode === 'zh2vi' ? gSeg : eSeg, ref: expected };
  }

  // 导出给主 app 用：渲染写一写
  window.HSK_NEW = window.HSK_NEW || {};

  // ============ 翻译（词典优先 + 联网兜底） ============
  function dictTranslate(text, dir) {
    // dir: 'zh2vi' | 'vi2zh'
    const dict = dir === 'zh2vi' ? DICT.zh2vi : DICT.vi2zh;
    const src = String(text || '').trim();
    if (!src) return '';
    // 优先整句命中
    if (dict[src]) return dict[src];
    // 逐词：中文按汉字切分（尝试最长匹配），越南语按空格切分
    if (dir === 'zh2vi') {
      let out = '', i = 0;
      const chars = Array.from(src);
      while (i < chars.length) {
        let matched = null;
        for (let len = Math.min(4, chars.length - i); len >= 1; len--) {
          const w = chars.slice(i, i + len).join('');
          if (dict[w]) { matched = { w, t: dict[w] }; break; }
        }
        if (matched) { out += (out ? ' ' : '') + matched.t; i += Array.from(matched.w).length; }
        else { out += chars[i]; i++; }
      }
      return out.trim();
    } else {
      // 越南语 -> 中文，逐词
      const words = src.split(/\s+/);
      const out = words.map(w => {
        const clean = w.replace(/[，,。.!！?？;；:：]/g, '');
        return dict[clean] || dict[w] || w;
      });
      return out.join('');
    }
  }

  // ============ 挂载 ============
  window.HSK_NEW.writePool = writePool;
  window.HSK_NEW.compareAnswer = compareAnswer;
  window.HSK_NEW.norm = norm;
  window.HSK_NEW.normLoose = normLoose;
  window.HSK_NEW.dictTranslate = dictTranslate;
  window.HSK_NEW.lessons = lessons;
  window.HSK_NEW.hskk = hskk;
  window.HSK_NEW.shuffle = shuffle;
})();
