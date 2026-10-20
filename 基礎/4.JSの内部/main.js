'use strict';

/* =============================================================
  第4章: JSの内部
  -------------------------------------------------------------
  この章で学ぶこと
  ・スコープ（関数スコープ、ブロックスコープ）
  ・var と let の違い
  ・グローバルオブジェクト（globalThis / window）
  ・巻き上げと TDZ
  ・Strict モード
  ・プリミティブ値とオブジェクト（値と参照）
  ・const と Object.freeze

  実行方法
  ・index.html をブラウザーで開き、開発者ツールのコンソールで結果を確認します。
============================================================= */
console.log('=== 第4章: JSの内部 ===');

/* -------------------------------------------------------------
  1. スコープ
-------------------------------------------------------------- */
// スコープは、変数や関数を参照できる範囲（有効範囲）です。
// {} の中で宣言した変数は、その {} の外からは見えません。
// ・グローバルスコープ: どの {} にも入っていない場所。どこからでも参照できる
// ・関数スコープ: 関数の {} の中だけで使える
// ・ブロックスコープ: if や for などの {} の中だけで使える（let / const）

// --- グローバルスコープ ---
const globalVariable = 'グローバルスコープの変数';

function showGlobalVariable() {
  console.log('関数の中からグローバル変数を参照:', globalVariable); // 参照できる
}

showGlobalVariable();

// --- 関数スコープ ---
function functionScopeExample() {
  const localVariable = '関数の中だけで使える変数';
  console.log('関数内から参照:', localVariable);
}

functionScopeExample();

// スコープの外から参照すると ReferenceError になります。
// try...catch で捕まえて、後続の例も実行できるようにしています。
try {
  console.log(localVariable);
} catch (error) {
  console.log('関数スコープの外:', error.name); // ReferenceError
}

// --- ブロックスコープ ---
if (true) {
  const blockScopedVariable = 'ブロックの中だけで使える変数';
  console.log('ブロック内から参照:', blockScopedVariable);
}

try {
  console.log(blockScopedVariable);
} catch (error) {
  console.log('ブロックスコープの外:', error.name); // ReferenceError
}

/*
  【ポイント】
  ・内側のスコープからは外側の変数が見えますが、外側から内側の変数は見えません。
  ・変数はなるべく狭いスコープで宣言すると、意図しない書き換えを防げます。
*/

/* -------------------------------------------------------------
  2. var と let の違い（スコープ）
-------------------------------------------------------------- */
// var は古い変数宣言の方法です。ブロックスコープを持たず、関数スコープになります。
// そのため if の {} の外からでも参照できてしまいます。
function varScopeExample() {
  if (true) {
    var functionScopedVariable = 'ブロックの外でも参照できる var';
  }
  console.log('ブロックの外から var:', functionScopedVariable); // 参照できてしまう
}

varScopeExample();

/* -------------------------------------------------------------
  3. グローバルオブジェクト
-------------------------------------------------------------- */
// グローバルオブジェクトは、どこからでも使える値（console や setTimeout など）をまとめたオブジェクトです。
// globalThis は、実行環境に関係なくグローバルオブジェクトを参照できます（ES2020）。
// ブラウザーでは window、Node.js では global がグローバルオブジェクトです。
console.log('グローバルオブジェクト:', globalThis);
console.log('ブラウザーでは window と同じ:', globalThis === window); // true

// トップレベルで宣言した let / const は、グローバルに参照できますが、
// globalThis のプロパティにはなりません。
console.log('let / const はプロパティになるか:', 'globalVariable' in globalThis); // false

// 一方、トップレベルの var はグローバルオブジェクトのプロパティになります。
// 同じ名前のプロパティを上書きしてしまう危険があるため、var は使いません。
var globalVarVariable = 'var で宣言した変数';
console.log('var はプロパティになるか:', 'globalVarVariable' in globalThis); // true

/* -------------------------------------------------------------
  4. 巻き上げ（ホイスティング）と TDZ
-------------------------------------------------------------- */
// 変数の宣言は、コードを実行する前にスコープへ登録されます（巻き上げ）。
// 「宣言が物理的に先頭へ移動する」のではなく、宣言の登録が先に行われるイメージです。

// var: 初期化前に参照すると undefined になります。
console.log('var の初期化前:', hoistedVar); // undefined
var hoistedVar = '初期化後の値';
console.log('var の初期化後:', hoistedVar); // 初期化後の値

// let / const: 初期化前に参照すると ReferenceError になります。
// 宣言から初期化までの参照できない区間を TDZ（Temporal Dead Zone）と呼びます。
try {
  console.log(hoistedLet);
} catch (error) {
  console.log('let の初期化前:', error.name); // ReferenceError
}
let hoistedLet = '初期化後の値';
console.log('let の初期化後:', hoistedLet); // 初期化後の値

/*
  【ポイント】
  ・var は思わぬところで値が見えたり undefined になったりするため、現在は使いません。
  ・変数は let / const で宣言します。エラーになってくれる方が、間違いに早く気付けます。
*/

/* -------------------------------------------------------------
  5. Strict モード
-------------------------------------------------------------- */
// ファイルの先頭に 'use strict'; と書くと、Strict モードになります。
// 間違いやすい書き方をエラーにして、不具合に気付きやすくする仕組みです。

// 例: 宣言していない変数への代入は ReferenceError になります。
// （Strict モードでなければ、エラーにならずグローバル変数が作られてしまいます）
try {
  undeclaredVariable = 10;
} catch (error) {
  console.log('未宣言変数への代入:', error.name); // ReferenceError
}

/* -------------------------------------------------------------
  6. プリミティブ値とオブジェクト（値と参照）
-------------------------------------------------------------- */
// プリミティブ値: string, number, bigint, boolean, undefined, symbol, null
// オブジェクト: 上記以外（オブジェクト、配列、関数など）

// --- プリミティブ値は「値そのもの」がコピーされる ---
// 紙に書いた数字を書き写すイメージです。写した方を書き換えても、元は変わりません。
let primitiveValue = 42;
let anotherPrimitiveValue = primitiveValue;
anotherPrimitiveValue = 100;
console.log('コピー元のプリミティブ値:', primitiveValue); // 42（影響を受けない）

// --- オブジェクトは「参照（オブジェクトの場所）」がコピーされる ---
// 家そのものではなく「住所」を書き写すイメージです。
// 2つの変数が同じオブジェクトを指すため、片方の変更がもう片方にも見えます。
const objectValue = { name: 'Alice' };
const anotherObjectValue = objectValue;
anotherObjectValue.name = 'Bob';
console.log('コピー元のオブジェクト:', objectValue.name); // Bob（影響を受ける）

// 変数に別のオブジェクトを再代入しても、元のオブジェクトは変わりません。
// （住所のメモを別の住所に書き換えるだけで、元の家はそのまま）
let reassignedObject = objectValue;
reassignedObject = { name: 'Carol' };
console.log('元のオブジェクト:', objectValue.name); // Bob
console.log('再代入した変数:', reassignedObject.name); // Carol

/* -------------------------------------------------------------
  7. const と Object.freeze
-------------------------------------------------------------- */
// const は「変数への再代入」を防ぐだけで、オブジェクトの中身の変更は防ぎません。
// （住所のメモは書き換えられないが、その家の中は模様替えできる）
const constObject = { count: 0 };
constObject.count = 1;
console.log('const でも中身は変更できる:', constObject.count); // 1

// Object.freeze を使うと、オブジェクトの中身を変更できなくなります。
// Strict モードでは、変更しようとすると TypeError になります。
const frozenObject = Object.freeze({ count: 0 });
try {
  frozenObject.count = 1;
} catch (error) {
  console.log('freeze したオブジェクトの変更:', error.name); // TypeError
}

/*
  【注意】
  ・Object.freeze は浅い（1階層目だけの）凍結です。ネストしたオブジェクトは変更できます。
*/

/* -------------------------------------------------------------
  8. まとめ
-------------------------------------------------------------- */
// ・let / const はブロックスコープ、var は関数スコープ
// ・トップレベルの var はグローバルオブジェクトのプロパティになる
// ・let / const は初期化前に参照できない（TDZ）。var は undefined になる
// ・'use strict' で、未宣言の変数への代入などをエラーにできる
// ・プリミティブ値は値がコピーされ、オブジェクトは参照がコピーされる
// ・const は再代入を防ぐだけ。中身を守るには Object.freeze を使う
