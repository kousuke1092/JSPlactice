'use strict';

/* -------------------------------------------------------------
  JavaScript: オブジェクトの高度な機能
-------------------------------------------------------------- */
// このファイルでは、プロパティの扱い方、コピー、分割代入、this などを順に確認します。
// index.html をブラウザーで開き、開発者ツールのコンソールで実行結果を確認してください。
console.log('=== JavaScript: オブジェクトの高度な機能 ===');

/* -------------------------------------------------------------
  0. オブジェクトの復習
-------------------------------------------------------------- */
// オブジェクトは、キー（プロパティ名）と値の組み合わせをまとめて管理します。
const person = {
  name: 'kousuke', // プロパティ
  age: '29',
  // オブジェクトのプロパティに設定された関数を「メソッド」と呼びます。
  greeting: function () {},
};

/* -------------------------------------------------------------
  1. オブジェクトのキーについて
-------------------------------------------------------------- */
const interests = 'interests';
const person_1 = {
  name: 'kousuke',
  age: '29',
  greeting: function () {},
  // オブジェクトのキーには、予約語も使用できます。
  const: 'const',
  // 文字列のキーは、空白を含む名前にもできます。
  'current city': 'Tokyo',
  // 数値のキーは、内部では文字列として扱われます。
  3: 3,
  3.1: 3.1,
  // [式] と書くと、式の評価結果をキーにできます（計算した値や変数など）。
  [-3]: -3,
  [interests]: ['music', 'travel'],
};

/* -------------------------------------------------------------
  2. プロパティへのアクセス
-------------------------------------------------------------- */
// ドット記法は、キーが空白などを含まない識別子として書ける場合に使います。
console.log(person.age);

// ブラケット記法は、空白を含むキーや、変数・式で指定するキーに使います。
console.log(person['current city']);
console.log(person[interests]);
console.log(person['age']);
console.log(person['greeting']());

// for...in では、列挙可能なキーを順に取り出せます。
// キーは文字列として取り出されます（Symbol のキーは対象外です）。
// プロトタイプから継承した列挙可能なキーも対象になる点に注意してください。
for (const key in person) {
  console.log(key, typeof key);
}

/* -------------------------------------------------------------
  3. オブジェクトの中身を一覧取得
-------------------------------------------------------------- */
// Object.keys / values / entries は、オブジェクト自身が持つ列挙可能なプロパティを配列で返します。
// for...in と異なり、プロトタイプから継承したプロパティは含みません。

// キーの配列
console.log(Object.keys(person));

// 値の配列
console.log(Object.values(person));

// [キー, 値] の配列
console.log(Object.entries(person));

/* -------------------------------------------------------------
  4. プロパティの削除
-------------------------------------------------------------- */
// delete 演算子で、オブジェクトから指定したプロパティを削除できます。
delete person.age;

/* -------------------------------------------------------------
  5. プロパティの省略記法
-------------------------------------------------------------- */
// 変数名をそのままキー名と値に使う場合は、キーと値の記述を省略できます。
const name = 'Espresso';
const size = 350;
const coffee = {
  name,
  size,
};

/* -------------------------------------------------------------
  6. スプレッド構文とオブジェクトのコピー
-------------------------------------------------------------- */
// ...object はプロパティを展開します。ここでは既存の値をコピーし、新しいプロパティを追加・上書きします。
const coffee2 = {
  ...coffee,
  isHot: true,
  name: 'Latte',
};

// スプレッド構文によるコピーはシャローコピー（浅いコピー）です。
// トップレベルの値はコピーされますが、ネストしたオブジェクトや配列は元と参照を共有します。
const coffeeWithOrigin = {
  name: 'Latte',
  origin: {
    country: 'Brazil',
  },
};
const shallowCopy = { ...coffeeWithOrigin };

shallowCopy.name = 'Mocha';
shallowCopy.origin.country = 'Colombia';
console.log('シャローコピー後の元の名前:', coffeeWithOrigin.name); // Latte
console.log('シャローコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia

// structuredClone は、対応するデータをネストした階層も含めてコピーします。
const deepCopy = structuredClone(coffeeWithOrigin);
deepCopy.origin.country = 'Ethiopia';
console.log('ディープコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia
console.log('ディープコピー後のコピーの産地:', deepCopy.origin.country); // Ethiopia
// 関数など structuredClone で複製できない値もあるため、データの内容に応じて使い分けます。

/* -------------------------------------------------------------
  7. オブジェクトの拡張・結合
-------------------------------------------------------------- */
// Object.assign(target, source...) は、source のプロパティを target にコピーします。
// target 自体が変更され、同じキーがあれば後から渡したオブジェクトの値で上書きされます。
const object1 = { a: 1 };
const object2 = { b: 2 };
const object3 = { a: 3, b: 3, c: 3 };
Object.assign(object1, object2, object3);
console.log('結合後の object1:', object1); // { a: 3, b: 3, c: 3 }

/* -------------------------------------------------------------
  8. 分割代入
-------------------------------------------------------------- */
const book = {
  title: 'JavaScript course',
  price: 9.99,
  author: {
    firstName: 'Arai',
    lastName: 'Kousuke',
  },
};

// プロパティ名と同じ名前の変数に値を取り出します。
const { title, price } = book;
console.log('タイトル:', title);
console.log('価格:', price);

// キー名: 変数名 の形で、別の名前の変数に取り出せます。
const { title: bookTitle } = book;
console.log('別名で取り出したタイトル:', bookTitle);

// ...rest には、先に取り出したプロパティ以外が新しいオブジェクトとして入ります。
// rest は分割代入の最後に記述します。
const { title: restBookTitle, ...bookDetails } = book;
console.log('残りのプロパティ:', bookDetails);

// プロパティが存在しない、または値が undefined の場合に使うデフォルト値を指定できます。
const { publisher = 'kousuke inc' } = book;
console.log('出版社:', publisher);
// デフォルト値は取り出した変数に適用されるだけで、book 自体は変更されません。

// ネストしたオブジェクトからも値を取り出せます。
const {
  author: { firstName, lastName },
} = book;
console.log('著者:', firstName, lastName);

/* -------------------------------------------------------------
  9. 関数の引数で分割代入
-------------------------------------------------------------- */
// 引数のオブジェクトから、必要なプロパティだけを取り出して使えます。
function showBookInfo({ title: bookName, price = '未設定' }) {
  console.log('関数で受け取ったタイトル:', bookName);
  console.log('関数で受け取った価格:', price);
}

showBookInfo(book);
showBookInfo({ title: 'JavaScript 入門' }); // price がないため、デフォルト値が使われます。

// 配列の引数は、要素の順番に対応して値を取り出します。
function showCoordinates([x, y]) {
  console.log('座標:', x, y);
}

showCoordinates([10, 20]);

/* -------------------------------------------------------------
  10. in 演算子
-------------------------------------------------------------- */
// 指定したキーがオブジェクト自身、またはそのプロトタイプチェーン上にあれば true を返します。
console.log('title' in book);

/* -------------------------------------------------------------
  11. Optional Chaining（オプショナルチェーン）
-------------------------------------------------------------- */
// ?. は、左側が null または undefined のときにそこで評価を止め、undefined を返します。
const reader = {
  profile: {
    name: 'Kousuke',
  },
  greet() {
    return 'こんにちは';
  },
};

// ネストしたプロパティを安全にたどります。
console.log('読者名:', reader.profile?.name); // Kousuke
console.log('住所:', reader.profile?.address?.city); // undefined

// 左側のオブジェクト自体が null や undefined の場合も、エラーになりません。
const missingReader = null;
console.log('読者情報:', missingReader?.profile?.name); // undefined

// ブラケット記法や、配列の要素へのアクセスにも使えます。
const firstTag = reader.profile?.tags?.[0];
console.log('最初のタグ:', firstTag); // undefined

// ?.() は、メソッドが null または undefined でないときだけ呼び出します。
console.log('挨拶:', reader.greet?.()); // こんにちは
console.log('未定義のメソッド:', reader.sayGoodbye?.()); // undefined
console.log('存在しない読者の挨拶:', missingReader?.greet?.()); // undefined

// ?? と組み合わせると、アクセス結果が null または undefined の場合の代替値を指定できます。
const readerName = missingReader?.profile?.name ?? '名前未登録';
console.log('読者名の初期値:', readerName); // 名前未登録

// ?. が短絡するのは null と undefined だけです。0 や空文字はそのまま評価されます。
console.log('空文字の長さ:', ''?.length); // 0

/* -------------------------------------------------------------
  12. this
-------------------------------------------------------------- */
// this の値は、関数が定義された場所ではなく、基本的に「どのように呼び出したか」で決まります。
// このファイルは通常のブラウザースクリプトとして読み込まれるため、トップレベルの this は window です。
console.log('トップレベルの this:', this);

let sayThis = function () {
  console.log(this);
};

// strict モードで単独の関数として呼び出すと、this は undefined になります。
sayThis();

const car = {
  color: 'red',
  sayThis,
  changeColor: function (color) {
    // メソッド呼び出しでは、呼び出し元のオブジェクトが this になります。
    this.color = color;
  },
};
// car.sayThis() の this は car です。
car.sayThis();

// スプレッド構文で作った car2 からメソッドを呼び出すと、this は car2 になります。
const car2 = { ...car };
car2.changeColor('white');
console.log('色を変更した car2:', car2);
