'use strict';

/* =============================================================
  練習・テスト
  -------------------------------------------------------------
  ・選択問題 … quiz-bank.js に手で書いた問題
  ・出力予想 … main.js の console.log の行から自動で作る（答えは実際の実行結果）
  ・穴埋め   … main.js のコードからキーワードやメソッド名を隠して自動で作る
  ・コーディング練習 … 書いたコードを Web Worker で実行し、テストで確認する
  app.js の関数（highlight, inline, escapeHtml, store, runner など）を使います。
============================================================= */

const QUIZ_TYPES = {
  choice: '選択問題',
  output: '出力予想',
  fill: '穴埋め',
};

const quizStore = {
  stats: store.read('matome-quiz-stats', {}), // 問題 id → { c: 正解数, w: 不正解数, last: 1 | 0, ch: 章 }
  history: store.read('matome-quiz-history', []), // 最近のテスト結果
  solved: store.read('matome-quiz-solved', {}), // クリアしたコーディング課題
  drafts: store.read('matome-quiz-drafts', {}), // 書きかけのコード

  record(question, ok) {
    const s = this.stats[question.id] || { c: 0, w: 0, last: 0, ch: question.ch.no };
    if (ok) s.c++;
    else s.w++;
    s.last = ok ? 1 : 0;
    s.ch = question.ch.no;
    this.stats[question.id] = s;
    store.write('matome-quiz-stats', this.stats);
  },
  addHistory(entry) {
    this.history.unshift(entry);
    this.history = this.history.slice(0, 20);
    store.write('matome-quiz-history', this.history);
  },
  markSolved(id) {
    this.solved[id] = Date.now();
    store.write('matome-quiz-solved', this.solved);
  },
  saveDraft(id, code) {
    this.drafts[id] = code;
    store.write('matome-quiz-drafts', this.drafts);
  },
  isWeak(question) {
    const s = this.stats[question.id];
    return Boolean(s && s.last === 0);
  },
};

const quiz = {
  pool: null,
  preparing: null,
  session: null,
  random: null,
  settings: store.read('matome-quiz-settings', { chapters: null, count: 10, types: ['choice', 'output', 'fill'] }),
};

const shuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const chapterByNo = (no) => state.chapters.find((c) => c.no === no);

/* -------------------------------------------------------------
  1. 問題を集める
-------------------------------------------------------------- */
function runChapterAsync(chapter) {
  return new Promise((resolve) => {
    const cached = runner.results.get(chapter.no);
    if (cached && cached.done) {
      resolve(cached);
      return;
    }
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    runner.run(chapter, (result) => {
      if (result.done) finish(result);
    });
    setTimeout(() => finish(runner.results.get(chapter.no) || { logs: new Map() }), 5000);
  });
}

function preparePool(onProgress) {
  if (quiz.pool) return Promise.resolve(quiz.pool);
  if (!quiz.preparing) {
    quiz.preparing = (async () => {
      const pool = [];
      const bank = (window.QUIZ_BANK && window.QUIZ_BANK.questions) || [];
      for (const b of bank) {
        const ch = chapterByNo(b.chapter);
        if (ch) pool.push(fromBank(b, ch));
      }
      let done = 0;
      for (const ch of state.chapters) {
        if (onProgress) onProgress(done, state.chapters.length);
        const result = await runChapterAsync(ch);
        pool.push(...outputQuestions(ch, result), ...fillQuestions(ch));
        done++;
      }
      quiz.pool = pool;
      return pool;
    })();
  }
  return quiz.preparing;
}

function fromBank(b, ch) {
  return {
    id: `b:${b.id}`,
    type: 'choice',
    ch,
    sec: null,
    prompt: b.q,
    code: b.code ? b.code.split('\n').map((text) => ({ text })) : null,
    choices: b.choices,
    answer: b.choices[b.answer],
    explain: b.explain,
  };
}

// 1 行を「コード部分」と「行末コメント」に分け、文字列とコメントを空白で隠した行も作る
function scanLine(line) {
  let masked = '';
  let quote = null;
  let commentAt = -1;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      masked += ' ';
      if (c === '\\') {
        masked += ' ';
        i++;
      } else if (c === quote) {
        quote = null;
      }
      continue;
    }
    if (c === '/' && line[i + 1] === '/') {
      commentAt = i;
      break;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      masked += ' ';
      continue;
    }
    masked += c;
  }
  const code = commentAt === -1 ? line : line.slice(0, commentAt);
  const comment = commentAt === -1 ? '' : line.slice(commentAt + 2).trim();
  let depth = 0;
  for (const c of masked) {
    if (c === '(') depth++;
    else if (c === ')') depth--;
  }
  return { code: code.replace(/\s+$/, ''), comment, masked: masked.padEnd(line.length, ' '), depth };
}

/* ---------- 出力予想 ---------- */
function outputQuestions(ch, result) {
  const questions = [];
  for (const sec of ch.sections) {
    if (sec.isSummary) continue;
    const codeBlocks = sec.blocks.filter((b) => b.type === 'code');

    codeBlocks.forEach((block, bi) => {
      const lines = block.code.split('\n');
      const logs = (result.logs.get(block.id) || []).filter((l) => l.level === 'log');
      const statements = [];

      for (let i = 0; i < lines.length; i++) {
        if (!/^console\.log\(/.test(lines[i])) continue;
        let end = i;
        let depth = scanLine(lines[i]).depth;
        while (depth > 0 && end + 1 < lines.length) {
          end++;
          depth += scanLine(lines[end]).depth;
        }
        if (depth !== 0) continue;
        const text = lines.slice(i, end + 1).join(' ');
        const m = text.match(/^console\.log\(\s*'([^'\\]*)'\s*,/);
        if (!m) continue;
        statements.push({ start: i, end, label: m[1], comment: scanLine(lines[end]).comment });
        i = end;
      }

      const labels = [...new Set(statements.map((s) => s.label))];
      for (const label of labels) {
        const same = statements.filter((s) => s.label === label);
        const matched = logs.filter((l) => l.text === label || l.text.startsWith(`${label} `));
        const mentions = block.code.split(`'${label}'`).length - 1;
        // ループの中などで出力の数と行の数が合わないときは使わない
        if (matched.length !== same.length || mentions !== same.length) continue;

        same.forEach((s, k) => {
          const answer = matched[k].text.slice(label.length + 1);
          if (!answer || answer.length > 70 || answer.includes('\n')) return;

          // 表示するコード: 同じ節のそれより前のコード + 対象の行まで（対象行のコメントは消す）
          const context = [];
          codeBlocks.slice(0, bi).forEach((prev) => {
            prev.code.split('\n').forEach((text) => context.push({ text }));
            context.push({ text: '' });
          });
          lines.slice(0, s.end + 1).forEach((text, idx) => {
            const target = idx >= s.start;
            context.push({ text: target && idx === s.end ? scanLine(text).code : text, target });
          });
          let code = context;
          if (code.length > 36) code = [{ text: '// …（前のコードは省略）', omitted: true }, ...code.slice(-35)];

          questions.push({
            id: `o:${ch.no}:${block.id}:${s.start}`,
            type: 'output',
            ch,
            sec,
            prompt: 'ハイライトした行の console.log は、何を表示しますか？',
            label,
            code,
            answer,
            explain: outputExplain(s.comment, answer),
          });
        });
      }
    });
  }
  return questions;
}

function outputExplain(comment, answer) {
  if (!comment) return '';
  if (comment === answer) return '';
  if (comment.startsWith(answer)) {
    const rest = comment.slice(answer.length).trim().replace(/^[（(]/, '').replace(/[）)]$/, '');
    return rest;
  }
  return comment;
}

/* ---------- 穴埋め ---------- */
// 前に「.」が必要なメソッド名（変数名と区別するため）
const FILL_METHODS = [
  'hasOwn', 'getPrototypeOf', 'setPrototypeOf', 'create', 'hasOwnProperty', 'defineProperty',
  'getOwnPropertyDescriptor', 'freeze', 'isFrozen', 'keys', 'values', 'entries', 'assign', 'bind',
  'call', 'apply', 'prototype', '__proto__', 'forEach', 'push', 'pop', 'isArray', 'target',
];
// キーワード（前に「.」がないもの）
const FILL_KEYWORDS = [
  'structuredClone', 'extends', 'super', 'static', 'constructor', 'get', 'set', 'typeof', 'instanceof',
  'new', 'this', 'throw', 'catch', 'finally', 'break', 'continue', 'delete', 'in', 'of', 'class',
  'return', 'switch', 'case', 'default', 'while', 'do', 'var',
];
const FILL_OPERATORS = ['??', '?.', '===', '!==', '...', '=>'];

function fillCandidates(line) {
  const { masked } = scanLine(line);
  const found = [];
  const re = /[A-Za-z_$][\w$]*/g;
  let m;
  while ((m = re.exec(masked))) {
    const word = m[0];
    const before = masked[m.index - 1];
    if (before === '.' && FILL_METHODS.includes(word)) {
      if (word === 'target' && !/new\.$/.test(masked.slice(0, m.index))) continue;
      found.push({ word, at: m.index, rank: FILL_METHODS.indexOf(word) });
    } else if (before !== '.' && FILL_KEYWORDS.includes(word)) {
      found.push({ word, at: m.index, rank: 30 + FILL_KEYWORDS.indexOf(word) });
    }
  }
  for (const op of FILL_OPERATORS) {
    let at = masked.indexOf(op);
    while (at !== -1) {
      if (!(op === '=>' && masked[at - 1] === '=') && !(op === '?.' && /\d/.test(masked[at + 2] || ''))) {
        found.push({ word: op, at, rank: 40 + FILL_OPERATORS.indexOf(op) });
      }
      at = masked.indexOf(op, at + op.length);
    }
  }
  // 文字列やコメントの中に同じ語があると答えが見えてしまうので除く
  return found.filter((f) => line.split(f.word).length - 1 === 1).sort((a, b) => a.rank - b.rank);
}

function fillQuestions(ch) {
  const questions = [];
  for (const sec of ch.sections) {
    if (sec.isSummary) continue;
    for (const block of sec.blocks) {
      if (block.type !== 'code') continue;
      const lines = block.code.split('\n');
      const options = [];
      lines.forEach((line, idx) => {
        if (!line.trim() || /^\s*\/\//.test(line)) return;
        const cands = fillCandidates(line);
        if (cands.length) options.push({ idx, cand: cands[0] });
      });
      // 1 つのコードから最大 2 問（めずらしい語を優先）
      options
        .sort((a, b) => a.cand.rank - b.cand.rank)
        .slice(0, 2)
        .forEach(({ idx, cand }) => {
          const from = Math.max(0, idx - 8);
          const to = Math.min(lines.length, idx + 4);
          const code = lines.slice(from, to).map((text, k) => ({ text, target: from + k === idx }));
          questions.push({
            id: `f:${ch.no}:${block.id}:${idx}:${cand.word}`,
            type: 'fill',
            ch,
            sec,
            prompt: '空欄に入るコードを入力してください。',
            code,
            blank: { line: idx - from, at: cand.at, word: cand.word },
            answer: cand.word,
            explain: '',
          });
        });
    }
  }
  return questions;
}

/* ---------- 出力予想の選択肢 ---------- */
const BOOL = /^(true|false)$/;
const NUM = /^-?(\d+(\.\d+)?(e[+-]?\d+)?|NaN|Infinity)$/;

function kindOf(answer) {
  if (BOOL.test(answer)) return 'bool';
  if (NUM.test(answer)) return 'num';
  if (/^(undefined|null)$/.test(answer)) return 'nil';
  if (/^[A-Z]\w*Error\b/.test(answer)) return 'err';
  if (/^[[{]|^\w+ \{|^\[/.test(answer)) return 'obj';
  const parts = answer.split(' ');
  if (parts.length >= 2 && parts.length <= 3 && parts.every((p) => BOOL.test(p) || NUM.test(p) || /^(undefined|null)$/.test(p))) return 'multi';
  return 'str';
}

function variantsOf(part) {
  if (part === 'true') return ['false'];
  if (part === 'false') return ['true'];
  if (part === 'undefined') return ['null'];
  if (part === 'null') return ['undefined'];
  if (NUM.test(part) && Number.isFinite(Number(part))) {
    const n = Number(part);
    return [String(n + 1), String(n - 1), String(n * 2)];
  }
  return ['undefined'];
}

function outputChoices(q) {
  const kind = kindOf(q.answer);
  if (kind === 'bool') return ['true', 'false'];

  let synth = [];
  if (kind === 'num') synth = [...variantsOf(q.answer), 'NaN', 'undefined'];
  if (kind === 'nil') synth = ['undefined', 'null', "''", 'エラーになる'];
  if (kind === 'err') synth = ['TypeError', 'ReferenceError', 'RangeError', 'SyntaxError'];
  if (kind === 'multi') {
    const parts = q.answer.split(' ');
    parts.forEach((p, i) => variantsOf(p).forEach((v) => synth.push(parts.map((x, j) => (i === j ? v : x)).join(' '))));
    synth.push(parts.map((p) => variantsOf(p)[0]).join(' '));
  }

  const outputs = quiz.pool.filter((p) => p.type === 'output' && p.answer !== q.answer && kindOf(p.answer) === kind);
  const sameChapter = shuffle(outputs.filter((p) => p.ch === q.ch).map((p) => p.answer));
  const others = shuffle(outputs.map((p) => p.answer));

  const picked = new Set([q.answer]);
  const order = kind === 'str' || kind === 'obj' ? [...sameChapter, ...others] : [...shuffle(synth), ...sameChapter, ...others];
  for (const c of [...order, 'undefined', 'エラーになる', 'null']) {
    if (picked.size >= 4) break;
    picked.add(c);
  }
  return shuffle([...picked]);
}

function prepareQuestion(q) {
  const p = { ...q, response: null, correct: null };
  if (q.type === 'choice') p.options = shuffle(q.choices);
  if (q.type === 'output') p.options = outputChoices(q);
  return p;
}

/* -------------------------------------------------------------
  2. 問題の表示
-------------------------------------------------------------- */
function renderQuizCode(q) {
  const html = highlight(q.code.map((l) => l.text).join('\n'));
  const rows = q.code.map((l, i) => {
    let body = html[i] || ' ';
    if (q.type === 'fill' && q.blank && i === q.blank.line) {
      const text = l.text;
      const before = highlight(text.slice(0, q.blank.at))[0] || '';
      const after = highlight(text.slice(q.blank.at + q.blank.word.length))[0] || '';
      const width = Math.max(q.blank.word.length, 3) + 2;
      body = `${before}<input class="blank" id="blank-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${width}ch" aria-label="空欄" />${after}`;
    }
    const cls = ['line', l.target ? 'hl' : '', l.omitted ? 'omitted' : ''].join(' ').trim();
    return `<span class="${cls}">${body || ' '}</span>`;
  });
  return `<div class="code quiz-code"><pre><code>${rows.join('')}</code></pre></div>`;
}

function questionHeader(q, position) {
  return `
    <div class="q-meta">
      <span class="q-type t-${q.type}">${QUIZ_TYPES[q.type]}</span>
      <span>${escapeHtml(q.ch.label)} ${escapeHtml(q.ch.title)}${q.sec ? ` ・ ${escapeHtml(q.sec.title)}` : ''}</span>
      ${position ? `<span class="q-pos">${position}</span>` : ''}
    </div>`;
}

function renderQuestionBody(q) {
  let html = `<h2 class="q-prompt">${inline(q.prompt)}</h2>`;
  if (q.code) html += renderQuizCode(q);

  if (q.type === 'fill') {
    html += `
      <p class="q-hint">ヒント: ${q.answer.length} 文字 ・ 行末のコメントは実行結果です</p>
      <div class="q-fill-actions">
        <button class="btn" type="button" data-act="check">答え合わせ <kbd>Enter</kbd></button>
        <button class="btn ghost" type="button" data-act="giveup">わからない</button>
      </div>`;
  } else {
    const mono = q.type === 'output';
    html += `<div class="choices${mono ? ' mono' : ''}">${q.options
      .map(
        (opt, i) => `
        <button class="choice" type="button" data-i="${i}">
          <span class="key">${i + 1}</span>
          <span class="txt">${mono ? escapeHtml(opt) : inline(opt)}</span>
        </button>`,
      )
      .join('')}</div>`;
  }
  html += '<div class="q-feedback" id="q-feedback" hidden></div>';
  return html;
}

// 答えを判定して画面に反映する
function answerQuestion(q, response) {
  if (q.correct !== null) return;
  q.response = response;
  q.correct = q.type === 'fill' ? response.trim() === q.answer : response === q.answer;
  quizStore.record(q, q.correct);
  if (quiz.onAnswer) quiz.onAnswer(q);

  const card = $('#quiz-card');
  if (q.type === 'fill') {
    const input = $('#blank-input', card);
    input.value = q.correct ? q.answer : response.trim() || '';
    input.readOnly = true;
    input.classList.add(q.correct ? 'right' : 'wrong');
    $$('.q-fill-actions button', card).forEach((b) => (b.disabled = true));
  } else {
    $$('.choice', card).forEach((btn) => {
      const opt = q.options[Number(btn.dataset.i)];
      btn.disabled = true;
      if (opt === q.answer) btn.classList.add('right');
      else if (opt === response) btn.classList.add('wrong');
    });
  }

  const fb = $('#q-feedback', card);
  const answerHtml = q.type === 'choice' ? inline(q.answer) : `<code>${escapeHtml(q.answer)}</code>`;
  fb.hidden = false;
  fb.className = `q-feedback ${q.correct ? 'ok' : 'ng'}`;
  fb.innerHTML = `
    <p class="verdict">${q.correct ? `${ICONS.check}正解！` : `${ICONS.warn}不正解… 正解は ${answerHtml}`}</p>
    ${q.explain ? `<p class="explain">${inline(q.explain)}</p>` : ''}
    ${q.sec ? `<a class="read-link" href="#/ch/${q.ch.no}/${q.sec.index}">${ICONS.book}「${escapeHtml(q.sec.title)}」を読み直す</a>` : `<a class="read-link" href="#/ch/${q.ch.no}">${ICONS.book}${escapeHtml(q.ch.label)}を読み直す</a>`}`;

  const next = $('#q-next');
  if (next) {
    next.hidden = false;
    next.focus();
  }
}

function bindQuestion(q) {
  const card = $('#quiz-card');
  card.addEventListener('click', (e) => {
    const choice = e.target.closest('.choice');
    if (choice && !choice.disabled) answerQuestion(q, q.options[Number(choice.dataset.i)]);
    const act = e.target.closest('[data-act]');
    if (act && act.dataset.act === 'check') answerQuestion(q, $('#blank-input').value);
    if (act && act.dataset.act === 'giveup') answerQuestion(q, '');
  });
  const input = $('#blank-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        if (q.correct === null) answerQuestion(q, input.value);
        else $('#q-next')?.click();
      }
    });
    setTimeout(() => input.focus(), 0);
  }
}

// 数字キーで選択、Enter で次へ
document.addEventListener('keydown', (e) => {
  const card = document.getElementById('quiz-card');
  if (!card || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || !$('#search').hidden) return;
  if (/^[1-4]$/.test(e.key)) {
    const btn = $(`.choice[data-i="${Number(e.key) - 1}"]`, card);
    if (btn && !btn.disabled) btn.click();
  } else if (e.key === 'Enter' && document.activeElement.id !== 'q-next') {
    const next = $('#q-next');
    if (next && !next.hidden) {
      e.preventDefault();
      next.click();
    }
  }
});

/* -------------------------------------------------------------
  3. 画面: ハブ（#/quiz）
-------------------------------------------------------------- */
function quizShell(html, wide = true) {
  main.innerHTML = `<div class="content${wide ? ' wide' : ''} quiz">${html}</div>`;
  layout.classList.add('no-toc');
  $('#toc').innerHTML = '';
  renderSidebar(null);
  setActiveNav('quiz');
}

function renderLoading(text) {
  quizShell(`<div class="quiz-loading"><span class="spinner"></span><p id="quiz-loading-text">${escapeHtml(text)}</p></div>`);
}

async function withPool(render) {
  if (!quiz.pool) {
    renderLoading('問題を準備しています…');
    await preparePool((done, total) => {
      const el = $('#quiz-loading-text');
      if (el) el.textContent = `各章のコードを実行して問題を作っています…（${done} / ${total}）`;
    });
    if (!location.hash.startsWith('#/quiz')) return; // 準備中に別のページへ移動した
  }
  render();
}

function chapterAccuracy() {
  const by = new Map();
  for (const s of Object.values(quizStore.stats)) {
    const a = by.get(s.ch) || { c: 0, n: 0 };
    a.c += s.last;
    a.n++;
    by.set(s.ch, a);
  }
  return by;
}

function renderQuizHub() {
  const pool = quiz.pool;
  const stats = Object.values(quizStore.stats);
  const answered = stats.length;
  const correctNow = stats.filter((s) => s.last === 1).length;
  const weak = pool.filter((q) => quizStore.isWeak(q)).length;
  const exercises = (window.QUIZ_BANK && window.QUIZ_BANK.exercises) || [];
  const solved = exercises.filter((e) => quizStore.solved[e.id]).length;
  const typeCount = (t) => pool.filter((q) => q.type === t).length;

  const s = quiz.settings;
  const selected = s.chapters || state.chapters.map((c) => c.no);
  const acc = chapterAccuracy();

  const unfinished = quiz.session && !quiz.session.finished;

  const chapterBars = state.chapters
    .map((ch) => {
      const a = acc.get(ch.no);
      const total = pool.filter((q) => q.ch === ch).length;
      const pct = a ? Math.round((a.c / a.n) * 100) : 0;
      return `
        <li>
          <a href="#/quiz/test/ch/${ch.no}" title="${escapeHtml(ch.label)}のテストを受ける">
            <span class="chip-no">${String(ch.no).padStart(2, '0')}</span>
            <span class="name">${escapeHtml(ch.title)}</span>
            <span class="bar"><span style="width:${pct}%"></span></span>
            <span class="pct">${a ? `${pct}%` : '—'}</span>
            <span class="sub">${a ? a.n : 0} / ${total} 問</span>
          </a>
        </li>`;
    })
    .join('');

  const history = quizStore.history.length
    ? `<ul class="history">${quizStore.history
        .slice(0, 6)
        .map(
          (h) => `
          <li>
            <span class="score">${h.score} / ${h.total}</span>
            <span class="bar"><span style="width:${Math.round((h.score / h.total) * 100)}%"></span></span>
            <span class="meta">${escapeHtml(h.title)}</span>
            <span class="date">${escapeHtml(h.date)}</span>
          </li>`,
        )
        .join('')}</ul>`
    : '<p class="muted">まだテストの記録はありません。</p>';

  quizShell(`
    <span class="eyebrow"><span class="dot"></span>練習・テスト</span>
    <h1>手を動かして、<span class="grad">理解を確かめる。</span></h1>
    <p class="lead">テストで理解度を確認したり、ランダムに出る問題を解いたり、実際にコードを書いたりして復習できます。出力予想と穴埋めの問題は、各章の <code>main.js</code> から自動で作られます。</p>

    ${
      unfinished
        ? `<div class="continue"><div class="text"><small>テストの途中です</small><strong>${escapeHtml(quiz.session.title)}（${quiz.session.index + 1} / ${quiz.session.questions.length} 問目）</strong></div><a class="btn" href="#/quiz/test">${ICONS.play}続ける</a></div>`
        : ''
    }

    <div class="stats">
      <div class="stat"><span class="num">${pool.length}</span><span class="cap">問題（選択 ${typeCount('choice')} ・ 出力予想 ${typeCount('output')} ・ 穴埋め ${typeCount('fill')}）</span></div>
      <div class="stat"><span class="num">${answered}</span><span class="cap">解いたことのある問題</span></div>
      <div class="stat"><span class="num">${answered ? Math.round((correctNow / answered) * 100) : 0}%</span><span class="cap">直近の正答率</span></div>
      <div class="stat"><span class="num">${solved} / ${exercises.length}</span><span class="cap">クリアしたコーディング課題</span></div>
    </div>

    <div class="modes">
      <section class="mode mode-test">
        <div class="mode-head"><span class="mode-icon">${ICONS.check}</span><div><h2>理解度テスト</h2><p>範囲と問題数を選んで挑戦。最後に結果と復習ポイントが表示されます。</p></div></div>
        <div class="field">
          <span class="field-label">出題範囲</span>
          <div class="chips" id="ch-chips">
            <button type="button" class="chip-toggle all${selected.length === state.chapters.length ? ' on' : ''}" data-ch="all">すべて</button>
            ${state.chapters.map((ch) => `<button type="button" class="chip-toggle${selected.includes(ch.no) ? ' on' : ''}" data-ch="${ch.no}" title="${escapeHtml(ch.title)}">${escapeHtml(ch.label)}</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">問題数</span>
          <div class="segmented" id="count-seg">${[5, 10, 20, 30].map((n) => `<button type="button" class="${s.count === n ? 'on' : ''}" data-n="${n}">${n} 問</button>`).join('')}</div>
        </div>
        <div class="field">
          <span class="field-label">出題形式</span>
          <div class="chips" id="type-chips">${Object.entries(QUIZ_TYPES)
            .map(([key, label]) => `<button type="button" class="chip-toggle${s.types.includes(key) ? ' on' : ''}" data-type="${key}">${label}</button>`)
            .join('')}</div>
        </div>
        <div class="mode-actions">
          <button class="btn" type="button" id="start-test">${ICONS.play}テストを始める</button>
          <button class="btn ghost" type="button" id="start-weak" ${weak ? '' : 'disabled'}>苦手な問題だけ（${weak}）</button>
        </div>
        <p class="field-note" id="test-note"></p>
      </section>

      <div class="mode-col">
        <a class="mode mode-link" href="#/quiz/random">
          <div class="mode-head"><span class="mode-icon">${ICONS.play}</span><div><h2>ランダム一問一答</h2><p>全範囲からランダムに 1 問ずつ。連続正解を目指しましょう。すき間時間の復習に。</p></div></div>
        </a>
        <a class="mode mode-link" href="#/quiz/code">
          <div class="mode-head"><span class="mode-icon code-icon">{ }</span><div><h2>コーディング練習</h2><p>問題文どおりに関数を書いて、自動テストで確認。実際に手を動かして身につけます。</p></div></div>
          <div class="card-foot"><div class="bar"><span style="width:${exercises.length ? Math.round((solved / exercises.length) * 100) : 0}%"></span></div><span class="pct">${solved} / ${exercises.length}</span></div>
        </a>
      </div>
    </div>

    <div class="quiz-columns">
      <section>
        <div class="section-label"><h2>章ごとの正答率</h2><span>クリックでその章のテスト</span></div>
        <ul class="acc-list">${chapterBars}</ul>
      </section>
      <section>
        <div class="section-label"><h2>最近のテスト</h2></div>
        ${history}
      </section>
    </div>`);

  const saveSettings = () => store.write('matome-quiz-settings', quiz.settings);
  const updateNote = () => {
    const cands = candidates(quiz.settings);
    $('#test-note').textContent = cands.length ? `この条件の問題は ${cands.length} 問あります` : 'この条件に当てはまる問題がありません';
    $('#start-test').disabled = !cands.length;
  };

  $('#ch-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-toggle');
    if (!btn) return;
    let list = quiz.settings.chapters || state.chapters.map((c) => c.no);
    if (btn.dataset.ch === 'all') {
      list = list.length === state.chapters.length ? [] : state.chapters.map((c) => c.no);
    } else {
      const no = Number(btn.dataset.ch);
      list = list.includes(no) ? list.filter((n) => n !== no) : [...list, no];
    }
    quiz.settings.chapters = list;
    $$('.chip-toggle', $('#ch-chips')).forEach((b) => {
      b.classList.toggle('on', b.dataset.ch === 'all' ? list.length === state.chapters.length : list.includes(Number(b.dataset.ch)));
    });
    saveSettings();
    updateNote();
  });

  $('#count-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    quiz.settings.count = Number(btn.dataset.n);
    $$('button', $('#count-seg')).forEach((b) => b.classList.toggle('on', b === btn));
    saveSettings();
  });

  $('#type-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-toggle');
    if (!btn) return;
    const t = btn.dataset.type;
    const types = quiz.settings.types.includes(t) ? quiz.settings.types.filter((x) => x !== t) : [...quiz.settings.types, t];
    quiz.settings.types = types;
    btn.classList.toggle('on', types.includes(t));
    saveSettings();
    updateNote();
  });

  $('#start-test').addEventListener('click', () => {
    startSession({ ...quiz.settings, title: testTitle(quiz.settings.chapters) });
  });
  $('#start-weak').addEventListener('click', () => {
    startSession({ chapters: null, types: Object.keys(QUIZ_TYPES), count: 20, weakOnly: true, title: '苦手な問題の復習' });
  });

  updateNote();
}

function testTitle(chapters) {
  if (!chapters || chapters.length === state.chapters.length) return '全範囲のテスト';
  if (chapters.length === 1) {
    const ch = chapterByNo(chapters[0]);
    return `${ch.label} ${ch.title}のテスト`;
  }
  return `${chapters
    .slice()
    .sort((a, b) => a - b)
    .map((n) => `第${n}章`)
    .join('・')}のテスト`;
}

function candidates(config) {
  const chapters = config.chapters || state.chapters.map((c) => c.no);
  const types = config.types || Object.keys(QUIZ_TYPES);
  return quiz.pool.filter((q) => chapters.includes(q.ch.no) && types.includes(q.type) && (!config.weakOnly || quizStore.isWeak(q)));
}

// 形式ごとにバランスよく選ぶ
function pickQuestions(list, count) {
  const byType = new Map();
  for (const q of shuffle(list)) {
    if (!byType.has(q.type)) byType.set(q.type, []);
    byType.get(q.type).push(q);
  }
  const picked = [];
  while (picked.length < count && [...byType.values()].some((l) => l.length)) {
    for (const l of shuffle([...byType.values()])) {
      if (l.length && picked.length < count) picked.push(l.pop());
    }
  }
  return shuffle(picked);
}

/* -------------------------------------------------------------
  4. 画面: 理解度テスト（#/quiz/test）
-------------------------------------------------------------- */
function startSession(config, questions, replace = false) {
  const list = questions || pickQuestions(candidates(config), config.count || 10);
  if (!list.length) return;
  quiz.session = {
    title: config.title || 'テスト',
    questions: list.map(prepareQuestion),
    index: 0,
    finished: false,
    started: Date.now(),
  };
  if (replace) {
    // 「この章のテスト」のリンクから来たときは履歴を増やさない（戻るで再出題されないように）
    history.replaceState(null, '', '#/quiz/test');
    renderTest();
  } else {
    navigate('#/quiz/test');
  }
}

function renderTest() {
  const session = quiz.session;
  if (!session) {
    navigate('#/quiz');
    return;
  }
  if (session.finished) {
    renderResult();
    return;
  }

  quiz.onAnswer = null;
  const q = session.questions[session.index];
  const total = session.questions.length;
  const done = session.questions.filter((x) => x.correct !== null).length;
  const isLast = session.index === total - 1;

  quizShell(
    `
    <div class="quiz-top">
      <a class="back" href="#/quiz">← 練習・テスト</a>
      <span class="quiz-title">${escapeHtml(session.title)}</span>
      <span class="quiz-count">${session.index + 1} / ${total}</span>
    </div>
    <div class="bar quiz-bar"><span style="width:${(done / total) * 100}%"></span></div>
    <article class="quiz-card" id="quiz-card">
      ${questionHeader(q)}
      ${renderQuestionBody(q)}
    </article>
    <div class="quiz-nav">
      <button class="btn ghost" type="button" id="q-quit">テストをやめる</button>
      <button class="btn" type="button" id="q-next" ${q.correct === null ? 'hidden' : ''}>${isLast ? '結果を見る' : '次の問題へ'} <kbd>Enter</kbd></button>
    </div>`,
    false,
  );

  bindQuestion(q);
  if (q.correct !== null) restoreAnswered(q);

  $('#q-next').addEventListener('click', () => {
    $('.quiz-bar > span').style.width = `${((done + 1) / total) * 100}%`;
    if (isLast) finishSession();
    else {
      session.index++;
      renderTest();
      window.scrollTo(0, 0);
    }
  });
  $('#q-quit').addEventListener('click', () => {
    if (confirm('テストをやめますか？（ここまでの解答は記録されています）')) {
      quiz.session = null;
      navigate('#/quiz');
    }
  });
}

// 回答済みの問題に戻ってきたとき、表示を復元する
function restoreAnswered(q) {
  const saved = { response: q.response, correct: q.correct };
  q.correct = null;
  const record = quizStore.record;
  quizStore.record = () => {};
  answerQuestion(q, saved.response);
  quizStore.record = record;
}

function finishSession() {
  const session = quiz.session;
  session.finished = true;
  const score = session.questions.filter((q) => q.correct).length;
  const d = new Date();
  quizStore.addHistory({
    title: session.title,
    score,
    total: session.questions.length,
    date: `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
  });
  renderResult();
  window.scrollTo(0, 0);
}

function renderResult() {
  const session = quiz.session;
  const qs = session.questions;
  const score = qs.filter((q) => q.correct).length;
  const pct = Math.round((score / qs.length) * 100);
  const message =
    pct === 100 ? 'パーフェクト！完璧に理解できています。' : pct >= 80 ? 'よくできました！間違えた問題だけ見直しておきましょう。' : pct >= 50 ? 'あと一歩！解説と本文を読み直してから、もう一度挑戦してみましょう。' : 'まずは該当する節を読み直してから、もう一度挑戦してみましょう。';

  const byChapter = new Map();
  const byType = new Map();
  for (const q of qs) {
    const a = byChapter.get(q.ch) || { c: 0, n: 0 };
    a.c += q.correct ? 1 : 0;
    a.n++;
    byChapter.set(q.ch, a);
    const t = byType.get(q.type) || { c: 0, n: 0 };
    t.c += q.correct ? 1 : 0;
    t.n++;
    byType.set(q.type, t);
  }

  const wrong = qs.filter((q) => !q.correct);

  quizShell(
    `
    <div class="quiz-top"><a class="back" href="#/quiz">← 練習・テスト</a><span class="quiz-title">${escapeHtml(session.title)}</span></div>
    <section class="result-hero">
      <div class="score-ring" style="--p:${pct}"><div><strong>${score}</strong><span>/ ${qs.length}</span></div></div>
      <div>
        <p class="result-pct">正答率 ${pct}%</p>
        <p class="result-msg">${message}</p>
        <div class="mode-actions">
          ${wrong.length ? '<button class="btn" type="button" id="retry-wrong">間違えた問題をもう一度</button>' : ''}
          <a class="btn ghost" href="#/quiz">新しいテスト</a>
        </div>
      </div>
    </section>

    <div class="result-breakdown">
      <div>
        <h3>章ごと</h3>
        <ul>${[...byChapter]
          .sort((a, b) => a[0].no - b[0].no)
          .map(([ch, a]) => `<li><span>${escapeHtml(ch.label)} ${escapeHtml(ch.title)}</span><span class="bar"><span style="width:${(a.c / a.n) * 100}%"></span></span><b>${a.c}/${a.n}</b></li>`)
          .join('')}</ul>
      </div>
      <div>
        <h3>形式ごと</h3>
        <ul>${[...byType].map(([t, a]) => `<li><span>${QUIZ_TYPES[t]}</span><span class="bar"><span style="width:${(a.c / a.n) * 100}%"></span></span><b>${a.c}/${a.n}</b></li>`).join('')}</ul>
      </div>
    </div>

    <div class="section-label"><h2>ふりかえり</h2><span>クリックで解説を表示</span></div>
    <ol class="review">${qs.map((q, i) => reviewItem(q, i)).join('')}</ol>`,
    false,
  );

  $('#retry-wrong')?.addEventListener('click', () => startSession({ title: `${session.title}（間違えた問題）` }, wrong));
}

function reviewItem(q, i) {
  let summary;
  if (q.type === 'choice') summary = inline(q.prompt) + (q.code ? `<code class="snip">${escapeHtml(q.code.map((l) => l.text).join(' ').slice(0, 60))}…</code>` : '');
  else if (q.type === 'output') summary = `<code class="snip">${escapeHtml(q.code.filter((l) => l.target).map((l) => l.text.trim()).join(' '))}</code> の出力`;
  else {
    const line = q.code[q.blank.line].text;
    summary = `<code class="snip">${escapeHtml(`${line.slice(0, q.blank.at)}___${line.slice(q.blank.at + q.blank.word.length)}`.trim())}</code>`;
  }
  const your = q.response === '' ? '（わからない）' : q.response;
  return `
    <li class="${q.correct ? 'ok' : 'ng'}">
      <details>
        <summary>
          <span class="mark">${q.correct ? ICONS.check : '×'}</span>
          <span class="num">Q${i + 1}</span>
          <span class="q-type t-${q.type}">${QUIZ_TYPES[q.type]}</span>
          <span class="sum">${summary}</span>
        </summary>
        <div class="review-body">
          <p><span class="lbl">あなたの答え</span><code>${escapeHtml(your)}</code></p>
          <p><span class="lbl">正解</span><code>${escapeHtml(q.answer)}</code></p>
          ${q.explain ? `<p class="explain">${inline(q.explain)}</p>` : ''}
          <a class="read-link" href="#/ch/${q.ch.no}${q.sec ? `/${q.sec.index}` : ''}">${ICONS.book}${escapeHtml(q.ch.label)}${q.sec ? `「${escapeHtml(q.sec.title)}」` : ''}を読む</a>
        </div>
      </details>
    </li>`;
}

/* -------------------------------------------------------------
  5. 画面: ランダム一問一答（#/quiz/random）
-------------------------------------------------------------- */
function renderRandom() {
  if (!quiz.random) quiz.random = { streak: 0, best: store.read('matome-quiz-best-streak', 0), answered: 0, correct: 0, chapters: null, current: null };
  const r = quiz.random;
  const chapters = r.chapters || state.chapters.map((c) => c.no);
  const list = quiz.pool.filter((q) => chapters.includes(q.ch.no));

  if (!r.current || r.current.correct !== null) {
    // 直前と同じ問題を避けつつ、苦手な問題を少し多めに出す
    const weak = list.filter((q) => quizStore.isWeak(q));
    const from = weak.length && Math.random() < 0.3 ? weak : list;
    let q = from[Math.floor(Math.random() * from.length)];
    if (r.current && q.id === r.current.id && list.length > 1) q = list.find((x) => x.id !== q.id);
    r.current = q ? prepareQuestion(q) : null;
  }
  const q = r.current;

  quizShell(
    `
    <div class="quiz-top">
      <a class="back" href="#/quiz">← 練習・テスト</a>
      <span class="quiz-title">ランダム一問一答</span>
    </div>
    <div class="random-stats">
      <div><span class="num" id="r-streak">${r.streak}</span><span class="cap">連続正解</span></div>
      <div><span class="num">${r.best}</span><span class="cap">最高記録</span></div>
      <div><span class="num" id="r-score">${r.correct} / ${r.answered}</span><span class="cap">この回の正解</span></div>
    </div>
    <div class="chips random-filter" id="r-chips">
      ${state.chapters.map((ch) => `<button type="button" class="chip-toggle${chapters.includes(ch.no) ? ' on' : ''}" data-ch="${ch.no}">${escapeHtml(ch.label)}</button>`).join('')}
    </div>
    ${
      q
        ? `<article class="quiz-card" id="quiz-card">${questionHeader(q)}${renderQuestionBody(q)}</article>
           <div class="quiz-nav"><span></span><button class="btn" type="button" id="q-next" hidden>次の問題 <kbd>Enter</kbd></button></div>`
        : '<p class="muted">出題範囲を 1 つ以上選んでください。</p>'
    }`,
    false,
  );

  $('#r-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-toggle');
    if (!btn) return;
    const no = Number(btn.dataset.ch);
    const cur = r.chapters || state.chapters.map((c) => c.no);
    r.chapters = cur.includes(no) ? cur.filter((n) => n !== no) : [...cur, no];
    r.current = null;
    renderRandom();
  });

  if (!q) return;

  // 回答したら連続正解を更新する
  quiz.onAnswer = (answered) => {
    if (answered !== q || q.counted) return;
    q.counted = true;
    r.answered++;
    if (q.correct) {
      r.correct++;
      r.streak++;
      if (r.streak > r.best) {
        r.best = r.streak;
        store.write('matome-quiz-best-streak', r.best);
      }
    } else {
      r.streak = 0;
    }
    $('#r-streak').textContent = r.streak;
    $('#r-score').textContent = `${r.correct} / ${r.answered}`;
  };
  bindQuestion(q);

  $('#q-next').addEventListener('click', () => {
    renderRandom();
    window.scrollTo(0, 0);
  });
}

/* -------------------------------------------------------------
  6. 画面: コーディング練習（#/quiz/code, #/quiz/code/:id）
-------------------------------------------------------------- */
function exerciseList() {
  return ((window.QUIZ_BANK && window.QUIZ_BANK.exercises) || []).filter((e) => chapterByNo(e.chapter));
}

function renderExerciseList() {
  const list = exerciseList();
  const groups = state.chapters
    .map((ch) => {
      const items = list.filter((e) => e.chapter === ch.no);
      if (!items.length) return '';
      return `
        <section class="point-group">
          <h2><span class="chip-no">${String(ch.no).padStart(2, '0')}</span>${escapeHtml(ch.title)}</h2>
          <div class="ex-grid">${items
            .map(
              (e) => `
              <a class="ex-card${quizStore.solved[e.id] ? ' solved' : ''}" href="#/quiz/code/${e.id}">
                <span class="ex-state">${quizStore.solved[e.id] ? `${ICONS.check}クリア` : quizStore.drafts[e.id] ? '挑戦中' : '未挑戦'}</span>
                <h3>${escapeHtml(e.title)}</h3>
                <p>${inline(e.prompt.split('\n')[0])}</p>
              </a>`,
            )
            .join('')}</div>
        </section>`;
    })
    .join('');

  const solved = list.filter((e) => quizStore.solved[e.id]).length;
  quizShell(`
    <div class="quiz-top"><a class="back" href="#/quiz">← 練習・テスト</a></div>
    <span class="eyebrow"><span class="dot"></span>コーディング練習</span>
    <h1>書いて、動かして、確かめる。</h1>
    <p class="lead">問題文どおりに動くコードを書き、「実行してテスト」を押すと自動で答え合わせされます。書いたコードはこのブラウザーに自動で保存されます。</p>
    <div class="sidebar-progress ex-progress"><div class="label"><span>クリアした課題</span><strong>${solved} / ${list.length}</strong></div><div class="bar"><span style="width:${list.length ? (solved / list.length) * 100 : 0}%"></span></div></div>
    ${groups}`);
}

function renderExercise(id) {
  const list = exerciseList();
  const index = list.findIndex((e) => e.id === id);
  const ex = list[index];
  if (!ex) {
    navigate('#/quiz/code');
    return;
  }
  const ch = chapterByNo(ex.chapter);
  const prev = list[index - 1];
  const next = list[index + 1];
  const code = quizStore.drafts[ex.id] ?? ex.starter;

  quizShell(
    `
    <div class="quiz-top"><a class="back" href="#/quiz/code">← コーディング練習</a><span class="quiz-title">${escapeHtml(ch.label)} ${escapeHtml(ch.title)}</span>${quizStore.solved[ex.id] ? `<span class="solved-badge">${ICONS.check}クリア済み</span>` : ''}</div>
    <h1 class="ex-title">${escapeHtml(ex.title)}</h1>
    <div class="ex-prompt">${renderProse(ex.prompt.split('\n'))}</div>

    <div class="tests-preview">
      <p class="field-label">確認されること</p>
      <ul>${ex.tests.map((t) => `<li><code>${escapeHtml(t.call)}</code> → ${t.throws ? '例外が発生する' : `<code>${escapeHtml(t.expect)}</code>`}</li>`).join('')}</ul>
    </div>

    <div class="editor">
      <div class="code-head">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="lang">answer.js</span>
        <span class="editor-tip">Tab でインデント ・ Ctrl + Enter で実行</span>
      </div>
      <textarea id="editor" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="コードエディター">${escapeHtml(code)}</textarea>
    </div>

    <div class="ex-actions">
      <button class="btn" type="button" id="run-tests">${ICONS.play}実行してテスト</button>
      <button class="btn ghost" type="button" id="show-hint">ヒント</button>
      <button class="btn ghost" type="button" id="show-solution">解答例</button>
      <button class="btn ghost" type="button" id="reset-code">最初に戻す</button>
    </div>

    <aside class="callout note" id="hint" hidden>${ICONS.note}<div><p class="title">ヒント</p><p>${inline(ex.hint)}</p></div></aside>
    <div id="solution" hidden></div>
    <div id="test-result"></div>

    <nav class="pager">
      ${prev ? `<a class="prev" href="#/quiz/code/${prev.id}"><small>← 前の課題</small>${escapeHtml(prev.title)}</a>` : ''}
      ${next ? `<a class="next" href="#/quiz/code/${next.id}"><small>次の課題 →</small>${escapeHtml(next.title)}</a>` : ''}
    </nav>`,
    false,
  );

  const editor = $('#editor');
  const fit = () => {
    editor.style.height = 'auto';
    editor.style.height = `${Math.max(240, editor.scrollHeight + 4)}px`;
  };
  fit();

  let timer;
  editor.addEventListener('input', () => {
    fit();
    clearTimeout(timer);
    timer = setTimeout(() => quizStore.saveDraft(ex.id, editor.value), 300);
  });

  editor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      $('#run-tests').click();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: t, value } = editor;
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', s - 1) + 1;
        if (value.slice(lineStart, lineStart + 2) === '  ') {
          editor.setRangeText('', lineStart, lineStart + 2, 'preserve');
        }
      } else {
        editor.setRangeText('  ', s, t, 'end');
      }
      editor.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && !e.isComposing) {
      // 改行したら前の行のインデントを引き継ぐ
      e.preventDefault();
      const { selectionStart: s, selectionEnd: t, value } = editor;
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      let indent = value.slice(lineStart).match(/^ */)[0];
      if (/[{([]\s*$/.test(value.slice(lineStart, s))) indent += '  ';
      editor.setRangeText(`\n${indent}`, s, t, 'end');
      editor.dispatchEvent(new Event('input'));
    }
  });

  $('#show-hint').addEventListener('click', () => {
    $('#hint').hidden = !$('#hint').hidden;
  });
  $('#show-solution').addEventListener('click', () => {
    const box = $('#solution');
    if (box.hidden && !box.innerHTML) {
      box.innerHTML = `
        <div class="solution-head"><span class="field-label">解答例</span><button class="btn ghost small" type="button" id="use-solution">エディターに入れる</button></div>
        ${renderCode({ id: 'solution', startLine: 0, code: ex.solution.trimEnd() }, { no: 'x' })}`;
      $('#use-solution').addEventListener('click', () => {
        editor.value = ex.solution;
        editor.dispatchEvent(new Event('input'));
      });
      $('.copy-btn', box).addEventListener('click', (e) => copyText(ex.solution).then(() => (e.target.textContent = 'コピーしました')));
    }
    box.hidden = !box.hidden;
  });
  $('#reset-code').addEventListener('click', () => {
    if (!confirm('書いたコードを消して、最初の状態に戻しますか？')) return;
    editor.value = ex.starter;
    editor.dispatchEvent(new Event('input'));
  });

  $('#run-tests').addEventListener('click', async () => {
    const btn = $('#run-tests');
    btn.disabled = true;
    $('#test-result').innerHTML = '<p class="muted">実行しています…</p>';
    quizStore.saveDraft(ex.id, editor.value);
    const result = await runExercise(editor.value, ex.tests);
    btn.disabled = false;
    showTestResult(ex, result);
  });
}

function showTestResult(ex, result) {
  const box = $('#test-result');
  if (!box) return;
  let head;
  let items = '';
  if (result.error) {
    head = `<div class="result-banner ng">${ICONS.warn}<div><strong>${escapeHtml(result.errorTitle)}</strong><p><code>${escapeHtml(result.error)}</code></p></div></div>`;
  } else {
    const passed = result.results.filter((r) => r.pass).length;
    const all = passed === result.results.length;
    if (all && !quizStore.solved[ex.id]) quizStore.markSolved(ex.id);
    head = all
      ? `<div class="result-banner ok">${ICONS.check}<div><strong>すべてのテストに成功しました！</strong><p>この課題はクリアです。解答例と見比べて、別の書き方も考えてみましょう。</p></div></div>`
      : `<div class="result-banner ng">${ICONS.warn}<div><strong>${passed} / ${result.results.length} 件のテストに成功</strong><p>失敗したテストの「期待」と「実際」を見比べてみましょう。</p></div></div>`;
    items = `<ul class="test-list">${result.results
      .map(
        (r, i) => `
        <li class="${r.pass ? 'ok' : 'ng'}">
          <span class="mark">${r.pass ? ICONS.check : '×'}</span>
          <div>
            <code>${escapeHtml(ex.tests[i].call)}</code>
            ${r.pass ? '' : `<p><span class="lbl">期待</span><code>${escapeHtml(r.expected)}</code></p><p><span class="lbl">実際</span><code>${escapeHtml(r.actual)}</code></p>`}
          </div>
        </li>`,
      )
      .join('')}</ul>`;
  }
  const logs = result.logs && result.logs.length
    ? `<div class="code console-box"><div class="output"><div class="output-head">${ICONS.chevron}コンソール（${result.logs.length}）</div><ul class="output-body">${result.logs.map((l) => `<li class="${l.level}">${escapeHtml(l.text)}</li>`).join('')}</ul></div></div>`
    : '';
  box.innerHTML = head + items + logs;
}

/* ---------- コードの実行（Web Worker） ---------- */
// この関数は文字列にして Worker の中で動かす（外側の変数は使えない）
function exerciseWorkerMain() {
  function isIdent(k) {
    return /^[A-Za-z_$][\w$]*$/.test(k);
  }
  function fmt(v, depth, seen, top) {
    var t = typeof v;
    if (t === 'string') return top ? v : "'" + v + "'";
    if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (t === 'bigint') return v + 'n';
    if (t === 'boolean' || t === 'undefined') return String(v);
    if (t === 'symbol') return v.toString();
    if (t === 'function') return '[Function: ' + (v.name || '(anonymous)') + ']';
    if (v === null) return 'null';
    if (seen.indexOf(v) !== -1) return '[Circular]';
    if (v instanceof Error) return v.name + ': ' + v.message;
    var next = seen.concat([v]);
    if (Array.isArray(v)) {
      if (depth > 3) return '[Array]';
      return '[' + (v.length ? ' ' + v.map(function (x) { return fmt(x, depth + 1, next); }).join(', ') + ' ' : '') + ']';
    }
    var proto = Object.getPrototypeOf(v);
    var prefix = proto && proto.constructor && proto.constructor.name && proto.constructor.name !== 'Object' ? proto.constructor.name + ' ' : '';
    if (depth > 3) return '[Object]';
    var parts = [];
    Object.keys(v).forEach(function (key) {
      var d = Object.getOwnPropertyDescriptor(v, key);
      var val = d.get || d.set ? '[Getter/Setter]' : fmt(d.value, depth + 1, next);
      parts.push((isIdent(key) ? key : "'" + key + "'") + ': ' + val);
    });
    return prefix + '{' + (parts.length ? ' ' + parts.join(', ') + ' ' : '') + '}';
  }

  self.onmessage = function (event) {
    var code = event.data.code;
    var tests = event.data.tests;
    var logs = [];
    function capture(level) {
      return function () {
        var args = Array.prototype.slice.call(arguments);
        if (logs.length < 200) logs.push({ level: level, text: args.map(function (a) { return fmt(a, 0, [], true); }).join(' ') });
      };
    }
    console.log = console.info = capture('log');
    console.warn = capture('warn');
    console.error = capture('error');

    function check(test, run) {
      var expected = test.throws ? '例外が発生する' : fmt((0, eval)('(' + test.expect + ')'), 0, [], false);
      try {
        var actual = fmt(run(test.call), 0, [], false);
        return { pass: !test.throws && actual === expected, actual: actual, expected: expected };
      } catch (err) {
        var msg = (err && err.name ? err.name + ': ' + err.message : String(err));
        return { pass: Boolean(test.throws), actual: test.throws ? msg : 'エラー → ' + msg, expected: expected };
      }
    }

    var fn;
    try {
      fn = new Function('__tests', '__check', "'use strict';\n" + code + '\n;return __tests.map(function (__t) { return __check(__t, function (__src) { return eval(__src); }); });');
    } catch (err) {
      self.postMessage({ error: err.name + ': ' + err.message, errorTitle: '文法エラーがあります（コードを実行できませんでした）', logs: logs });
      return;
    }
    try {
      self.postMessage({ results: fn(tests, check), logs: logs });
    } catch (err) {
      self.postMessage({ error: (err && err.name ? err.name + ': ' + err.message : String(err)), errorTitle: 'コードの実行中にエラーが発生しました', logs: logs });
    }
  };
}

function runExercise(code, tests) {
  return new Promise((resolve) => {
    let worker;
    const source = `(${exerciseWorkerMain.toString()})();`;
    try {
      const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
    } catch {
      try {
        worker = new Worker(`data:text/javascript,${encodeURIComponent(source)}`);
      } catch {
        resolve({ error: 'このブラウザーでは、ページを直接開いた状態でコードを実行できません。Chrome / Edge で開いてください。', errorTitle: '実行できませんでした' });
        return;
      }
    }
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ error: '3 秒以内に終わりませんでした。無限ループになっていないか確認してください。', errorTitle: '時間切れ' });
    }, 3000);
    worker.onmessage = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      worker.terminate();
      e.preventDefault();
      resolve({ error: e.message || '不明なエラー', errorTitle: 'コードの実行中にエラーが発生しました' });
    };
    worker.postMessage({ code, tests });
  });
}

/* -------------------------------------------------------------
  7. ルーティング（app.js の route から呼ばれる）
-------------------------------------------------------------- */
function renderQuizRoute(parts) {
  const [view, a, b] = parts;
  if (view === 'code') {
    document.title = 'コーディング練習 | JavaScript 学習ノート まとめ';
    if (a) renderExercise(a);
    else renderExerciseList();
    return;
  }
  withPool(() => {
    if (view === 'test' && a === 'ch' && b) {
      const ch = chapterByNo(Number(b));
      if (ch) {
        startSession({ chapters: [ch.no], types: Object.keys(QUIZ_TYPES), count: 10, title: testTitle([ch.no]) }, null, true);
        return;
      }
    }
    if (view === 'test') {
      document.title = '理解度テスト | JavaScript 学習ノート まとめ';
      renderTest();
    } else if (view === 'random') {
      document.title = 'ランダム一問一答 | JavaScript 学習ノート まとめ';
      renderRandom();
    } else {
      document.title = '練習・テスト | JavaScript 学習ノート まとめ';
      renderQuizHub();
    }
  });
}
