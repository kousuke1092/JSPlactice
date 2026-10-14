'use strict';

/* -------------------------------------------------------------
  JavaScript: 基礎まとめ
------------------------------------------------------------- */

console.log('=== JavaScript: 基礎まとめ ===');

/* -------------------------------------------------------------
  1. 変数と定数
------------------------------------------------------------- */
// 変数: 値が変わる可能性がある
let name = 'John Doe';

// 定数: 一度決めたら変更しない
const jpTaxRate = 0.1;

// JavaScript では camelCase を基本に書く
let firstName = 'John';

// 変数の再代入
name = 'Jane Doe';

// 変数は1つずつ宣言すると、初期値や再代入の有無が分かりやすくなります。
const name1 = 'John';
const name2 = 'Jane';
const name3 = 'Bob';

/* -------------------------------------------------------------
  2. データ型
------------------------------------------------------------- */
// 文字列（String）
let message = 'Hello, World!';

/* Tips: クォートの違い
- シングルクォート: 一般的な文字列
- ダブルクォート: 同様に文字列を囲む
- バッククォート: テンプレートリテラル。変数や式を埋め込める
*/
let singleQuote = 'Hello, World!';
let doubleQuote = 'Hello, World!';
let backtickQuote = `Hello, World!`;

// 数値（Number）
let age = 30;

// 真偽値（Boolean）
let isAdult = true;

// 配列（Array）
let numbers = [1, 2, 3, 4, 5];

// オブジェクト（Object）
let person = {
  name: 'John Doe',
  age: 30,
};

// null
let emptyValue = null;

console.log('message:', message);
console.log('age:', age);
console.log('isAdult:', isAdult);
console.log('numbers:', numbers);
console.log('person:', person);

/* -------------------------------------------------------------
  3. 配列
------------------------------------------------------------- */
// 配列の宣言
let fruits = [];

// 末尾に要素を追加
fruits.push('Apple');
fruits.push('Banana');
fruits.push('Cherry');

// 配列の要素にアクセス
let firstFruit = fruits[0];

// 配列の最後の要素を削除
fruits.pop();

// 配列の長さ
let fruitsLength = fruits.length;

console.log('fruits:', fruits);
console.log('firstFruit:', firstFruit);
console.log('fruitsLength:', fruitsLength);

/* -------------------------------------------------------------
  4. オブジェクト
------------------------------------------------------------- */
// オブジェクトの宣言
let user = {
  name: 'John Doe', // プロパティ
  age: 30,
  greet: function () {
    // メソッド
    console.log('Hello!');
  },
  address: {
    city: 'Tokyo',
    country: 'Japan',
  },
};

// プロパティの取得
let userName = user.name;

// プロパティの追加
user.gender = 'Male';

// プロパティの削除（※取扱注意）
delete user.age;

// メソッドの呼び出し
user.greet();

// ネストしたオブジェクトのプロパティ取得
let userCity = user.address.city;

console.log('userName:', userName);
console.log('userCity:', userCity);
console.log('user:', user);

/* -------------------------------------------------------------
  5. 型変換
------------------------------------------------------------- */
// 数値 -> 文字列
let numToStr = String(42);

// 文字列 -> 数値
let strToNum = Number('42');

// 文字列 -> 真偽値
let strToBool = Boolean('Hello');

console.log('numToStr:', numToStr, typeof numToStr);
console.log('strToNum:', strToNum, typeof strToNum);
console.log('strToBool:', strToBool, typeof strToBool);

// typeof 演算子で型を確認
// tips: 配列・nullの型は object になる
console.log('typeof numToStr:', typeof numToStr);
console.log('typeof strToNum:', typeof strToNum);
console.log('typeof strToBool:', typeof strToBool);

/* -------------------------------------------------------------
  6. 関数
------------------------------------------------------------- */
// 関数は処理をまとめて再利用できる、初期値を設定できる、引数の数が可変などの特徴がある
function greet(name1, name2 = 'Guest') {
  return `Hello, ${name1} and ${name2}!`;
}

let greeting = greet('Alice', 'Bob');
console.log(greeting);

/* -------------------------------------------------------------
  7. 算術演算子
------------------------------------------------------------- */
let add = 5 + 3; // 足し算
let subtract = 5 - 3; // 引き算
let multiply = 5 * 3; // 掛け算
let exponent = 5 ** 3; // 累乗
let divide = 5 / 3; // 割り算
let remainder = 5 % 3; // 余り

console.log('add:', add);
console.log('subtract:', subtract);
console.log('multiply:', multiply);
console.log('exponent:', exponent);
console.log('divide:', divide);
console.log('remainder:', remainder);

/* -------------------------------------------------------------
  8. 代入演算子の省略記法
------------------------------------------------------------- */
let x = 5;
x += 3; // x = x + 3

let y = 5;
y -= 3; // y = y - 3

let z = 5;
z *= 3; // z = z * 3

let w = 5;
w /= 3; // w = w / 3

console.log('x:', x);
console.log('y:', y);
console.log('z:', z);
console.log('w:', w);

/* -------------------------------------------------------------
  9. インクリメント / デクリメント
------------------------------------------------------------- */
let count = 0;

let preIncrement = ++count; // まず count を1増やしてから代入
let postIncrement = count++; // まず今の値を代入してから1増やす
let preDecrement = --count; // まず count を1減らしてから代入
let postDecrement = count--; // まず今の値を代入してから1減らす

console.log('count:', count);
console.log('preIncrement:', preIncrement);
console.log('postIncrement:', postIncrement);
console.log('preDecrement:', preDecrement);
console.log('postDecrement:', postDecrement);

/* -------------------------------------------------------------
  10. 論理演算子
------------------------------------------------------------- */
let andResult = true && false; // AND
let orResult = true || false; // OR
let notResult = !true; // NOT

console.log('andResult:', andResult);
console.log('orResult:', orResult);
console.log('notResult:', notResult);

/* -------------------------------------------------------------
  11. 比較演算子
------------------------------------------------------------- */
let isGreaterThan = 5 > 3; // 大なり
let isLessThan = 5 < 3; // 小なり
let isGreaterThanOrEqual = 5 >= 3; // 以上
let isLessThanOrEqual = 5 <= 3; // 以下
let isEqual = 5 == 5; // 等価比較
let isNotEqual = 5 != 3; // 不等価比較
let isStrictEqual = 5 === 5; // 厳密等価比較
let isNotStrictEqual = 5 !== 3; // 厳密不等価比較

console.log('isGreaterThan:', isGreaterThan);
console.log('isLessThan:', isLessThan);
console.log('isGreaterThanOrEqual:', isGreaterThanOrEqual);
console.log('isLessThanOrEqual:', isLessThanOrEqual);
console.log('isEqual:', isEqual);
console.log('isNotEqual:', isNotEqual);
console.log('isStrictEqual:', isStrictEqual);
console.log('isNotStrictEqual:', isNotStrictEqual);

/*
  Tips:
  厳格等価比較でオブジェクトや配列を比較すると、参照が同じ場合のみ true になる
  参照が同じというのは、同じオブジェクトや配列を指している場合です。
  新しいオブジェクトや配列を作成すると、たとえ内容が同じでも参照は異なるため、比較結果は false になります。
*/
const coffee1 = { type: 'Latte' };
const coffee2 = { type: 'Latte' };
const coffee3 = coffee1;

console.log('coffee1 === coffee2:', coffee1 === coffee2); // false
console.log('coffee1 === coffee3:', coffee1 === coffee3); // true

/*
  Tips:
  文字列の比較は、文字コードの順序に基づいて行われます。
*/
const str1 = 'a';
const str2 = 'b';
console.log('str1 < str2:', str1 < str2);

const str3 = 'A';
const str4 = 'a';
console.log('str3 < str4:', str3 < str4);

/* -------------------------------------------------------------
  12. Null 合体演算子
------------------------------------------------------------- */
// Null合体演算子（??）は、左側の値が null または undefined の場合に右側の値を返す演算子です。

let value1 = '' ?? 'Default Value'; // 空文字は null ではないので、value1 は '' になります

/* -------------------------------------------------------------
  13. 論理否定演算子
------------------------------------------------------------- */
// 論理否定演算子（!）は、真偽値を反転させる演算子です。
let isFalse = !true; // isFalse は false になります
let isTrue = !!true; // isTrue は true になります（!!で二重否定）

let castedFalse = !0; // 0 は falsy なので、!0 は true になります

/* -------------------------------------------------------------
  14. 三項演算子
------------------------------------------------------------- */
// 三項演算子（条件演算子）は、条件式に基づいて値を選択するための演算子です。
let result = true ? 'Value if true' : 'Value if false'; // result は 'Value if true' になります
