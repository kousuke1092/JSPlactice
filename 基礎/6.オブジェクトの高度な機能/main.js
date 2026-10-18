'use strict';

/* =============================================================
  第6章: オブジェクトの高度な機能
  -------------------------------------------------------------
  この章で学ぶこと
  ・プロパティ名とアクセス方法、プロパティの一覧取得
  ・オブジェクトのコピーと結合（スプレッド構文、Object.assign、structuredClone）
  ・分割代入
  ・in 演算子と Object.hasOwn
  ・Optional Chaining（?.）
  ・this とアロー関数、call / apply / bind
  ・getter / setter、Property Descriptor

  実行方法
  ・index.html をブラウザーで開き、開発者ツールのコンソールで結果を確認します。
============================================================= */
console.log('=== 第6章: オブジェクトの高度な機能 ===');

/* -------------------------------------------------------------
  1. オブジェクトとプロパティ
-------------------------------------------------------------- */
// オブジェクトは、プロパティ名（キー）と値を組み合わせてデータを管理します。
// プロパティの値にある関数は「メソッド」と呼ばれます。
const person = {
  name: 'Kousuke',
  age: 29,
  greet() {
    return `こんにちは、${this.name}です`;
  },
};

console.log('名前:', person.name); // Kousuke
console.log('メソッドの実行結果:', person.greet()); // こんにちは、Kousukeです

// 変数名をそのままプロパティ名にするときは、省略記法で書けます。
const drinkName = 'Espresso';
const drinkSize = 350;
const coffee = {
  drinkName, // drinkName: drinkName と同じ
  drinkSize,
};
console.log('省略記法で作ったオブジェクト:', coffee); // { drinkName: 'Espresso', drinkSize: 350 }

/* -------------------------------------------------------------
  2. プロパティ名とアクセス方法
-------------------------------------------------------------- */
// キーには予約語、空白を含む文字列、数値も使えます。
// [式] の形（計算プロパティ名）では、式の結果をキーにできます。
const interestKey = 'interests';
const profile = {
  const: '予約語もキーにできる',
  'current city': 'Tokyo',
  3: '数値のキー',
  [-3]: '式から作ったキー',
  [interestKey]: ['music', 'travel'],
};

// ドット記法: キーが変数名として書ける場合に使います。
console.log('予約語のキー:', profile.const);

// ブラケット記法: 空白を含むキー、数値のキー、変数で指定するキーに使います。
console.log('空白を含むキー:', profile['current city']); // Tokyo
console.log('数値のキー:', profile[3]); // 数値のキー
console.log('計算プロパティ:', profile[-3]); // 式から作ったキー
console.log('変数で指定:', profile[interestKey]); // ['music', 'travel']

/* -------------------------------------------------------------
  3. プロパティの一覧を取得する
-------------------------------------------------------------- */
// Object.keys / values / entries は、オブジェクト自身が持つプロパティを配列で返します。
const book = {
  title: 'JavaScript 入門',
  price: 2500,
};

console.log('キー:', Object.keys(book)); // ['title', 'price']
console.log('値:', Object.values(book)); // ['JavaScript 入門', 2500]
console.log('キーと値:', Object.entries(book)); // [['title', 'JavaScript 入門'], ['price', 2500]]

// for...in は、プロトタイプ（第7章）から受け継いだキーも対象になることがあります。
// 自身のキーだけを扱いたいときは Object.hasOwn で確認します。
for (const key in book) {
  if (Object.hasOwn(book, key)) {
    console.log('自身のプロパティ:', key, book[key]);
  }
}

/* -------------------------------------------------------------
  4. プロパティの追加・更新・削除
-------------------------------------------------------------- */
// 代入で、新しいプロパティの追加や既存の値の更新ができます。
const student = {
  name: 'Aoi',
};

student.age = 20; // 追加
student.name = 'Ren'; // 更新
console.log('追加・更新後:', student); // { name: 'Ren', age: 20 }

// delete でプロパティを削除します。成功すると true を返します。
console.log('age の削除に成功:', delete student.age); // true
console.log('削除後の age:', student.age); // undefined

/* -------------------------------------------------------------
  5. スプレッド構文とコピー
-------------------------------------------------------------- */
// { ...object } で、オブジェクトのプロパティを展開して新しいオブジェクトを作れます。
// 後に書いたプロパティが、同じキーの値を上書きします。
const latte = {
  ...coffee,
  isHot: true,
  drinkName: 'Latte',
};
console.log('コピーして追加・上書き:', latte); // { drinkName: 'Latte', drinkSize: 350, isHot: true }

// --- 浅いコピー ---
// スプレッド構文のコピーは「浅いコピー」です。
// 1階層目はコピーされますが、ネストしたオブジェクトは元と同じものを参照します。
const coffeeWithOrigin = {
  name: 'Latte',
  origin: {
    country: 'Brazil',
  },
};
const shallowCopy = { ...coffeeWithOrigin };
shallowCopy.name = 'Mocha';
shallowCopy.origin.country = 'Colombia';
console.log('浅いコピー後の元の名前:', coffeeWithOrigin.name); // Latte（影響なし）
console.log('浅いコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia（影響あり）

// --- 深いコピー ---
// structuredClone は、ネストした階層も含めてすべてコピーします。
const deepCopy = structuredClone(coffeeWithOrigin);
deepCopy.origin.country = 'Ethiopia';
console.log('深いコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia（影響なし）
console.log('深いコピー後のコピーの産地:', deepCopy.origin.country); // Ethiopia

/*
  【注意】
  ・structuredClone は、関数などコピーできない値を含むと例外（DataCloneError）になります。
*/

/* -------------------------------------------------------------
  6. Object.assign によるコピーと結合
-------------------------------------------------------------- */
// Object.assign(target, source1, source2, ...) は、source のプロパティを target にコピーします。
// target 自体が変更され、同じキーは後から渡した値で上書きされます（浅いコピー）。
const object1 = { a: 1 };
const object2 = { b: 2 };
const object3 = { a: 3, b: 3, c: 3 };
Object.assign(object1, object2, object3);
console.log('結合後の object1:', object1); // { a: 3, b: 3, c: 3 }

// 元のオブジェクトを変えたくないときは、空のオブジェクトを target にします。
const merged = Object.assign({}, object2, { d: 4 });
console.log('新しいオブジェクトに結合:', merged); // { b: 2, d: 4 }

/* -------------------------------------------------------------
  7. オブジェクトの分割代入
-------------------------------------------------------------- */
// オブジェクトのプロパティを、同じ名前の変数に取り出せます。
const { title, price } = book;
console.log('タイトル:', title); // JavaScript 入門
console.log('価格:', price); // 2500

// キー名: 変数名 の形で、別の名前の変数に取り出せます。
const { title: bookTitle } = book;
console.log('別名で取り出したタイトル:', bookTitle); // JavaScript 入門

// ...rest には、取り出したプロパティ以外が新しいオブジェクトとして入ります。
const { title: restBookTitle, ...bookDetails } = book;
console.log('残りのプロパティ:', bookDetails); // { price: 2500 }

// 値が undefined のときに使うデフォルト値を指定できます（null には適用されません）。
const { publisher = '出版社未登録' } = book;
console.log('出版社:', publisher); // 出版社未登録

// ネストしたオブジェクトからも値を取り出せます。
const authorBook = {
  author: {
    firstName: 'Kousuke',
    lastName: 'Arai',
  },
};
const {
  author: { firstName, lastName },
} = authorBook;
console.log('著者:', firstName, lastName); // Kousuke Arai

/* -------------------------------------------------------------
  8. 関数の引数で分割代入
-------------------------------------------------------------- */
// 引数で受け取ったオブジェクトから、必要なプロパティだけを取り出せます。
function showBookInfo({ title: bookName, price = '未設定' }) {
  console.log('関数で受け取ったタイトル:', bookName);
  console.log('関数で受け取った価格:', price);
}

showBookInfo(book); // JavaScript 入門 / 2500
showBookInfo({ title: 'JavaScript 入門' }); // price がないため、デフォルト値「未設定」を使う

// 配列の場合は、要素の順番に対応して値を取り出します。
function showCoordinates([x, y]) {
  console.log('座標:', x, y);
}

showCoordinates([10, 20]); // 10 20

/* -------------------------------------------------------------
  9. in 演算子と Object.hasOwn
-------------------------------------------------------------- */
// in は、キーがオブジェクト自身、またはプロトタイプ（第7章）にあれば true を返します。
console.log('title が存在する:', 'title' in book); // true
console.log('toString が存在する:', 'toString' in book); // true（受け継いだプロパティ）

// Object.hasOwn は、オブジェクト自身が持つプロパティだけを調べます。
console.log('book 自身の title:', Object.hasOwn(book, 'title')); // true
console.log('book 自身の toString:', Object.hasOwn(book, 'toString')); // false

/* -------------------------------------------------------------
  10. Optional Chaining（?.）と Null 合体演算子（??）
-------------------------------------------------------------- */
// ?. は、左側が null または undefined のとき、エラーにせず undefined を返します。
const reader = {
  profile: {
    name: 'Kousuke',
  },
  greet() {
    return 'こんにちは';
  },
};

console.log('読者名:', reader.profile?.name); // Kousuke
console.log('住所:', reader.profile?.address?.city); // undefined（エラーにならない）

// ブラケット記法、配列の要素、メソッド呼び出しにも使えます。
console.log('最初のタグ:', reader.profile?.tags?.[0]); // undefined
console.log('挨拶:', reader.greet?.()); // こんにちは
console.log('未定義のメソッド:', reader.sayGoodbye?.()); // undefined

const missingReader = null;
console.log('読者情報:', missingReader?.profile?.name); // undefined

// ?? と組み合わせると、値がないときの代わりの値を指定できます。
const readerName = missingReader?.profile?.name ?? '名前未登録';
console.log('読者名の初期値:', readerName); // 名前未登録

// 左側が null / undefined でなければ、そのまま続きを評価します。
console.log('空文字の長さ:', ''?.length); // 0

/* -------------------------------------------------------------
  11. this とメソッド呼び出し
-------------------------------------------------------------- */
// 通常の関数の this は、「どのように呼び出したか」で決まります。
// このファイルは通常のブラウザースクリプトなので、トップレベルの this は window です。
console.log('トップレベルの this は window:', this === window); // true

function showThis() {
  console.log('this:', this);
}

// 単独で呼び出すと、Strict モードでは this は undefined です。
showThis(); // undefined

const car = {
  color: 'red',
  showThis,
  changeColor(color) {
    this.color = color;
  },
};

// オブジェクト.メソッド() の形で呼び出すと、this はそのオブジェクトになります。
car.showThis(); // car オブジェクト

// 同じメソッドでも、呼び出したオブジェクトによって this が変わります。
const anotherCar = { ...car };
anotherCar.changeColor('white');
console.log('色を変更した anotherCar:', anotherCar.color); // white
console.log('元の car の色:', car.color); // red

/* -------------------------------------------------------------
  12. アロー関数と this
-------------------------------------------------------------- */
// アロー関数は自分自身の this を持たず、定義された場所の外側の this を使います。
const personWithMethods = {
  name: 'Kousuke',
  greet() {
    function normalFunction() {
      console.log('内側の通常関数の this:', this); // undefined（単独で呼び出したため）
    }

    const arrowFunction = () => {
      console.log('内側のアロー関数の this.name:', this.name); // Kousuke（greet の this）
    };

    normalFunction();
    arrowFunction();
  },
};

personWithMethods.greet();

// アロー関数をメソッドにすると、this は呼び出したオブジェクトになりません。
// ここでは外側（トップレベル）の this、つまり window を参照します。
const arrowMethod = {
  name: 'オブジェクトの名前',
  greet: () => this.name,
};
console.log('アロー関数のメソッドの this は window:', arrowMethod.greet() === window.name); // true

// 外側のメソッドの this をコールバック内で使いたいときは、アロー関数が便利です。
const callbackUser = {
  name: 'Aoi',
  greetLater() {
    setTimeout(() => {
      console.log('遅延実行した挨拶:', this.name); // Aoi
    }, 0);
  },
};

callbackUser.greetLater(); // setTimeout のため、他のログより後に表示される

/*
  【ポイント】
  ・メソッドは通常の関数（greet() { ... } の形）で書きます。
  ・メソッドの中のコールバックで this を使いたいときは、アロー関数を使います。
*/

/* -------------------------------------------------------------
  13. call と apply
-------------------------------------------------------------- */
// call / apply は、this を指定して関数をすぐに実行します。
// ・call: 引数を順番に渡す
// ・apply: 引数を配列で渡す
function describe(name, role) {
  console.log(`${this.team} の ${name}（${role}）`);
}

describe.call({ team: '開発チーム' }, 'Aoi', 'デザイナー'); // 開発チーム の Aoi（デザイナー）
describe.apply({ team: '学習チーム' }, ['Ren', '学習者']); // 学習チーム の Ren（学習者）

/*
  【注意】
  ・アロー関数の this は、call / apply / bind でも変更できません。
*/

/* -------------------------------------------------------------
  14. bind
-------------------------------------------------------------- */
// bind は関数をすぐには実行せず、this と一部の引数を固定した新しい関数を返します。
const describeDeveloper = describe.bind({ team: 'JavaScript チーム' }, 'Kousuke');
describeDeveloper('エンジニア'); // JavaScript チーム の Kousuke（エンジニア）

/* -------------------------------------------------------------
  15. getter と setter
-------------------------------------------------------------- */
// getter はプロパティを読み取るとき、setter は値を代入するときに実行される関数です。
// 使うときは通常のプロパティと同じように書き、() は付けません。
const pastaCalculator = {
  servingSize: 60,
  member: 4,
  get total() {
    return this.servingSize * this.member;
  },
  set total(newValue) {
    this.member = newValue / this.servingSize;
  },
};

console.log('必要なパスタの量（4人分）:', pastaCalculator.total); // 240（getter が実行される）
pastaCalculator.total = 600; // setter が実行される
console.log('人数:', pastaCalculator.member); // 10
console.log('必要なパスタの量:', pastaCalculator.total); // 600

/*
  【ポイント】
  ・getter / setter を持つプロパティを「アクセサプロパティ」と呼びます。
  ・servingSize や member のように値を直接持つプロパティを「データプロパティ」と呼びます。
*/

/* -------------------------------------------------------------
  16. Property Descriptor
-------------------------------------------------------------- */
// Property Descriptor は、プロパティの値と設定（属性）をまとめたものです。
// データプロパティの属性
// ・value: 値
// ・writable: 値を変更できるか
// ・enumerable: Object.keys や for...in で列挙されるか
// ・configurable: 削除や属性の変更ができるか
const descriptorSample = {};
Object.defineProperty(descriptorSample, 'name', {
  value: 'Coffee',
  writable: true,
  enumerable: true,
  configurable: true,
});

console.log(
  'name の descriptor:',
  Object.getOwnPropertyDescriptor(descriptorSample, 'name'),
); // { value: 'Coffee', writable: true, enumerable: true, configurable: true }

descriptorSample.name = 'Latte';
console.log('変更後の name:', descriptorSample.name); // Latte
console.log('列挙されるキー:', Object.keys(descriptorSample)); // ['name']

// Object.defineProperty で属性を省略すると false になります。
Object.defineProperty(descriptorSample, 'id', { value: 1 });
try {
  descriptorSample.id = 2;
} catch (error) {
  console.log('writable: false のプロパティへの代入:', error.name); // TypeError
}
console.log('id は列挙されない:', Object.keys(descriptorSample)); // ['name']

// アクセサプロパティの descriptor は、value / writable の代わりに get / set を持ちます。
console.log(
  'total の descriptor:',
  Object.getOwnPropertyDescriptor(pastaCalculator, 'total'),
); // { get: f, set: f, enumerable: true, configurable: true }

/* -------------------------------------------------------------
  17. まとめ
-------------------------------------------------------------- */
// ・プロパティの読み書きは、ドット記法とブラケット記法を使い分ける
// ・一覧取得は Object.keys / values / entries。自身のキーかは Object.hasOwn で確認
// ・スプレッド構文と Object.assign は浅いコピー、structuredClone は深いコピー
// ・?. で null / undefined のときにエラーを防ぎ、?? で代わりの値を指定する
// ・通常の関数の this は呼び出し方で決まり、アロー関数は外側の this を使う
// ・call / apply は this を指定してすぐ実行、bind は this を固定した関数を返す
// ・getter / setter はプロパティのように使える関数、descriptor はプロパティの設定
