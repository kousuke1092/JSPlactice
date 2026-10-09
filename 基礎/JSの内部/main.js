'use strict';

/* -------------------------------------------------------------
  JavaScript: 内部の動き
-------------------------------------------------------------- */
// index.html から読み込み、開発者ツールのコンソールで実行結果を確認します。
console.log('=== JavaScript: 内部の動き ===');

/* -------------------------------------------------------------
  1. グローバルオブジェクト
-------------------------------------------------------------- */
// globalThis は、実行環境のグローバルオブジェクトを参照します（ES2020）。
// ブラウザーでは window、Node.js では globalThis がグローバルオブジェクトです。
console.log('グローバルオブジェクト:', globalThis);
console.log('ブラウザー環境:', typeof window !== 'undefined');

// ブラウザーのクラシックスクリプトでは、トップレベルの let/const は
// グローバルスコープにあっても globalThis のプロパティにはなりません。
let globalVariable = 'グローバルスコープの変数';
console.log('グローバルスコープから参照:', globalVariable);
console.log('globalThis のプロパティか:', 'globalVariable' in globalThis); // false

/* -------------------------------------------------------------
  2. スコープ
-------------------------------------------------------------- */
// スコープは、変数や関数を参照できる範囲です。
// let/const はブロックスコープ、var は関数スコープを持ちます。
function functionScopeExample() {
  const localVariable = '関数の中だけで使える変数';
  console.log('関数内から参照:', localVariable);
}

functionScopeExample();

function varScopeExample() {
  if (true) {
    var functionScopedVariable = 'ブロックの外でも参照できる var';
  }
  console.log('ブロックの外から var:', functionScopedVariable);
}

varScopeExample();

// スコープ外の参照は ReferenceError になります。
// try/catch で捕捉することで、後続の例も続けて実行できます。
try {
  console.log(localVariable);
} catch (error) {
  console.log('関数スコープの外:', error.name); // ReferenceError
}

if (true) {
  const blockScopedVariable = 'ブロックの中だけで使える変数';
  console.log('ブロック内から参照:', blockScopedVariable);
}

try {
  console.log(blockScopedVariable);
} catch (error) {
  console.log('ブロックスコープの外:', error.name); // ReferenceError
}

/* -------------------------------------------------------------
  3. var と let（スコープ、ホイスティング）
-------------------------------------------------------------- */
// var は宣言がスコープの先頭で処理され、初期化前の値は undefined です。
// 「宣言が物理的に移動する」というより、宣言の登録が先に行われます。
console.log('var の初期化前:', hoistedVar); // undefined
var hoistedVar = '初期化後の値';
console.log('var の初期化後:', hoistedVar);

// let も宣言自体は先に登録されますが、初期化されるまでは参照できません
// （Temporal Dead Zone / TDZ）。
try {
  console.log(hoistedLet);
} catch (error) {
  console.log('let の初期化前:', error.name); // ReferenceError
}
let hoistedLet = '初期化後の値';
console.log('let の初期化後:', hoistedLet);

/* -------------------------------------------------------------
  4. Strict モード
-------------------------------------------------------------- */
// Strict モードでは、宣言していない変数への代入が ReferenceError になります。
try {
  undeclaredVariable = 10;
} catch (error) {
  console.log('未宣言変数への代入:', error.name); // ReferenceError
}

/* -------------------------------------------------------------
  5. プリミティブ値とオブジェクト
-------------------------------------------------------------- */
// プリミティブ値: string, number, bigint, boolean, undefined, symbol, null
// オブジェクト: object, array, function など。変数への代入では値がコピーされます。
// オブジェクトの場合、その値はオブジェクトを指す参照です。
let primitiveValue = 42;
let anotherPrimitiveValue = primitiveValue;
anotherPrimitiveValue = 100;
console.log('プリミティブ値のコピー:', primitiveValue); // 42

const objectValue = { name: 'Alice' };
const anotherObjectValue = objectValue;
anotherObjectValue.name = 'Bob';
console.log('同じオブジェクトへの変更:', objectValue.name); // Bob

// オブジェクトの参照自体を別の変数に代入しても、元の変数は変わりません。
let reassignedObject = objectValue;
reassignedObject = { name: 'Carol' };
console.log('再代入後の元のオブジェクト:', objectValue.name); // Bob
console.log('再代入後の別オブジェクト:', reassignedObject.name); // Carol

// プリミティブ値は不変ですが、変数には別の値を再代入できます。
// オブジェクトは通常変更できますが、Object.freeze などで変更を防ぐこともできます。
// const は変数への再代入を防ぐだけで、オブジェクト自体を不変にはしません。
