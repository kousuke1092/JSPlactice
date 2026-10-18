'use strict';

/* =============================================================
  第7章: Prototypeとクラス
  -------------------------------------------------------------
  この章で学ぶこと
  ・プロトタイプチェーン
  ・プロトタイプを確認・変更する方法（__proto__ / getPrototypeOf / setPrototypeOf）

  実行方法
  ・index.html をブラウザーで開き、開発者ツールのコンソールで結果を確認します。
============================================================= */
console.log('=== 第7章: Prototypeとクラス ===');

/* -------------------------------------------------------------
  1. プロトタイプチェーン
-------------------------------------------------------------- */
// すべてのオブジェクトは、内部に [[Prototype]] という隠れたプロパティを持っています。
// [[Prototype]] の値は、別のオブジェクトか null です。
// オブジェクトにないプロパティを使おうとすると、[[Prototype]] のオブジェクトを順にたどって探します。
// このつながりを「プロトタイプチェーン」と呼びます。

// 元になるオブジェクトを作ります。
const animal = {
  eat() {
    console.log('食べる');
  },
};

// Object.create(animal) で、animal をプロトタイプに持つオブジェクトを作ります。
const dog = Object.create(animal);

dog.bark = function () {
  console.log('ワン！');
};

// 自分自身が持つメソッドは、そのまま使えます。
dog.bark(); // ワン！

// dog 自身に eat はありませんが、プロトタイプの animal から見つかります。
dog.eat(); // 食べる

// プロパティを探す順番: dog 自身 → animal → Object.prototype → null（終了）

// どこにプロパティがあるかを確認します。
console.log('dog 自身が bark を持つ:', Object.hasOwn(dog, 'bark')); // true
console.log('dog 自身が eat を持つ:', Object.hasOwn(dog, 'eat')); // false

// dog のプロトタイプは animal です。
console.log('dog のプロトタイプは animal:', Object.getPrototypeOf(dog) === animal); // true

// チェーンをたどると、最後は null で終わります。
console.log(
  'animal のプロトタイプは Object.prototype:',
  Object.getPrototypeOf(animal) === Object.prototype,
); // true
console.log('Object.prototype のプロトタイプ:', Object.getPrototypeOf(Object.prototype)); // null

// どこにも見つからなければ undefined になります。
console.log('存在しないプロパティ:', dog.fly); // undefined

/*
  【ポイント】
  ・プロパティは、まず自分自身から探す
  ・なければ、プロトタイプをたどって探す
  ・見つかれば、その値やメソッドを使う
  ・最後（null）まで見つからなければ undefined になる
*/

/* -------------------------------------------------------------
  2. プロトタイプを確認・変更する方法
-------------------------------------------------------------- */
// コンソールでオブジェクトを開くと、[[Prototype]] を確認できます。
const obj = {
  a: 1,
  b: 2,
};

console.log('obj:', obj);
/* コンソールの表示
  ▼{ a: 1, b: 2 }
    a: 1
    b: 2
    ▶[[Prototype]]: Object
*/

// --- 1. __proto__ ---
// __proto__ には getter と setter があり、プロトタイプの取得と変更ができます。
console.log('__proto__ で取得:', obj.__proto__ === Object.prototype); // true

obj.__proto__ = { c: 3 };
console.log('__proto__ で変更後の obj.c:', obj.c); // 3（プロトタイプから見つかる）

// --- 2. Object.getPrototypeOf() ---
// 引数に渡したオブジェクトのプロトタイプを返します。
console.log('getPrototypeOf:', Object.getPrototypeOf(obj)); // { c: 3 }

// --- 3. Object.setPrototypeOf() ---
// 第1引数のオブジェクトのプロトタイプを、第2引数のオブジェクトに変更します。
Object.setPrototypeOf(obj, { d: 4 });
console.log('setPrototypeOf 後の obj.d:', obj.d); // 4
console.log('setPrototypeOf 後の obj.c:', obj.c); // undefined（前のプロトタイプとのつながりは切れる）

/*
  【注意】
  ・__proto__ は古い書き方で、現在は Object.getPrototypeOf / setPrototypeOf の使用が推奨されています。
  ・作成済みのオブジェクトのプロトタイプを変更すると、動作が遅くなることがあります。
    最初から決まっている場合は Object.create を使います。
*/

/* -------------------------------------------------------------
  3. まとめ
-------------------------------------------------------------- */
// ・すべてのオブジェクトはプロトタイプ（別のオブジェクトか null）を持つ
// ・自身にないプロパティは、プロトタイプチェーンをたどって探される
// ・Object.create(proto) で、proto をプロトタイプに持つオブジェクトを作れる
// ・プロトタイプの確認は Object.getPrototypeOf、変更は Object.setPrototypeOf を使う
