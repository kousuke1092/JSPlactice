'use strict';

/* =============================================================
  第7章: Prototypeとクラス
  -------------------------------------------------------------
  この章で学ぶこと
  ・プロトタイプチェーン
  ・__proto__ / Object.getPrototypeOf / Object.setPrototypeOf / Object.create
  ・自身のプロパティの調べ方（hasOwnProperty / Object.hasOwn / in）
  ・for...in と Object.keys の違い
  ・ファクトリー関数とコンストラクター関数
  ・prototype プロパティによるメソッドの共有
  ・new.target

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
// 自分が持っていない道具を、親 → 祖父母 … と順に借りに行くイメージです。

// 元になるオブジェクトを作ります。
const animal = {
  eat() {
    console.log('食べる');
  },
};

// Object.create(animal) で、animal をプロトタイプに持つオブジェクトを作ります（2. で詳しく扱います）。
const dog = Object.create(animal);

dog.bark = function () {
  console.log('ワン！');
};

// 自分自身が持つメソッドは、そのまま使えます。
dog.bark(); // ワン！

// dog 自身に eat はありませんが、プロトタイプの animal から見つかります。
dog.eat(); // 食べる

// プロパティを探す順番: dog 自身 → animal → Object.prototype → null（終了）

// どこにプロパティがあるかを確認します（Object.hasOwn は第6章、3. で詳しく扱います）。
console.log('dog 自身が bark を持つ:', Object.hasOwn(dog, 'bark')); // true
console.log('dog 自身が eat を持つ:', Object.hasOwn(dog, 'eat')); // false

// dog のプロトタイプは animal です。
console.log(
  'dog のプロトタイプは animal:',
  Object.getPrototypeOf(dog) === animal,
); // true

// チェーンをたどると、最後は null で終わります。
// Object.prototype は、{} で作ったオブジェクトが最初から持っている共通のプロトタイプです。
// toString などのメソッドがどのオブジェクトでも使えるのは、ここから借りているためです。
console.log(
  'animal のプロトタイプは Object.prototype:',
  Object.getPrototypeOf(animal) === Object.prototype,
); // true
console.log(
  'Object.prototype のプロトタイプ:',
  Object.getPrototypeOf(Object.prototype),
); // null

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
// __proto__ には getter と setter（第6章）があり、プロトタイプの取得と変更ができます。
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

// --- 4. Object.create() ---
// 新しいオブジェクトを作り、同時にそのプロトタイプも設定します。
// ・第1引数: プロトタイプにしたいオブジェクト
// ・第2引数（省略可）: 追加するプロパティ。Property Descriptor（第6章）の形で書きます。
const obj1 = Object.create(
  { c: 3 }, // プロトタイプ
  {
    // obj1 自身のプロパティ d
    d: {
      value: 4,
      enumerable: true,
      // writable と configurable は省略したので false になります。
    },
  },
);

// 作成後に、通常どおりプロパティを追加することもできます。
obj1.a = 1;
obj1.b = 2;

console.log('obj1:', obj1); // { d: 4, a: 1, b: 2 }
console.log('obj1 のプロトタイプ:', Object.getPrototypeOf(obj1)); // { c: 3 }
console.log('obj1.c:', obj1.c); // 3（プロトタイプから見つかる）
console.log('obj1 自身が c を持つ:', Object.hasOwn(obj1, 'c')); // false

/*
  【注意】
  ・__proto__ は古い書き方で、現在は Object.getPrototypeOf / setPrototypeOf の使用が推奨されています。
  ・作成済みのオブジェクトのプロトタイプを変更すると、動作が遅くなることがあります。
    最初から決まっている場合は Object.create を使います。
*/

/* -------------------------------------------------------------
  3. 自身のプロパティか調べる（hasOwnProperty / Object.hasOwn / in）
-------------------------------------------------------------- */
// どれも「プロパティがあるか」を true / false で調べます。
// 違いは「どこまで探すか」です。
// ・hasOwnProperty / Object.hasOwn … オブジェクト「自身」だけを見る
// ・in 演算子                      … プロトタイプチェーンまでたどって見る

// 1. の dog を使って比べます。
// ・bark     … dog 自身にある
// ・eat      … プロトタイプ（animal）にある
// ・toString … さらに先のプロトタイプ（Object.prototype）にある
// ・fly      … どこにもない

// ■ obj.hasOwnProperty(キー)
// Object.prototype から借りているメソッドです。自身が持っていれば true を返します。
console.log('hasOwnProperty bark:', dog.hasOwnProperty('bark')); // true
console.log('hasOwnProperty eat:', dog.hasOwnProperty('eat')); // false
console.log('hasOwnProperty toString:', dog.hasOwnProperty('toString')); // false
console.log('hasOwnProperty fly:', dog.hasOwnProperty('fly')); // false

// ■ Object.hasOwn(obj, キー)
// hasOwnProperty と同じ結果を返す、新しい書き方です（ES2022）。
console.log('hasOwn bark:', Object.hasOwn(dog, 'bark')); // true
console.log('hasOwn eat:', Object.hasOwn(dog, 'eat')); // false
console.log('hasOwn toString:', Object.hasOwn(dog, 'toString')); // false
console.log('hasOwn fly:', Object.hasOwn(dog, 'fly')); // false

// ■ キー in obj
// 自身になくても、プロトタイプチェーンのどこかにあれば true を返します。
console.log('in bark:', 'bark' in dog); // true
console.log('in eat:', 'eat' in dog); // true（animal にある）
console.log('in toString:', 'toString' in dog); // true（Object.prototype にある）
console.log('in fly:', 'fly' in dog); // false

// ■ なぜ hasOwnProperty より Object.hasOwn が勧められるのか
// hasOwnProperty は Object.prototype から借りているメソッドなので、借りられないと使えません。
// 例: Object.create(null) で作ったオブジェクトは、プロトタイプがないので hasOwnProperty を持ちません。
const noProtoObj = Object.create(null);
noProtoObj.a = 1;

try {
  noProtoObj.hasOwnProperty('a');
} catch (error) {
  console.log('hasOwnProperty のエラー:', error.message); // noProtoObj.hasOwnProperty is not a function
}

// Object.hasOwn は Object に直接ついているので、どんなオブジェクトにも使えます。
console.log('hasOwn なら使える:', Object.hasOwn(noProtoObj, 'a')); // true

/*
  比較（dog で調べた場合）
                 | hasOwnProperty / Object.hasOwn | in 演算子
  ---------------+--------------------------------+-----------
  bark（自身）   | true                           | true
  eat（親）      | false                          | true
  toString（祖） | false                          | true
  fly（なし）    | false                          | false

  【ポイント】
  ・自身が持っているかを調べるなら Object.hasOwn を使う（hasOwnProperty は古い書き方）
  ・借りているものも含めて「使えるか」を調べるなら in 演算子を使う
*/

/* -------------------------------------------------------------
  4. for...in と Object.keys の違い
-------------------------------------------------------------- */
// 2. で作った obj1 を使って比べます。
// ・obj1 自身のプロパティ: d, a, b
// ・プロトタイプ { c: 3 } のプロパティ: c

// --- 1. for...in ---
// for...in は、自身のプロパティに加えて、プロトタイプのプロパティまでたどってループします。
for (const key in obj1) {
  console.log('for...in:', key);
}
/* コンソールの表示
  for...in: d
  for...in: a
  for...in: b
  for...in: c   ← obj1 自身にはないが、プロトタイプから出てくる
*/

// 補足: Object.prototype まではループしないのはなぜ？
// for...in が対象にするのは、enumerable（第6章）が true のプロパティだけです。
// Object.prototype のプロパティ（toString など）は enumerable が false なので出てきません。

// --- 2. Object.keys ---
// Object.keys は、自身のプロパティだけを配列で返します（プロトタイプは見ません）。
console.log('Object.keys:', Object.keys(obj1)); // ['d', 'a', 'b']

// for...of と組み合わせると、自身のプロパティだけをループできます。
for (const key of Object.keys(obj1)) {
  console.log('Object.keys + for...of:', key);
}
/* コンソールの表示
  Object.keys + for...of: d
  Object.keys + for...of: a
  Object.keys + for...of: b
*/

// --- 3. for...in と Object.hasOwn ---
// for...in を使う場合は、3. の Object.hasOwn で自身のプロパティだけに絞り込めます。
for (const key in obj1) {
  if (Object.hasOwn(obj1, key)) {
    console.log('for...in + Object.hasOwn:', key); // d, a, b
  }
}

/*
  【ポイント】
  ・for...in は、プロトタイプのプロパティまでループする
  ・Object.keys / Object.values / Object.entries / Object.getOwnPropertyNames は、自身のプロパティだけを見る
  ・意図しないプロパティが混ざるのを防ぐため、実務では for...in より
    Object.keys（values / entries）+ for...of がよく使われる
*/

/* -------------------------------------------------------------
  5. ファクトリー関数とコンストラクター関数
-------------------------------------------------------------- */
// 同じ形のオブジェクトをたくさん作るための「設計図」の作り方を学びます。
// この考え方が、後で学ぶクラスの土台になります。

// --- 1. なぜ設計図が必要か ---
// 同じ形のオブジェクトを1つずつ書くと、同じコードを何度も繰り返すことになります。
const user1 = {
  name: 'Taro',
  age: 30,
  greeting() {},
};

const user2 = {
  name: 'Kousuke',
  age: 29,
  greeting() {},
};

const user3 = {
  name: 'Hanako',
  age: 18,
  greeting() {},
};
// 問題点: プロパティを1つ増やすだけでも、すべてのオブジェクトを書き直す必要があります。

// --- 2. ファクトリー関数 ---
// オブジェクトを作って return する、ふつうの関数です。
// 「オブジェクトを作る工場（factory）」なので、ファクトリー関数と呼びます。
// 名前は createXxx のように、先頭を小文字にするのが一般的です。
function createUser(name, age) {
  // ① 自分で {} を作り、② プロパティを入れて、③ 自分で return する
  return {
    name,
    age,
    greeting() {
      console.log(`こんにちは、${this.name}です。`);
    },
  };
}

// ふつうの関数なので、new は不要です。
const factoryUser1 = createUser('Taro', 30);
const factoryUser2 = createUser('Hanako', 18);

console.log(factoryUser1); // { name: 'Taro', age: 30, greeting: ƒ }
console.log(factoryUser2); // { name: 'Hanako', age: 18, greeting: ƒ }
factoryUser1.greeting(); // こんにちは、Taroです。

// --- 3. コンストラクター関数 ---
// ファクトリー関数の ①{} を作る と ③return する を、new が自動でやってくれる関数です。
// このような関数を「コンストラクター関数」と呼びます。
// 名前は、ふつうの関数と区別するために先頭を大文字にします（パスカルケース）。
const UserConstructor = function (name, age) {
  // new を付けて呼ぶと、次の流れで動きます。
  // ① 空のオブジェクト {} が作られ、this に入る（隠れた処理）
  // ② this にプロパティを追加する（ここに書く処理）
  this.name = name;
  this.age = age;
  this.greeting = function () {
    console.log(`こんにちは、${this.name}です。`);
  };
  // ③ this が自動で返される（return を書かなくてよい）
};

// new を付けて呼び出すと、設計図どおりのオブジェクトが作られます。
// 作られたオブジェクトを「インスタンス」と呼びます。
const user4 = new UserConstructor('Ichiro', 25);
const user5 = new UserConstructor('Jiro', 20);
const user6 = new UserConstructor('Saburo', 15);

console.log(user4); // UserConstructor { name: 'Ichiro', age: 25, greeting: ƒ }
console.log(user5); // UserConstructor { name: 'Jiro', age: 20, greeting: ƒ }
console.log(user6); // UserConstructor { name: 'Saburo', age: 15, greeting: ƒ }
user4.greeting(); // こんにちは、Ichiroです。

// --- 4. ファクトリー関数とコンストラクター関数の違い ---
// コンストラクター関数で作ったインスタンスは、instanceof で「どの設計図から作られたか」を判定できます。
console.log(
  'user4 は UserConstructor から作られた:',
  user4 instanceof UserConstructor,
); // true

// ファクトリー関数で作ったオブジェクトは、ただのオブジェクトなので判定できません。
console.log('factoryUser1 の表示:', factoryUser1); // { name: 'Taro', ... }（先頭に設計図の名前が付かない）

/*
  比較
                       | ファクトリー関数         | コンストラクター関数
  ---------------------+--------------------------+-------------------------
  呼び出し方           | createUser()             | new UserConstructor()
  {} の作成と return   | 自分で書く               | new が自動でやる
  名前の付け方         | createXxx（先頭小文字）  | Xxx（先頭大文字）
  instanceof での判定  | できない                 | できる

  【注意】
  ・コンストラクター関数に new を付け忘れると this が undefined になり、エラーになります（'use strict' の場合）。
    防ぎ方は 7. で扱います。
*/

/* -------------------------------------------------------------
  6. prototype プロパティでメソッドを共有する
-------------------------------------------------------------- */
// ■ 問題: this にメソッドを入れると、インスタンスごとに同じ関数が作られる
const UserConstructor1 = function (name, age) {
  this.name = name;
  this.age = age;
  this.greeting = function () {
    return `Hi! This is ${this.name}. I am ${this.age} years old.`;
  };
};

const badUser1 = new UserConstructor1('Taro', 30);
const badUser2 = new UserConstructor1('Hanako', 18);

// 中身は同じでも、別々の関数として作られています（インスタンスが1000個なら関数も1000個）。
console.log(
  'this に入れた greeting は同じ関数か:',
  badUser1.greeting === badUser2.greeting,
); // false

// ■ 解決: メソッドはコンストラクター関数の prototype プロパティに入れる
// function キーワードで作った関数は、prototype というプロパティを持っています。
// 中身は最初から用意されているオブジェクトで、メソッドを入れるための置き場所です。
// new で作られたインスタンスは、この prototype を自分のプロトタイプ（[[Prototype]]）にします。
// つまり、prototype に入れたメソッドは、すべてのインスタンスからプロトタイプチェーン（1.）で借りて使えます。
const UserConstructor2 = function (name, age) {
  // インスタンスごとに違う値（データ）だけを this に入れる
  this.name = name;
  this.age = age;
};

console.log('prototype の中身:', UserConstructor2.prototype); // { constructor: ƒ }

// 補足: アロー関数やオブジェクトのメソッド記法（greeting() {}）で作った関数は prototype を持たず、new もできません。
console.log('アロー関数の prototype:', (() => {}).prototype); // undefined

// 全インスタンスで共通の処理（メソッド）は prototype に1つだけ入れる
UserConstructor2.prototype.greeting = function () {
  return `Hi! This is ${this.name}. I am ${this.age} years old.`;
};

const goodUser1 = new UserConstructor2('Taro', 30);
const goodUser2 = new UserConstructor2('Hanako', 18);

// 呼び出し方はこれまでと同じです。
console.log(goodUser1.greeting()); // Hi! This is Taro. I am 30 years old.
console.log(goodUser2.greeting()); // Hi! This is Hanako. I am 18 years old.

// 両方のインスタンスが、同じ1つの関数を使っています。
console.log(
  'prototype に入れた greeting は同じ関数か:',
  goodUser1.greeting === goodUser2.greeting,
); // true

// greeting はインスタンス自身ではなく、プロトタイプにあります（3. の調べ方で確認）。
console.log(
  'goodUser1 自身が greeting を持つ:',
  Object.hasOwn(goodUser1, 'greeting'),
); // false
console.log('goodUser1 で greeting が使えるか:', 'greeting' in goodUser1); // true
console.log(
  'goodUser1 のプロトタイプは UserConstructor2.prototype:',
  Object.getPrototypeOf(goodUser1) === UserConstructor2.prototype,
); // true

// プロパティを探す順番: goodUser1 自身 → UserConstructor2.prototype → Object.prototype → null

/*
  【注意】prototype と [[Prototype]] は別物
  ・UserConstructor2.prototype … 関数が持つプロパティ。「new で作るインスタンスに渡すプロトタイプ」を入れておく場所
  ・goodUser1 の [[Prototype]] … インスタンスが持つ隠れたプロパティ。プロパティを借りに行く先
  ・new すると、goodUser1 の [[Prototype]] に UserConstructor2.prototype がセットされる
*/

/* -------------------------------------------------------------
  7. コンストラクター関数の3つの特徴
-------------------------------------------------------------- */
// 1つ目：new.target
// new.target は、関数が new 付きで呼ばれたかを調べるための特別な値です。
// ・new 付きで呼ばれた → new.target には、呼ばれた関数そのものが入る
// ・new なしで呼ばれた → new.target は undefined になる
const CheckNewTarget = function () {
  console.log(
    'new.target は CheckNewTarget か:',
    new.target === CheckNewTarget,
  );
};

new CheckNewTarget(); // new.target は CheckNewTarget か: true
CheckNewTarget(); // new.target は CheckNewTarget か: false（new.target は undefined）

// ■ 使いどころ: new の付け忘れを防ぐ
// new を付け忘れると this が undefined になり、this.name = ... でエラーになります（'use strict' の場合）。
// new.target で確認すれば、付け忘れたときにわかりやすいエラーを出せます。
const UserConstructor3 = function (name) {
  if (!new.target) {
    throw new Error('UserConstructor3 は new を付けて呼び出してください');
  }
  this.name = name;
};

const user7 = new UserConstructor3('Shiro');
console.log('new 付きで作成:', user7); // UserConstructor3 { name: 'Shiro' }

try {
  UserConstructor3('Goro'); // new を付け忘れた
} catch (error) {
  console.log('new なしのエラー:', error.message); // UserConstructor3 は new を付けて呼び出してください
}

// 補足: エラーにする代わりに、自動で new を付け直して呼ぶこともできます。
//   if (!new.target) {
//     return new UserConstructor3(name);
//   }
// 補足: class で作ったクラスは、new なしで呼ぶと JavaScript が自動でエラーにしてくれます。

// 2つ目：return について
// コンストラクター関数では return を書かなくても、new が自動で this を返します（5. の ③）。
// return を書いた場合は、何を返すかによって結果が変わります。
// ・オブジェクト（{}、配列、関数など）を return → this の代わりに、そのオブジェクトが返る
// ・プリミティブ値（数値、文字列、true など）を return → 無視されて、this が返る

// ■ オブジェクトを return した場合
const ReturnObject = function (name) {
  this.name = name;
  return { message: 'return したオブジェクト' };
};

const returnObjectUser = new ReturnObject('Taro');
console.log('オブジェクトを return:', returnObjectUser); // { message: 'return したオブジェクト' }（this は捨てられる）
console.log('name は入っているか:', returnObjectUser.name); // undefined
console.log(
  'ReturnObject から作られたか:',
  returnObjectUser instanceof ReturnObject,
); // false（ただのオブジェクトなので、prototype ともつながらない）

// ■ プリミティブ値を return した場合
const ReturnPrimitive = function (name) {
  this.name = name;
  return 100; // 無視される
};

const returnPrimitiveUser = new ReturnPrimitive('Hanako');
console.log('プリミティブ値を return:', returnPrimitiveUser); // ReturnPrimitive { name: 'Hanako' }（this が返る）

/*
  【注意】
  ・オブジェクトを return すると、せっかく作られた this（インスタンス）が捨てられてしまいます。
  ・コンストラクター関数では、ふつうは return を書きません。
*/

// 3つ目：() の省略について
// new を付けて呼ぶときは、new 関数名() の () を省略して new 関数名 と書けます。
// () を省略すると「引数を何も渡さずに呼んだ」のと同じになり、引数はすべて undefined になります。

// ■ 引数があるコンストラクター関数で () を省略した場合
// UserConstructor2（6.）は name と age を受け取るので、省略すると値が undefined のインスタンスになります。
// prettier-ignore
const omittedUser = new UserConstructor2; // new UserConstructor2() と同じ
console.log('引数ありで () を省略:', omittedUser); // UserConstructor2 { name: undefined, age: undefined }

// ■ 引数がないコンストラクター関数なら、() を省略しても問題ない
// もともと引数を受け取らないので、() の有無で結果は変わりません。
const NoArgsConstructor = function () {
  this.createdAt = 'インスタンスを作成しました';
};

const withParentheses = new NoArgsConstructor();
// prettier-ignore
const withoutParentheses = new NoArgsConstructor; // () を省略
console.log('引数なしで () あり:', withParentheses); // NoArgsConstructor { createdAt: 'インスタンスを作成しました' }
console.log('引数なしで () なし:', withoutParentheses); // NoArgsConstructor { createdAt: 'インスタンスを作成しました' }

/*
  【ポイント】
  ・() を省略すると、引数はすべて undefined になる
  ・そのため () を省略してよいのは、引数がないコンストラクター関数のときだけ

  【注意】
  ・省略できるのは、new を付けて呼ぶときだけです。ふつうの関数呼び出しで () を省略すると、
    関数を呼ばずに「関数そのもの」を参照することになります（第3章）。
  ・読みやすさのため、実務では引数がなくても () を付けて書くのが一般的です（Prettier などの整形ツールも () を付けます）。
*/

/* -------------------------------------------------------------
  8. class構文
-------------------------------------------------------------- */
// classキーワードを使用して定義したものは必ずnewを使って呼び出す
// class構文は省略記法のメソッドのみ書くことができる
// 普通のプロパティはconstructorメソッドを使用して設定する
class Car {
  constructor(brand) {
    this.brand = brand;
  }
  greeting() {}
  post() {}
}
const car1 = new Car('toyota');
console.log(car1.brand); // toyota

// --- classとコンストラクタ関数の3つの違いと4つの共通点 ---
// 違い1つ目：newで呼び出せるかどうか
// 違い2つ目：EnumerableがFalseになる→作成したプロパティが列挙不可（ループやキー取得の処理から隠される）
// 違い3つ目：classの中身は自動的にstrictモードになる

// 共通点1つ目：classを式としても定義できる
const User = class {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
  greeting() {}
};
// 共通点2つ目：classもnew.targetを持つ
// 共通点3つ目：argumentsオブジェクトを持つ（レストパラメーターが使用可能）
// 共通点4つ目：メソッドの記述方法は一緒

// --- getterとsetterをクラス構文で簡単に定義する方法 ---
// メソッドの前にgetやsetキーワードをつけるだけ
const User1 = class {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
  get greeting() {}
  set post(newValue) {}
};

// --- staticキーワードを使用して、クラスにメソッドを定義する方法 ---
// staticで宣言されたメソッドはプロトタイププロパティには入らず、所属するクラスに直接はいる（そのクラスから生成したインスタンスにはそのメソッドは引き継がれない）
const User2 = class {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
  static greeting() {}
};

/* -------------------------------------------------------------
  8. まとめ
-------------------------------------------------------------- */
// ・プロパティは自分自身 → プロトタイプの順に探される（プロトタイプチェーン）
// ・プロトタイプの取得・変更は Object.getPrototypeOf / setPrototypeOf、作成時の設定は Object.create
// ・自身のプロパティか調べるなら Object.hasOwn、チェーン全体なら in
// ・for...in はプロトタイプまでループする。自身だけなら Object.keys + for...of
// ・コンストラクター関数は new を付けて呼ぶ設計図。{} の作成と return を new が自動で行う
// ・インスタンスごとに違う値は this に、共通のメソッドは prototype に入れる
// ・new.target で、new の付け忘れを検出できる
// ・コンストラクター関数で return したオブジェクトは this の代わりに返る。プリミティブ値は無視される
// ・new Xxx と () を省略すると引数はすべて undefined になる。省略してよいのは引数がないときだけ
