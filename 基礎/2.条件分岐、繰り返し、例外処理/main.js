'use strict';

/* =============================================================
  第2章: 条件分岐、繰り返し、例外処理
  -------------------------------------------------------------
  この章で学ぶこと
  ・if 文と truthy / falsy
  ・switch 文
  ・for / while / do...while
  ・forEach / for...of / for...in
  ・break と continue
  ・throw と try...catch...finally

  実行方法
  ・index.html をブラウザーで開き、開発者ツールのコンソールで結果を確認します。
============================================================= */
console.log('=== 第2章: 条件分岐、繰り返し、例外処理 ===');

/* -------------------------------------------------------------
  1. if 文
-------------------------------------------------------------- */
// 条件が true のときだけ処理を実行します。
// else if で条件を追加し、どれにも当てはまらないときは else を実行します。
// 上から順に調べ、最初に当てはまった1つだけが実行されます。
const temperature = 18;

if (temperature >= 25) {
  console.log('暑い');
} else if (temperature >= 15) {
  console.log('過ごしやすい'); // こちらが実行される
} else {
  console.log('寒い');
}

/* -------------------------------------------------------------
  2. truthy と falsy
-------------------------------------------------------------- */
// 条件式には真偽値以外も書けます。その場合、値は true か false として扱われます。
// false として扱われる値を falsy、それ以外を truthy と呼びます。
// falsy な値: false, 0, -0, 0n, ''（空文字）, null, undefined, NaN
// 参考: https://developer.mozilla.org/ja/docs/Glossary/Falsy
if (0) {
  console.log('実行されない');
} else if ('') {
  console.log('実行されない');
} else if (null) {
  console.log('実行されない');
} else {
  console.log('0、空文字、null はすべて falsy');
}

// 空の配列やオブジェクトは truthy です。
if ([] && {}) {
  console.log('空の配列・オブジェクトは truthy');
}

// よくある使い方: 入力が空でないかを確認する
const inputName = '';
if (inputName) {
  console.log(`こんにちは、${inputName}さん`);
} else {
  console.log('名前が入力されていません'); // こちらが実行される
}

/* -------------------------------------------------------------
  3. switch 文
-------------------------------------------------------------- */
// 1つの値をいくつかの候補と === で比較して、一致した case を実行します。
// どれにも一致しないときは default を実行します。
// 「1つの値が何か」で分岐するときは、if...else if を並べるより読みやすくなります。
const vegetable = 'tomato';

switch (vegetable) {
  case 'carrot': {
    const message = '人参です';
    console.log(`switch: これは${message}`);
    break;
  }
  case 'tomato': {
    const message = 'トマトです';
    console.log(`switch: これは${message}`); // こちらが実行される
    break;
  }
  default: {
    const message = 'その他の野菜です';
    console.log(`switch: これは${message}`);
  }
}

/*
  【注意】
  ・break を書かないと、次の case の処理も続けて実行されます（フォールスルー）。
  ・case ごとに {} で囲むと、同じ変数名（message）を case ごとに宣言できます。
*/

/* -------------------------------------------------------------
  4. for / while / do...while
-------------------------------------------------------------- */
// for: 回数が決まっている繰り返しに使います。
// for (初期化; 条件; 更新) の順に書きます。
// 流れ: i = 0 → 条件 i < 3 を確認 → 処理 → i++ → 条件を確認 → …（条件が false で終了）
for (let i = 0; i < 3; i++) {
  console.log('for:', i); // 0, 1, 2
}

// while: 条件が true の間、繰り返します。
let count = 0;
while (count < 3) {
  console.log('while:', count); // 0, 1, 2
  count++;
}

// do...while: 処理の後に条件を確認するため、最低1回は実行されます。
let retry = 10;
do {
  console.log('do...while:', retry); // 条件は false だが1回だけ実行される
  retry++;
} while (retry < 5);

/*
  【注意】
  ・while では条件がいつか false になるように更新処理を書きます。
    忘れると無限ループになり、ブラウザーが固まります。
*/

/* -------------------------------------------------------------
  5. forEach / for...of / for...in
-------------------------------------------------------------- */
const numbers = [10, 20, 30];

// forEach: 配列の各要素に対して、渡した関数を実行します。
// (number, index) => { ... } は「アロー関数」という関数の書き方です（第3章で扱います）。
// 1つ目の引数に要素の値、2つ目の引数に番号（インデックス）が入ります。
numbers.forEach((number, index) => {
  console.log('forEach:', index, number); // 0 10, 1 20, 2 30
});

// for...of: 配列や文字列など、順番に取り出せるものの「値」を順に取り出します。
for (const number of numbers) {
  console.log('for...of:', number); // 10, 20, 30
}

// for...in: オブジェクトの「キー」を順に取り出します。
const person = { name: 'John', age: 30 };
for (const key in person) {
  console.log('for...in:', key, person[key]); // name John, age 30
}

/*
  【ポイント】
  ・配列の値を順に使う → for...of または forEach
  ・オブジェクトのキーを順に使う → for...in（または Object.keys。第6・7章で扱います）
*/

/* -------------------------------------------------------------
  6. break と continue
-------------------------------------------------------------- */
// continue: 今回の繰り返しだけをスキップして、次へ進みます。
for (let i = 0; i < 5; i++) {
  if (i === 2) {
    continue;
  }
  console.log('continue:', i); // 0, 1, 3, 4
}

// break: 繰り返しそのものを終了します。
for (let i = 0; i < 5; i++) {
  if (i === 2) {
    break;
  }
  console.log('break:', i); // 0, 1
}

/* -------------------------------------------------------------
  7. 例外処理（throw / try...catch...finally）
-------------------------------------------------------------- */
// 例外とは、処理を続けられない問題（エラー）が起きたことを知らせる仕組みです。
// 例外を捕まえないと、その時点でプログラムが止まってしまいます。
// throw: エラー（例外）を発生させます。通常は Error オブジェクトを渡します。
// try: 例外が起きるかもしれない処理を書きます。
// catch: 例外が起きたときの処理を書きます。引数で Error を受け取れます。
// finally: 例外の有無にかかわらず、最後に必ず実行されます。
try {
  console.log('try: 処理を開始');
  throw new Error('これは例外です');
  // throw の後の処理は実行されません。
} catch (error) {
  console.log('catch:', error.message); // これは例外です
} finally {
  console.log('finally: 必ず実行される');
}

// 実際の例: 入力をチェックして、不正なら例外にする
function divide(a, b) {
  if (b === 0) {
    throw new Error('0 で割ることはできません');
  }
  return a / b;
}

try {
  console.log('10 / 2:', divide(10, 2)); // 5
  console.log('10 / 0:', divide(10, 0)); // 例外が発生し、catch へ移る
} catch (error) {
  console.log('エラー:', error.message); // 0 で割ることはできません
}

/*
  【注意】
  ・catch で何もせずに例外を無視（握りつぶし）すると、不具合の原因が分かりにくくなります。
  ・ログを出す、利用者に伝える、もう一度 throw するなど、適切に対処します。
*/

/* -------------------------------------------------------------
  8. まとめ
-------------------------------------------------------------- */
// ・条件式では truthy / falsy が使われる。falsy な値は8つだけ覚えておく
// ・1つの値で分岐するなら switch。case ごとに break を忘れない
// ・for は回数が決まった繰り返し、while は条件で続ける繰り返し
// ・配列の値は for...of / forEach、オブジェクトのキーは for...in
// ・continue は1回分スキップ、break はループを終了
// ・try...catch で例外を捕まえ、finally は必ず実行される
