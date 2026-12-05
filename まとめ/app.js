'use strict';

/* =============================================================
  JavaScript 学習ノート まとめ
  -------------------------------------------------------------
  data.js（build.ps1 が作成）に入っている各章の main.js を読み取り、
  見出し・解説・コード・【ポイント】【注意】・まとめに分けて表示します。
  コードは見えない iframe の中で実行し、console.log の結果を各コードの下に表示します。
============================================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ICONS = {
  point: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
  note: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  circle: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>',
  chevron: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8Z"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
};

const CALLOUT_TYPES = {
  ポイント: 'point',
  注意: 'warn',
};

/* -------------------------------------------------------------
  1. main.js を読み取る
-------------------------------------------------------------- */
function parseChapter(entry, index) {
  const lines = entry.source.replace(/\r\n?/g, '\n').split('\n');
  const chapter = {
    index,
    no: entry.order,
    group: entry.group,
    folder: entry.folder,
    path: entry.path,
    title: entry.folder.replace(/^\d+\.\s*/, ''),
    label: `第${entry.order}章`,
    learn: [],
    howto: [],
    sections: [],
    lines,
    codeBlocks: [],
  };

  // 冒頭の /* ===== ... ===== */
  const headStart = lines.findIndex((l) => /^\/\*\s*=+/.test(l));
  const headEnd = lines.findIndex((l, i) => i > headStart && /=+\s*\*\/\s*$/.test(l));
  if (headStart !== -1 && headEnd !== -1) {
    let mode = 'title';
    for (const raw of lines.slice(headStart + 1, headEnd)) {
      const line = raw.trim();
      if (!line || /^-+$/.test(line)) continue;
      if (mode === 'title') {
        const m = line.match(/^(第\s*\d+\s*章)\s*[:：]\s*(.+)$/);
        if (m) {
          chapter.label = m[1].replace(/\s/g, '');
          chapter.title = m[2];
        } else {
          chapter.title = line;
        }
        mode = 'meta';
      } else if (line === 'この章で学ぶこと') {
        mode = 'learn';
      } else if (line === '実行方法') {
        mode = 'howto';
      } else if (line.startsWith('・')) {
        (mode === 'howto' ? chapter.howto : chapter.learn).push(line.slice(1).trim());
      }
    }
  }

  // /* -----\n  N. 見出し\n----- */ で節を分ける
  const starts = [];
  lines.forEach((l, i) => {
    if (/^\/\*\s*-{3,}/.test(l) && /^-{3,}.*\*\/\s*$/.test((lines[i + 2] || '').trim())) {
      starts.push(i);
    }
  });

  starts.forEach((start, sIndex) => {
    const end = sIndex + 1 < starts.length ? starts[sIndex + 1] : lines.length;
    const heading = lines[start + 1].trim();
    const m = heading.match(/^(\d+)\.\s*(.+)$/);
    const section = {
      index: sIndex,
      key: `${chapter.no}-${sIndex}`,
      number: m ? m[1] : String(sIndex + 1),
      title: m ? m[2] : heading,
      isSummary: /まとめ/.test(m ? m[2] : heading),
      blocks: [],
    };
    section.blocks = parseBody(lines, start + 3, end, chapter);
    chapter.sections.push(section);
  });

  return chapter;
}

function parseBody(lines, from, to, chapter) {
  const blocks = [];
  let i = from;

  while (i < to) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    // 列の先頭から始まるブロックコメント → 【ポイント】【注意】など
    if (/^\/\*/.test(line)) {
      const inner = [];
      let j = i;
      let text = line.replace(/^\/\*+/, '');
      while (true) {
        const closed = text.includes('*/');
        inner.push(closed ? text.slice(0, text.indexOf('*/')) : text);
        if (closed || j + 1 >= to) break;
        j++;
        text = lines[j];
      }
      blocks.push(parseCallout(inner));
      i = j + 1;
      continue;
    }

    // 列の先頭から始まる // コメント → 解説文
    if (/^\/\//.test(line)) {
      const prose = [];
      while (i < to && /^\/\//.test(lines[i])) {
        prose.push(lines[i].replace(/^\/\/\s?/, ''));
        i++;
      }
      blocks.push({ type: 'prose', lines: prose });
      continue;
    }

    // それ以外 → コード
    const startLine = i;
    const code = [];
    while (i < to && !/^\/\/|^\/\*/.test(lines[i])) {
      code.push(lines[i]);
      i++;
    }
    while (code.length && code[code.length - 1].trim() === '') code.pop();
    const block = { type: 'code', id: chapter.codeBlocks.length, startLine, code: code.join('\n') };
    chapter.codeBlocks.push(block);
    blocks.push(block);
  }

  return blocks;
}

function parseCallout(rawLines) {
  const lines = rawLines.map((l) => l.replace(/^ {0,2}/, '')).filter((l, i, arr) => l.trim() || (i > 0 && i < arr.length - 1));
  let type = 'note';
  let title = 'メモ';
  const first = (lines[0] || '').trim();
  const m = first.match(/^【(.+?)】\s*(.*)$/);
  if (m) {
    title = m[1];
    type = CALLOUT_TYPES[m[1]] || 'note';
    lines[0] = m[2];
  }

  const items = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith('・') || items.length === 0) {
      items.push(t.replace(/^・\s*/, ''));
    } else {
      items[items.length - 1] += t;
    }
  }
  return { type: 'callout', kind: type, title, items };
}

/* -------------------------------------------------------------
  2. 文章中のコードらしい語句を <code> にする
-------------------------------------------------------------- */
const JS_WORDS = new Set(
  ('let const var function return if else switch case break continue for while do of in new this class typeof ' +
    'instanceof null undefined true false NaN throw try catch finally delete async await extends super static ' +
    'call apply bind push pop shift unshift map filter reduce forEach length prototype arguments constructor ' +
    'globalThis window document console log').split(' '),
);

const INLINE_TOKEN =
  /(\[\[[A-Za-z]+\]\]|[A-Za-z_$][\w$]*(?:\+\+|--)|(?:\+\+|--)[A-Za-z_$][\w$]*|[A-Za-z_$][\w$]*(?:\.\.\.[A-Za-z_$][\w$]*)+|\.\.\.[A-Za-z_$][\w$]*|!![A-Za-z_$]?[\w$]*|[A-Za-z_$][\w$]*(?:(?:\?\.|\.)[A-Za-z_$][\w$]*)*(?:\(\))?|===|!==|\?\?=?|\?\.|\|\||&&|\+\+|--|=>)/g;

function looksLikeCode(token) {
  if (/^[A-Z]{2,5}$/.test(token)) return false; // JS, TDZ, IIFE などの略語
  if (/[.()$_[\]?|&=+\-]/.test(token)) return true;
  if (JS_WORDS.has(token)) return true;
  if (/^[a-z]+[A-Z]/.test(token)) return true; // camelCase
  if (/^[A-Z][a-z]+(?:[A-Z][a-z]*)+$/.test(token) || /Error$/.test(token)) return true; // TypeError など
  if (/^(Object|Array|String|Number|Boolean|Symbol|Math|JSON|Date|Map|Set|Promise|Function|Reflect)$/.test(token)) return true;
  return false;
}

function inline(text) {
  let html = '';
  let last = 0;
  text.replace(INLINE_TOKEN, (match, _g, offset) => {
    html += escapeHtml(text.slice(last, offset));
    html += looksLikeCode(match) ? `<code>${escapeHtml(match)}</code>` : escapeHtml(match);
    last = offset + match.length;
    return match;
  });
  return html + escapeHtml(text.slice(last));
}

/* -------------------------------------------------------------
  3. シンタックスハイライト
-------------------------------------------------------------- */
const KEYWORDS = new Set(
  ('break case catch class const continue debugger default delete do else export extends finally for function if ' +
    'import in instanceof let new of return static super switch this throw try typeof var void while with yield async await').split(' '),
);
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);

const TOKEN_RE =
  /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|\$\{[^}]*\}|[^`\\])*`)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?)|([A-Za-z_$#][\w$]*)|(\s+)|([\s\S])/g;

function highlight(code) {
  const out = [''];
  let prev = '';
  let lineHasCode = false;
  let m;

  const push = (cls, text) => {
    text.split('\n').forEach((part, k) => {
      if (k > 0) out.push('');
      if (part) out[out.length - 1] += cls ? `<span class="${cls}">${escapeHtml(part)}</span>` : escapeHtml(part);
    });
  };

  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    const [text, lineCom, blockCom, tmpl, str, num, ident, space] = m;
    if (lineCom) {
      push(lineHasCode ? 'tk-res' : 'tk-com', text);
    } else if (blockCom) {
      push('tk-com', text);
    } else if (tmpl || str) {
      push('tk-str', text);
      lineHasCode = true;
    } else if (num) {
      push('tk-num', text);
      lineHasCode = true;
    } else if (ident) {
      const next = code.slice(TOKEN_RE.lastIndex).match(/^\s*(\S)/);
      let cls = '';
      if (KEYWORDS.has(text) && prev !== '.') cls = 'tk-kw';
      else if (LITERALS.has(text)) cls = 'tk-lit';
      else if (next && next[1] === '(') cls = 'tk-fn';
      else if (prev === '.') cls = 'tk-prop';
      else if (/^[A-Z]/.test(text)) cls = 'tk-type';
      push(cls, text);
      lineHasCode = true;
    } else if (space) {
      if (text.includes('\n')) lineHasCode = false;
      push('', text);
      continue;
    } else {
      push('tk-punc', text);
      lineHasCode = true;
    }
    prev = text;
  }
  return out;
}

function renderCode(block, chapter) {
  const startNo = block.startLine + 1;
  const lines = highlight(block.code)
    .map((html, k) => `<span class="line" data-n="${startNo + k}">${html || ' '}</span>`)
    .join('');
  return `
    <figure class="code" data-block="${block.id}">
      <figcaption class="code-head">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="lang">main.js</span>
        <button class="copy-btn" type="button">コピー</button>
      </figcaption>
      <pre><code>${lines}</code></pre>
      <div class="output" id="out-${chapter.no}-${block.id}" hidden></div>
    </figure>`;
}

/* -------------------------------------------------------------
  4. コードを実行して console の出力を集める
-------------------------------------------------------------- */
// iframe の中で動かす準備用のコード（console を差し替え、出力を親ページへ送る）
function runnerPrelude(runId) {
  return `
(function () {
  var RUN = ${JSON.stringify(runId)};
  var current = -1;
  var groupDepth = 0;
  function send(level, text) {
    parent.postMessage({ __matome: RUN, type: 'log', level: level, text: text, block: current }, '*');
  }
  function isIdent(k) { return /^[A-Za-z_$][\\w$]*$/.test(k); }
  function fmt(v, depth, seen, top) {
    var t = typeof v;
    if (t === 'string') return top ? v : "'" + v + "'";
    if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (t === 'bigint') return v + 'n';
    if (t === 'boolean' || t === 'undefined') return String(v);
    if (t === 'symbol') return v.toString();
    if (t === 'function') {
      var src = '';
      try { src = Function.prototype.toString.call(v); } catch (e) {}
      if (/^class[\\s{]/.test(src)) return '[class ' + (v.name || '(anonymous)') + ']';
      return '[Function: ' + (v.name || '(anonymous)') + ']';
    }
    if (v === null) return 'null';
    if (seen.indexOf(v) !== -1) return '[Circular]';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    var next = seen.concat([v]);
    if (Array.isArray(v)) {
      if (depth > 2) return '[Array]';
      var items = [];
      for (var i = 0; i < v.length; i++) items.push(i in v ? fmt(v[i], depth + 1, next) : '<empty>');
      return '[' + (items.length ? ' ' + items.join(', ') + ' ' : '') + ']';
    }
    if (v instanceof Map) {
      if (depth > 2) return '[Map]';
      var mp = [];
      v.forEach(function (val, key) { mp.push(fmt(key, depth + 1, next) + ' => ' + fmt(val, depth + 1, next)); });
      return 'Map(' + v.size + ') {' + (mp.length ? ' ' + mp.join(', ') + ' ' : '') + '}';
    }
    if (v instanceof Set) {
      if (depth > 2) return '[Set]';
      var st = [];
      v.forEach(function (val) { st.push(fmt(val, depth + 1, next)); });
      return 'Set(' + v.size + ') {' + (st.length ? ' ' + st.join(', ') + ' ' : '') + '}';
    }
    var proto = Object.getPrototypeOf(v);
    var prefix = '';
    if (proto === null) prefix = '[Object: null prototype] ';
    else if (proto.constructor && typeof proto.constructor === 'function' && proto.constructor.name && proto.constructor.name !== 'Object') prefix = proto.constructor.name + ' ';
    if (depth > 2) return '[' + (prefix.trim() || 'Object') + ']';
    var parts = [];
    Reflect.ownKeys(v).forEach(function (key) {
      var d = Object.getOwnPropertyDescriptor(v, key);
      if (!d || !d.enumerable) return;
      var name = typeof key === 'symbol' ? '[' + key.toString() + ']' : isIdent(key) || /^\\d+$/.test(key) ? key : "'" + key + "'";
      var val;
      if (d.get || d.set) val = d.get && d.set ? '[Getter/Setter]' : d.get ? '[Getter]' : '[Setter]';
      else val = fmt(d.value, depth + 1, next);
      parts.push(name + ': ' + val);
    });
    return prefix + '{' + (parts.length ? ' ' + parts.join(', ') + ' ' : '') + '}';
  }
  function format(args) {
    var list = Array.prototype.slice.call(args);
    var indent = new Array(groupDepth + 1).join('  ');
    return indent + list.map(function (a) { return fmt(a, 0, [], true); }).join(' ');
  }
  var counts = {};
  var c = window.console;
  c.log = c.info = c.debug = c.dir = function () { send('log', format(arguments)); };
  c.warn = function () { send('warn', format(arguments)); };
  c.error = function () { send('error', format(arguments)); };
  c.table = function (data) { send('log', format([data])); };
  c.assert = function (ok) { if (!ok) send('error', 'Assertion failed: ' + format(Array.prototype.slice.call(arguments, 1))); };
  c.count = function (label) { label = label === undefined ? 'default' : label; counts[label] = (counts[label] || 0) + 1; send('log', label + ': ' + counts[label]); };
  c.group = c.groupCollapsed = function () { if (arguments.length) send('log', format(arguments)); groupDepth++; };
  c.groupEnd = function () { groupDepth = Math.max(0, groupDepth - 1); };
  window.__matomeMark = function (id) { current = id; };
  window.addEventListener('error', function (e) {
    var err = e.error;
    send('error', 'Uncaught ' + (err && err.name ? err.name + ': ' + err.message : e.message));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    send('error', 'Uncaught (in promise) ' + (r && r.name ? r.name + ': ' + r.message : String(r)));
  });
  window.__matomeDone = function () { parent.postMessage({ __matome: RUN, type: 'done' }, '*'); };
})();`;
}

const runner = {
  frame: null,
  runId: null,
  results: new Map(), // chapterNo -> { logs: Map(blockId -> []), errors, done }
  current: null,

  run(chapter, onUpdate) {
    if (this.frame) this.frame.remove();
    const runId = `${chapter.no}-${Date.now()}`;
    this.runId = runId;
    const result = { logs: new Map(), errors: 0, done: false };
    this.results.set(chapter.no, result);
    this.current = { chapter, result, onUpdate };

    // 各コードブロックの直前に「ここから〇番のコード」という目印を入れる
    const lines = chapter.lines.slice();
    [...chapter.codeBlocks].reverse().forEach((b) => lines.splice(b.startLine, 0, `__matomeMark(${b.id});`));
    const code = lines.join('\n').replace(/<\/script/gi, '<\\/script');

    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    frame.srcdoc =
      '<!doctype html><meta charset="utf-8">' +
      `<script>${runnerPrelude(runId)}<\/script>` +
      `<script>${code}<\/script>` +
      '<script>__matomeDone();<\/script>';
    document.body.appendChild(frame);
    this.frame = frame;

    setTimeout(() => {
      if (this.runId === runId && !result.done) {
        result.done = true;
        onUpdate(result);
      }
    }, 4000);
  },

  handle(event) {
    const data = event.data;
    if (!data || data.__matome !== this.runId || !this.current) return;
    const { result, onUpdate } = this.current;
    if (data.type === 'log') {
      if (!result.logs.has(data.block)) result.logs.set(data.block, []);
      result.logs.get(data.block).push({ level: data.level, text: data.text });
      if (data.level === 'error' && data.text.startsWith('Uncaught')) result.errors++;
      if (result.done) onUpdate(result); // タイマーなどで後から届いた出力
    } else if (data.type === 'done') {
      result.done = true;
      onUpdate(result);
    }
  },
};

window.addEventListener('message', (e) => runner.handle(e));

/* -------------------------------------------------------------
  5. 学習の進み具合（localStorage）
-------------------------------------------------------------- */
const store = {
  read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 保存できない環境では何もしない */
    }
  },
};

const progress = {
  data: store.read('matome-progress', {}),
  has(key) {
    return Boolean(this.data[key]);
  },
  toggle(key) {
    if (this.data[key]) delete this.data[key];
    else this.data[key] = Date.now();
    store.write('matome-progress', this.data);
  },
  ofChapter(chapter) {
    const total = chapter.sections.length;
    const done = chapter.sections.filter((s) => this.has(s.key)).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  },
};

/* -------------------------------------------------------------
  6. 画面の組み立て
-------------------------------------------------------------- */
const state = {
  chapters: [],
  showOutput: store.read('matome-show-output', true),
  pointFilter: 'all',
  observer: null,
};

const main = $('#main');
const layout = $('.layout');

function totals() {
  let sections = 0;
  let done = 0;
  let code = 0;
  let callouts = 0;
  for (const ch of state.chapters) {
    const p = progress.ofChapter(ch);
    sections += p.total;
    done += p.done;
    code += ch.codeBlocks.length;
    for (const s of ch.sections) callouts += s.blocks.filter((b) => b.type === 'callout').length;
  }
  return { sections, done, code, callouts, pct: sections ? Math.round((done / sections) * 100) : 0 };
}

function renderSidebar(activeNo) {
  const t = totals();
  $('#sidebar-progress').innerHTML = `
    <div class="label"><span>全体の進み具合</span><strong>${t.done} / ${t.sections}</strong></div>
    <div class="bar"><span style="width:${t.pct}%"></span></div>`;

  const groups = new Map();
  for (const ch of state.chapters) {
    if (!groups.has(ch.group)) groups.set(ch.group, []);
    groups.get(ch.group).push(ch);
  }

  let html = `
    <ul class="nav-list mobile-links">
      <li class="nav-chapter"><a href="#/">ホーム</a></li>
      <li class="nav-chapter"><a href="#/points">要点一覧</a></li>
      <li class="nav-chapter"><a href="#/quiz">練習・テスト</a></li>
    </ul>`;
  for (const [group, chapters] of groups) {
    html += `<p class="nav-group">${escapeHtml(group)}</p><ul class="nav-list">`;
    for (const ch of chapters) {
      const p = progress.ofChapter(ch);
      const active = ch.no === activeNo;
      html += `
        <li class="nav-chapter${active ? ' active' : ''}">
          <a href="#/ch/${ch.no}">
            <span class="ring${p.pct === 100 ? ' done' : ''}" style="--p:${p.pct}"><span>${ch.no}</span></span>
            <span>${escapeHtml(ch.title)}</span>
          </a>
          ${
            active
              ? `<ul class="nav-sections">${ch.sections
                  .map(
                    (s) =>
                      `<li><a href="#/ch/${ch.no}/${s.index}" data-sec="${s.index}" class="${progress.has(s.key) ? 'checked' : ''}">${escapeHtml(s.title)}</a></li>`,
                  )
                  .join('')}</ul>`
              : ''
          }
        </li>`;
    }
    html += '</ul>';
  }
  $('#chapter-nav').innerHTML = html;
}

function setActiveNav(name) {
  $$('.topnav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === name));
}

function firstUnchecked() {
  for (const ch of state.chapters) {
    for (const s of ch.sections) {
      if (!progress.has(s.key)) return { ch, s };
    }
  }
  return null;
}

/* ---------- ホーム ---------- */
function renderHome() {
  const t = totals();
  const next = firstUnchecked();

  const cards = state.chapters
    .map((ch) => {
      const p = progress.ofChapter(ch);
      const tags = (ch.learn.length ? ch.learn : ch.sections.filter((s) => !s.isSummary).map((s) => s.title))
        .slice(0, 6)
        .map((x) => `<li>${escapeHtml(x)}</li>`)
        .join('');
      return `
        <a class="card" href="#/ch/${ch.no}">
          <div class="card-head">
            <span class="chip-no">${String(ch.no).padStart(2, '0')}</span>
            <div><small>${escapeHtml(ch.label)}・${ch.sections.length} セクション</small><h3>${escapeHtml(ch.title)}</h3></div>
          </div>
          <ul class="tags">${tags}</ul>
          <div class="card-foot">
            <div class="bar"><span style="width:${p.pct}%"></span></div>
            <span class="pct">${p.pct}%</span>
          </div>
        </a>`;
    })
    .join('');

  main.innerHTML = `
    <div class="content wide">
      <section class="home-hero">
        <span class="eyebrow"><span class="dot"></span>JavaScript 学習ノート</span>
        <h1>コードで学んだことを、<br /><span class="grad">いつでも見返せる場所。</span></h1>
        <p class="lead">各章の <code>main.js</code> に書いた解説・コード例・ポイントを、読みやすい形にまとめています。コードは実際に実行され、コンソールの出力もその場で確認できます。</p>
      </section>

      <div class="stats">
        <div class="stat"><span class="num">${state.chapters.length}</span><span class="cap">章</span></div>
        <div class="stat"><span class="num">${t.sections}</span><span class="cap">セクション</span></div>
        <div class="stat"><span class="num">${t.code}</span><span class="cap">コード例</span></div>
        <div class="stat"><span class="num">${t.pct}%</span><span class="cap">理解したセクション</span></div>
      </div>

      ${
        next
          ? `<div class="continue">
              <div class="text"><small>${t.done ? '続きから読む' : '最初から読む'}</small><strong>${escapeHtml(next.ch.label)} ${escapeHtml(next.ch.title)} ／ ${escapeHtml(next.s.number)}. ${escapeHtml(next.s.title)}</strong></div>
              <a class="btn" href="#/ch/${next.ch.no}/${next.s.index}">${ICONS.play}開く</a>
            </div>`
          : `<div class="continue"><div class="text"><small>おつかれさまでした</small><strong>すべてのセクションを「理解した」にしました</strong></div><a class="btn ghost" href="#/points">要点一覧で復習</a></div>`
      }

      <div class="section-label"><h2>章の一覧</h2><span>カードをクリックすると章を開きます</span></div>
      <div class="cards">${cards}</div>

      <a class="practice-banner" href="#/quiz">
        <span class="mode-icon">${ICONS.check}</span>
        <span class="text"><strong>練習・テストで復習する</strong><small>理解度テスト ・ ランダム一問一答 ・ コーディング練習</small></span>
        <span class="go">→</span>
      </a>

      <div class="howto">
        <h2>使い方</h2>
        <ul>
          <li>各セクションの「理解した」を押すと、進み具合が記録されます（このブラウザーに保存）。</li>
          <li><kbd>/</kbd> または <kbd>Ctrl</kbd> + <kbd>K</kbd> で全章を検索できます。</li>
          <li><code>main.js</code> を書き足したら、<code>まとめ/build.ps1</code> を実行してから再読み込みすると反映されます。</li>
        </ul>
      </div>
    </div>`;

  layout.classList.add('no-toc');
  $('#toc').innerHTML = '';
  renderSidebar(null);
  setActiveNav('home');
}

/* ---------- 章ページ ---------- */
function renderBlock(block, chapter) {
  if (block.type === 'code') return renderCode(block, chapter);
  if (block.type === 'callout') return renderCallout(block);
  return renderProse(block.lines);
}

function renderProse(lines) {
  let html = '';
  let list = null;
  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith('・')) {
      list = list || [];
      list.push(t.slice(1).trim());
      continue;
    }
    if (list) {
      html += `<ul>${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
      list = null;
    }
    const sub = t.match(/^-{2,}\s*(.+?)\s*-{2,}$/); // "// --- 小見出し ---"
    if (sub) html += `<h3 class="sub">${inline(sub[1])}</h3>`;
    else if (t) html += `<p>${inline(t)}</p>`;
  }
  if (list) html += `<ul>${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
  return `<div class="prose">${html}</div>`;
}

function renderCallout(block, extra = '') {
  return `
    <aside class="callout ${block.kind}">
      ${ICONS[block.kind] || ICONS.note}
      <div>
        <p class="title">${escapeHtml(block.title)}</p>
        <ul>${block.items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>
        ${extra}
      </div>
    </aside>`;
}

function summaryItems(section) {
  return section.blocks
    .filter((b) => b.type === 'prose')
    .flatMap((b) => b.lines)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^・\s*/, ''));
}

function renderSection(section, chapter) {
  const checked = progress.has(section.key);
  let body;
  if (section.isSummary && section.blocks.every((b) => b.type === 'prose')) {
    body = `<div class="summary"><ul>${summaryItems(section)
      .map((x) => `<li>${inline(x)}</li>`)
      .join('')}</ul></div>`;
  } else {
    body = section.blocks.map((b) => renderBlock(b, chapter)).join('');
  }
  return `
    <section class="step${checked ? ' checked' : ''}" id="s-${section.index}" data-key="${section.key}">
      <div class="step-head">
        <span class="step-no">${escapeHtml(section.number)}</span>
        <h2><a href="#/ch/${chapter.no}/${section.index}">${escapeHtml(section.title)}</a></h2>
        <button class="check-btn" type="button" aria-pressed="${checked}">${checked ? ICONS.check : ICONS.circle}<span>${checked ? '理解した' : '理解した？'}</span></button>
      </div>
      ${body}
    </section>`;
}

function renderChapter(chapter, sectionIndex) {
  const prev = state.chapters[chapter.index - 1];
  const next = state.chapters[chapter.index + 1];
  const learn = chapter.learn.length ? chapter.learn : chapter.sections.map((s) => s.title);
  const pointCount = chapter.sections.reduce((n, s) => n + s.blocks.filter((b) => b.type === 'callout').length, 0);

  main.innerHTML = `
    <article class="content${state.showOutput ? '' : ' hide-output'}" id="chapter">
      <header class="chapter-hero">
        <span class="eyebrow"><span class="dot"></span>${escapeHtml(chapter.group)} ・ ${escapeHtml(chapter.label)}</span>
        <h1>${escapeHtml(chapter.title)}</h1>
        <p class="lead">${chapter.sections.length} セクション ・ コード例 ${chapter.codeBlocks.length} 個 ・ ポイントと注意 ${pointCount} 個</p>
        <div class="hero-actions">
          <a class="btn" href="#/ch/${chapter.no}/0">${ICONS.book}読みはじめる</a>
          <a class="btn ghost" href="#/quiz/test/ch/${chapter.no}">${ICONS.check}この章のテスト</a>
          <a class="btn ghost" href="${encodeURI(chapter.path)}index.html" target="_blank" rel="noopener">${ICONS.ext}教材ページを開く</a>
        </div>
        <div class="learn-box">
          <h2>この章で学ぶこと</h2>
          <ol>${learn.map((x) => `<li><span>${inline(x)}</span></li>`).join('')}</ol>
        </div>
        <div class="toolbar">
          <span class="run-status" id="run-status"><span class="led"></span><span>コードを実行しています…</span></span>
          <label class="switch"><input type="checkbox" id="output-toggle" ${state.showOutput ? 'checked' : ''} />実行結果を表示</label>
        </div>
      </header>

      ${chapter.sections.map((s) => renderSection(s, chapter)).join('')}

      <nav class="pager">
        ${prev ? `<a class="prev" href="#/ch/${prev.no}"><small>← 前の章</small>${escapeHtml(prev.label)} ${escapeHtml(prev.title)}</a>` : ''}
        ${next ? `<a class="next" href="#/ch/${next.no}"><small>次の章 →</small>${escapeHtml(next.label)} ${escapeHtml(next.title)}</a>` : ''}
      </nav>
    </article>`;

  $('#toc').innerHTML = `
    <h2>このページの内容</h2>
    <ol>${chapter.sections
      .map((s) => `<li><a href="#/ch/${chapter.no}/${s.index}" data-sec="${s.index}">${escapeHtml(s.number)}. ${escapeHtml(s.title)}</a></li>`)
      .join('')}</ol>`;

  layout.classList.remove('no-toc');
  renderSidebar(chapter.no);
  setActiveNav('');
  bindChapter(chapter);
  watchSections();

  const cached = runner.results.get(chapter.no);
  if (cached && cached.done) showResults(chapter, cached);
  else runner.run(chapter, (result) => showResults(chapter, result));

  if (sectionIndex !== undefined) {
    const target = $(`#s-${sectionIndex}`);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: 'start' });
        target.classList.add('flash');
      });
    }
  } else {
    window.scrollTo(0, 0);
  }
}

function showResults(chapter, result) {
  if (!document.getElementById('chapter') || currentChapterNo !== chapter.no) return;

  for (const block of chapter.codeBlocks) {
    const el = document.getElementById(`out-${chapter.no}-${block.id}`);
    const logs = result.logs.get(block.id);
    if (!el || !logs || !logs.length) continue;
    const collapsed = el.classList.contains('collapsed');
    el.hidden = false;
    el.innerHTML = `
      <button class="output-head" type="button" aria-expanded="${!collapsed}">${ICONS.chevron}コンソール（${logs.length}）</button>
      <ul class="output-body">${logs.map((l) => `<li class="${l.level}">${escapeHtml(l.text)}</li>`).join('')}</ul>`;
  }

  const status = $('#run-status');
  if (status) {
    const count = [...result.logs.values()].reduce((n, l) => n + l.length, 0);
    status.className = `run-status ${result.errors ? 'err' : 'ok'}`;
    status.lastElementChild.textContent = result.errors
      ? `実行しました（出力 ${count} 件・途中でエラーが発生しました）`
      : `実行しました（出力 ${count} 件）`;
  }
}

function bindChapter(chapter) {
  const article = $('#chapter');

  article.addEventListener('click', (e) => {
    const check = e.target.closest('.check-btn');
    if (check) {
      const step = check.closest('.step');
      progress.toggle(step.dataset.key);
      const on = progress.has(step.dataset.key);
      step.classList.toggle('checked', on);
      check.setAttribute('aria-pressed', on);
      check.innerHTML = `${on ? ICONS.check : ICONS.circle}<span>${on ? '理解した' : '理解した？'}</span>`;
      renderSidebar(chapter.no);
      markCurrent(currentSection);
      return;
    }

    const copy = e.target.closest('.copy-btn');
    if (copy) {
      const block = chapter.codeBlocks[Number(copy.closest('.code').dataset.block)];
      copyText(block.code).then((ok) => {
        copy.textContent = ok ? 'コピーしました' : 'コピーできませんでした';
        setTimeout(() => (copy.textContent = 'コピー'), 1500);
      });
      return;
    }

    const head = e.target.closest('.output-head');
    if (head) {
      const out = head.parentElement;
      out.classList.toggle('collapsed');
      head.setAttribute('aria-expanded', !out.classList.contains('collapsed'));
    }
  });

  $('#output-toggle').addEventListener('change', (e) => {
    state.showOutput = e.target.checked;
    store.write('matome-show-output', state.showOutput);
    article.classList.toggle('hide-output', !state.showOutput);
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

// 今読んでいるセクションを目次で強調する
let currentSection = null;

function watchSections() {
  if (state.observer) state.observer.disconnect();
  const visible = new Map();
  state.observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.boundingClientRect.top : null);
      const shown = [...visible].filter(([, top]) => top !== null).sort((a, b) => a[1] - b[1]);
      if (shown.length) markCurrent(Number(shown[0][0].slice(2)));
    },
    { rootMargin: '-80px 0px -55% 0px' },
  );
  $$('.step').forEach((el) => state.observer.observe(el));
  markCurrent(0);
}

function markCurrent(index) {
  currentSection = index;
  $$('#toc a, .nav-sections a').forEach((a) => a.classList.toggle('current', Number(a.dataset.sec) === index));
}

/* ---------- 要点一覧 ---------- */
function renderPoints() {
  const counts = { all: 0, point: 0, warn: 0, summary: 0 };
  for (const ch of state.chapters) {
    for (const s of ch.sections) {
      if (s.isSummary) {
        counts.summary++;
        counts.all++;
      }
      for (const b of s.blocks) {
        if (b.type === 'callout') {
          counts[b.kind] = (counts[b.kind] || 0) + 1;
          counts.all++;
        }
      }
    }
  }

  const filters = [
    ['all', 'すべて'],
    ['summary', '章のまとめ'],
    ['point', 'ポイント'],
    ['warn', '注意'],
  ];

  const f = state.pointFilter;
  const groups = state.chapters
    .map((ch) => {
      const items = [];
      for (const s of ch.sections) {
        if (s.isSummary && (f === 'all' || f === 'summary')) {
          items.push(`
            <div class="summary">
              <p class="title">${escapeHtml(ch.label)}のまとめ</p>
              <ul>${summaryItems(s).map((x) => `<li>${inline(x)}</li>`).join('')}</ul>
            </div>`);
        }
        for (const b of s.blocks) {
          if (b.type === 'callout' && (f === 'all' || f === b.kind)) {
            items.push(
              renderCallout(b, `<a class="src" href="#/ch/${ch.no}/${s.index}">${escapeHtml(s.number)}. ${escapeHtml(s.title)} →</a>`),
            );
          }
        }
      }
      if (!items.length) return '';
      return `
        <section class="point-group">
          <h2><span class="chip-no">${String(ch.no).padStart(2, '0')}</span><a href="#/ch/${ch.no}">${escapeHtml(ch.title)}</a></h2>
          <div class="point-grid">${items.join('')}</div>
        </section>`;
    })
    .join('');

  main.innerHTML = `
    <div class="content wide">
      <span class="eyebrow"><span class="dot"></span>復習用</span>
      <h1>要点一覧</h1>
      <p class="lead">全章の【ポイント】【注意】と、各章のまとめだけを集めました。テスト前やコードを書く前の見直しに。</p>
      <div class="filters">${filters
        .map(([key, label]) => `<button class="filter${f === key ? ' active' : ''}" data-filter="${key}">${label}<span class="count">${counts[key] || 0}</span></button>`)
        .join('')}</div>
      ${groups}
    </div>`;

  $$('.filter', main).forEach((btn) =>
    btn.addEventListener('click', () => {
      state.pointFilter = btn.dataset.filter;
      renderPoints();
    }),
  );

  layout.classList.add('no-toc');
  $('#toc').innerHTML = '';
  renderSidebar(null);
  setActiveNav('points');
}

/* -------------------------------------------------------------
  7. 検索
-------------------------------------------------------------- */
const search = {
  index: [],
  results: [],
  selected: 0,

  build() {
    this.index = [];
    for (const ch of state.chapters) {
      for (const s of ch.sections) {
        const text = s.blocks
          .map((b) => (b.type === 'prose' ? b.lines.join(' ') : b.type === 'callout' ? b.items.join(' ') : b.code))
          .join(' ')
          .replace(/\s+/g, ' ');
        this.index.push({ ch, s, title: s.title, text });
      }
    }
  },

  open() {
    $('#search').hidden = false;
    const input = $('#search-input');
    input.value = '';
    this.query('');
    input.focus();
  },

  close() {
    $('#search').hidden = true;
  },

  query(q) {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = $('#search-results');
    if (!words.length) {
      this.results = [];
      list.innerHTML = '<li class="none">章のタイトル・解説・コードから探せます</li>';
      return;
    }
    this.results = this.index
      .map((item) => {
        const title = item.title.toLowerCase();
        const text = item.text.toLowerCase();
        let score = 0;
        for (const w of words) {
          if (title.includes(w)) score += 10;
          else if (text.includes(w)) score += 1;
          else return null;
        }
        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((r) => r.item);

    this.selected = 0;
    if (!this.results.length) {
      list.innerHTML = '<li class="none">見つかりませんでした</li>';
      return;
    }
    list.innerHTML = this.results
      .map((r, i) => {
        const pos = r.text.toLowerCase().indexOf(words[0]);
        const snip = pos === -1 ? r.text.slice(0, 80) : (pos > 20 ? '…' : '') + r.text.slice(Math.max(0, pos - 20), pos + 60);
        return `
          <li class="${i === 0 ? 'sel' : ''}">
            <a href="#/ch/${r.ch.no}/${r.s.index}">
              <span class="where">${escapeHtml(r.ch.label)} ${escapeHtml(r.ch.title)}</span>
              <span class="title">${mark(`${r.s.number}. ${r.title}`, words)}</span>
              <span class="snip">${mark(snip, words)}</span>
            </a>
          </li>`;
      })
      .join('');
  },

  move(step) {
    if (!this.results.length) return;
    this.selected = (this.selected + step + this.results.length) % this.results.length;
    $$('#search-results li').forEach((li, i) => li.classList.toggle('sel', i === this.selected));
    $$('#search-results li')[this.selected].scrollIntoView({ block: 'nearest' });
  },

  go() {
    const r = this.results[this.selected];
    if (!r) return;
    this.close();
    navigate(`#/ch/${r.ch.no}/${r.s.index}`);
  },
};

function mark(text, words) {
  let html = escapeHtml(text);
  for (const w of words) {
    const re = new RegExp(escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    html = html.replace(re, (m) => `<mark>${m}</mark>`);
  }
  return html;
}

/* -------------------------------------------------------------
  8. ルーティング（#/ch/5/2 → 第5章のセクション2）
-------------------------------------------------------------- */
let currentChapterNo = null;

function navigate(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function route() {
  document.body.classList.remove('nav-open');
  const parts = location.hash.replace(/^#\/?/, '').split('/');

  if (parts[0] === 'ch') {
    const chapter = state.chapters.find((c) => String(c.no) === parts[1]);
    if (chapter) {
      const sec = parts[2] !== undefined && parts[2] !== '' ? Number(parts[2]) : undefined;
      if (currentChapterNo === chapter.no && document.getElementById('chapter')) {
        // 同じ章の中の移動はスクロールだけ
        if (sec !== undefined) {
          const target = $(`#s-${sec}`);
          if (target) {
            target.classList.remove('flash');
            void target.offsetWidth;
            target.classList.add('flash');
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      currentChapterNo = chapter.no;
      document.title = `${chapter.label} ${chapter.title} | JavaScript 学習ノート まとめ`;
      renderChapter(chapter, sec);
      return;
    }
  }

  currentChapterNo = null;
  if (state.observer) state.observer.disconnect();
  if (parts[0] === 'quiz' && typeof renderQuizRoute === 'function') {
    renderQuizRoute(parts.slice(1));
    window.scrollTo(0, 0);
    return;
  }
  if (parts[0] === 'points') {
    document.title = '要点一覧 | JavaScript 学習ノート まとめ';
    renderPoints();
  } else {
    document.title = 'JavaScript 学習ノート まとめ';
    renderHome();
  }
  window.scrollTo(0, 0);
}

/* -------------------------------------------------------------
  9. はじめに実行する処理
-------------------------------------------------------------- */
function init() {
  const data = window.MATOME_DATA;
  if (!data || !Array.isArray(data.chapters) || !data.chapters.length) {
    main.replaceChildren($('#no-data').content.cloneNode(true));
    layout.classList.add('no-toc');
    return;
  }

  state.chapters = data.chapters.map(parseChapter);
  $('#generated-at').textContent = `データ更新: ${data.generatedAt}`;
  search.build();

  // テーマ切り替え
  $('#theme-btn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('matome-theme', next);
  });

  // スマートフォン用のメニュー
  $('#menu-btn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));

  // 検索
  $('#search-btn').addEventListener('click', () => search.open());
  $('#search').addEventListener('click', (e) => {
    if (e.target.id === 'search') search.close();
    if (e.target.closest('#search-results a')) search.close();
  });
  $('#search-input').addEventListener('input', (e) => search.query(e.target.value));
  $('#search-input').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      search.move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      search.move(-1);
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      search.go();
    }
  });

  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      search.open();
    } else if (e.key === 'Escape') {
      search.close();
      document.body.classList.remove('nav-open');
    }
  });

  window.addEventListener('hashchange', route);
  route();
}

// quiz.js など後から読み込むスクリプトの準備が終わってから始める
document.addEventListener('DOMContentLoaded', init);
