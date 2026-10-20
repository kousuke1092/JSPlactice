'use strict';

/* =============================================================
  第1章: 基礎構文
  -------------------------------------------------------------
  この章で学ぶこと
  ・変数と定数（let / const）
  ・データ型、配列、オブジェクトの基本
  ・型変換と typeof
  ・算術・代入・インクリメント演算子
  ・比較演算子（== と ===）、論理演算子
  ・Null 合体演算子、三項演算子
  ・関数の基本

  実行方法
  ・index.html をブラウザーで開き、開発者ツールのコンソールで結果を確認します。
============================================================= */
console.log('=== 第1章: 基礎構文 ===');

/* -------------------------------------------------------------
  1. 変数と定数
-------------------------------------------------------------- */
// 変数は、値に名前を付けてしまっておく「名前付きの箱」です。
// let: 後から値を入れ替える（再代入する）可能性がある変数に使います。
// const: 一度決めたら再代入しない値（定数）に使います。
let fullName = 'John Doe';
const jpTaxRate = 0.1;

// let で宣言した変数は再代入できます。
fullName = 'Jane Doe';
console.log('再代入後の fullName:', fullName); // Jane Doe
console.log('消費税率:', jpTaxRate); // 0.1

// const で宣言した変数に再代入すると TypeError になります。
// try...catch はエラーを捕まえて処理を続けるための書き方です（第2章で扱います）。
try {
  jpTaxRate = 0.08;
} catch (error) {
  console.log('const への再代入:', error.name); // TypeError
}

// 変数名は camelCase（2語目以降の先頭を大文字）で書くのが一般的です。
const firstName = 'John';
console.log('firstName:', firstName); // John

/*
  【ポイント】
  ・迷ったら const を使い、再代入が必要なときだけ let を使います。
  ・変数は1つずつ宣言すると、初期値や再代入の有無が分かりやすくなります。
*/

/* -------------------------------------------------------------
  2. データ型
-------------------------------------------------------------- */
// 値には「種類（データ型）」があります。種類によって、できる操作が変わります。
// typeof 値 と書くと、その値の型を文字列で確認できます（5. で詳しく扱います）。

// 文字列（String）: クォートで囲んだ文字の並び
const message = 'Hello, World!';

// 数値（Number）: 整数も小数も同じ Number 型です。
const age = 30;

// 真偽値（Boolean）: true（正しい）または false（正しくない）の2つだけ
const isAdult = true;

// null: 「値がない」ことを、自分で意図的に表すときに使います。
const emptyValue = null;

// undefined: 値がまだ何も代入されていないことを表します。
let notAssigned;

console.log('message:', message, typeof message); // Hello, World! string
console.log('age:', age, typeof age); // 30 number
console.log('isAdult:', isAdult, typeof isAdult); // true boolean
console.log('emptyValue:', emptyValue); // null
console.log('notAssigned:', notAssigned); // undefined

// --- 文字列のクォート ---
// シングルクォート・ダブルクォート: どちらも普通の文字列です。
// バッククォート: テンプレートリテラル。${} の中に変数や式を埋め込めます。
const singleQuote = 'Hello';
const doubleQuote = "Hello";
const templateLiteral = `${singleQuote}, ${age + 1}歳`;
console.log('クォートの比較:', singleQuote === doubleQuote); // true
console.log('テンプレートリテラル:', templateLiteral); // Hello, 31歳

/* -------------------------------------------------------------
  3. 配列
-------------------------------------------------------------- */
// 配列は、複数の値を「順番付き」でまとめて管理します。
// 要素の番号（インデックス）は 0 から始まります。
const fruits = [];

// push: 末尾に要素を追加します。
fruits.push('Apple');
fruits.push('Banana');
fruits.push('Cherry');
console.log('追加後の fruits:', fruits); // ['Apple', 'Banana', 'Cherry']

// [番号] で要素を取り出します。
console.log('先頭の要素:', fruits[0]); // Apple

// pop: 末尾の要素を削除します。
fruits.pop();
console.log('削除後の fruits:', fruits); // ['Apple', 'Banana']

// length: 要素の数を返します。
console.log('要素の数:', fruits.length); // 2

/*
  【ポイント】
  ・const で宣言した配列でも、push や pop で中身は変更できます。
  ・const が防ぐのは「変数への再代入」だけです（第4章で詳しく扱います）。
*/

/* -------------------------------------------------------------
  4. オブジェクト
-------------------------------------------------------------- */
// オブジェクトは、キー（プロパティ名）と値の組み合わせでデータを管理します。
// 配列が「番号」で値を取り出すのに対して、オブジェクトは「名前」で取り出します。
// 値に関数を持つプロパティは「メソッド」と呼びます。
const user = {
  name: 'John Doe',
  age: 30,
  greet() {
    console.log('Hello!');
  },
  address: {
    city: 'Tokyo',
    country: 'Japan',
  },
};

// プロパティの取得（オブジェクト.キー）
console.log('名前:', user.name); // John Doe

// ネストした（入れ子になった）オブジェクトのプロパティ取得
console.log('都市:', user.address.city); // Tokyo

// プロパティの追加
user.gender = 'Male';

// プロパティの削除
delete user.age;

// メソッドの呼び出し
user.greet(); // Hello!

console.log('変更後の user:', user);

/*
  【注意】
  ・delete はオブジェクトの形を変えてしまうため、多用は避けます。
  ・オブジェクトの詳しい使い方は第6章で扱います。
*/

/* -------------------------------------------------------------
  5. 型変換と typeof
-------------------------------------------------------------- */
// String() / Number() / Boolean() で、値を別の型に変換できます。
// 例: 入力欄から受け取った '42'（文字列）を、計算できる 42（数値）にしたいときに使います。
const numToStr = String(42);
const strToNum = Number('42');
const strToBool = Boolean('Hello');

console.log('数値 → 文字列:', numToStr, typeof numToStr); // 42 string
console.log('文字列 → 数値:', strToNum, typeof strToNum); // 42 number
console.log('文字列 → 真偽値:', strToBool, typeof strToBool); // true boolean

// 数値に変換できない文字列は NaN（Not a Number: 数値ではない）になります。
console.log('変換できない文字列:', Number('abc')); // NaN

// typeof 演算子で型を確認できます。
// 配列と null は "object" になる点に注意します。
console.log('typeof 配列:', typeof [1, 2, 3]); // object
console.log('typeof null:', typeof null); // object

// 配列かどうかを調べたいときは Array.isArray を使います。
console.log('配列かどうか:', Array.isArray([1, 2, 3])); // true

/* -------------------------------------------------------------
  6. 算術演算子
-------------------------------------------------------------- */
// 数値の計算に使う記号です。
console.log('足し算 5 + 3:', 5 + 3); // 8
console.log('引き算 5 - 3:', 5 - 3); // 2
console.log('掛け算 5 * 3:', 5 * 3); // 15
console.log('割り算 5 / 3:', 5 / 3); // 1.6666666666666667
console.log('余り 5 % 3:', 5 % 3); // 2
console.log('累乗 5 ** 3:', 5 ** 3); // 125（5 * 5 * 5）

/* -------------------------------------------------------------
  7. 代入演算子の省略記法
-------------------------------------------------------------- */
// 「x = x + 3」のような計算と代入を短く書けます。
let x = 5;
x += 3; // x = x + 3
console.log('x += 3:', x); // 8

let y = 5;
y -= 3; // y = y - 3
console.log('y -= 3:', y); // 2

let z = 5;
z *= 3; // z = z * 3
console.log('z *= 3:', z); // 15

let w = 6;
w /= 3; // w = w / 3
console.log('w /= 3:', w); // 2

/* -------------------------------------------------------------
  8. インクリメント / デクリメント
-------------------------------------------------------------- */
// ++ は1増やし、-- は1減らします。
// 前置（++count）: 先に増やしてから値を返します。
// 後置（count++）: 今の値を返してから増やします。
let count = 0;

const preIncrement = ++count; // count を 1 にしてから 1 を代入
console.log('前置 ++:', preIncrement, 'count:', count); // 1 count: 1

const postIncrement = count++; // 1 を代入してから count を 2 にする
console.log('後置 ++:', postIncrement, 'count:', count); // 1 count: 2

const preDecrement = --count; // count を 1 にしてから 1 を代入
console.log('前置 --:', preDecrement, 'count:', count); // 1 count: 1

const postDecrement = count--; // 1 を代入してから count を 0 にする
console.log('後置 --:', postDecrement, 'count:', count); // 1 count: 0

/*
  【ポイント】
  ・単独の行で count++; と書くなら、前置と後置の違いは気にしなくて大丈夫です。
  ・違いが出るのは、上のように「値を使いながら増やす」ときだけです。
*/

/* -------------------------------------------------------------
  9. 比較演算子
-------------------------------------------------------------- */
// 2つの値を比べて、結果を true / false で返します。
console.log('5 > 3:', 5 > 3); // true（大なり）
console.log('5 < 3:', 5 < 3); // false（小なり）
console.log('5 >= 3:', 5 >= 3); // true（以上）
console.log('5 <= 3:', 5 <= 3); // false（以下）

// --- == と === の違い ---
// ==（等価）は型を変換してから比較します。
// ===（厳密等価）は型も含めて比較します。
console.log("5 == '5':", 5 == '5'); // true（'5' を 5 に変換してから比べる）
console.log("5 === '5':", 5 === '5'); // false（数値と文字列で型が違う）
console.log("5 != '5':", 5 != '5'); // false
console.log("5 !== '5':", 5 !== '5'); // true

// --- オブジェクトの比較 ---
// オブジェクトや配列は、中身ではなく「同じものを指しているか（参照）」で比較されます。
// 内容が同じでも、別々に作ったオブジェクトは false になります（第4章で詳しく扱います）。
const coffee1 = { type: 'Latte' };
const coffee2 = { type: 'Latte' };
const coffee3 = coffee1;

console.log('coffee1 === coffee2:', coffee1 === coffee2); // false（別のオブジェクト）
console.log('coffee1 === coffee3:', coffee1 === coffee3); // true（同じオブジェクト）

// --- 文字列の比較 ---
// 文字列は文字コードの順序で比較されます。大文字は小文字より前になります。
console.log("'a' < 'b':", 'a' < 'b'); // true
console.log("'A' < 'a':", 'A' < 'a'); // true

/*
  【ポイント】
  ・比較には基本的に === と !== を使います。== は思わぬ型変換が起きるためです。
*/

/* -------------------------------------------------------------
  10. 論理演算子
-------------------------------------------------------------- */
// 比較の結果（true / false）を組み合わせたり、反転したりします。
// &&（AND）: 両方が true なら true
// ||（OR） : どちらかが true なら true
// ! （NOT）: true と false を反転
console.log('true && false:', true && false); // false
console.log('true || false:', true || false); // true
console.log('!true:', !true); // false

// 実際には、比較と組み合わせて使います。
const myAge = 20;
console.log('10代か:', myAge >= 10 && myAge < 20); // false

// --- ! と真偽値以外の値 ---
// ! は値を真偽値に変換してから反転します。
// 0 や ''（空文字）などは false として扱われます（falsy と呼びます。第2章で詳しく扱います）。
console.log('!0:', !0); // true（0 は false 扱い）

// !! と2回続けると、値を真偽値に変換できます。
console.log("!!'Hello':", !!'Hello'); // true
console.log("!!'':", !!''); // false

/* -------------------------------------------------------------
  11. Null 合体演算子（??）
-------------------------------------------------------------- */
// 左側が null または undefined のときだけ、右側の値を返します。
// 「値がなければ、代わりにこの値を使う」という初期値の指定によく使います。
console.log("null ?? 'Default':", null ?? 'Default'); // Default
console.log("undefined ?? 'Default':", undefined ?? 'Default'); // Default

// 空文字や 0 は null / undefined ではないため、左側の値がそのまま使われます。
console.log("'' ?? 'Default':", '' ?? 'Default'); // ''
console.log("0 ?? 'Default':", 0 ?? 'Default'); // 0

// || は false 扱いの値（''、0 など）でも右側を返すため、結果が異なります。
console.log("0 || 'Default':", 0 || 'Default'); // Default

/*
  【ポイント】
  ・0 や '' を「正しい値」として使いたいときは、|| ではなく ?? を使います。
*/

/* -------------------------------------------------------------
  12. 三項演算子（条件演算子）
-------------------------------------------------------------- */
// 「条件 ? true のときの値 : false のときの値」の形で、条件に応じて値を選びます。
const score = 80;
const result = score >= 60 ? '合格' : '不合格';
console.log('判定結果:', result); // 合格

/* -------------------------------------------------------------
  13. 関数の基本
-------------------------------------------------------------- */
// 関数は、処理をひとまとまりにして名前を付け、何度でも呼び出せる仕組みです。
// ・引数: 関数に渡す値（下の name1, name2）
// ・戻り値: return で呼び出し元に返す値
// 引数には初期値（デフォルト引数）を設定できます。
function greet(name1, name2 = 'Guest') {
  return `Hello, ${name1} and ${name2}!`;
}

console.log('引数を2つ渡す:', greet('Alice', 'Bob')); // Hello, Alice and Bob!
console.log('引数を1つ渡す:', greet('Alice')); // Hello, Alice and Guest!

// 関数の詳しい使い方は第3章で扱います。

/* -------------------------------------------------------------
  14. まとめ
-------------------------------------------------------------- */
// ・変数は const を基本にし、再代入が必要なときだけ let を使う
// ・typeof で型を確認できる。ただし配列と null は "object" になる
// ・比較は === / !== を使う。オブジェクトは参照で比較される
// ・&& / || / ! で条件を組み合わせる。!! で真偽値に変換できる
// ・?? は null / undefined のときだけ、|| は falsy のときに右側を返す
// ・三項演算子で、条件に応じた値を1行で選べる
