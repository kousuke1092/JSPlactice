'use strict';

/* -------------------------------------------------------------
  JavaScript: オブジェクトの高度な機能
-------------------------------------------------------------- */
// index.html から読み込み、開発者ツールのコンソールで実行結果を確認します。
console.log('=== JavaScript: オブジェクトの高度な機能 ===');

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

console.log('名前:', person.name);
console.log('メソッドの実行結果:', person.greet());

// 変数名をそのままプロパティ名と値に使うときは、省略記法で書けます。
const drinkName = 'Espresso';
const drinkSize = 350;
const coffee = {
  drinkName,
  drinkSize,
};
console.log('省略記法で作ったオブジェクト:', coffee);

/* -------------------------------------------------------------
  2. プロパティ名とアクセス方法
-------------------------------------------------------------- */
// キーには予約語や空白を含む文字列、数値も使えます。
// [式] の形式（計算プロパティ名）では、式の評価結果をキーにできます。
const interestKey = 'interests';
const profile = {
  const: '予約語もキーにできる',
  'current city': 'Tokyo',
  3: '数値のキー',
  [-3]: '式から作ったキー',
  [interestKey]: ['music', 'travel'],
};

// ドット記法は、キーが識別子として書ける場合に使います。
console.log('数値キー:', profile[3]);

// ブラケット記法は、空白を含むキーや変数で指定するキーに使います。
console.log('現在の都市:', profile['current city']);
console.log('趣味:', profile[interestKey]);
console.log('計算プロパティ:', profile[-3]);

/* -------------------------------------------------------------
  3. プロパティの一覧を取得する
-------------------------------------------------------------- */
// Object.keys / values / entries は、自身が持つ列挙可能な文字列キーを対象にします。
const book = {
  title: 'JavaScript 入門',
  price: 2500,
};

console.log('キー:', Object.keys(book));
console.log('値:', Object.values(book));
console.log('キーと値:', Object.entries(book));

// for...in は、プロトタイプから継承した列挙可能なキーも対象にすることがあります。
// キーが自身のものかを確認する必要がある場合は Object.hasOwn を使います。
for (const key in book) {
  if (Object.hasOwn(book, key)) {
    console.log('自身のプロパティ:', key, book[key]);
  }
}

/* -------------------------------------------------------------
  4. プロパティの追加・更新・削除
-------------------------------------------------------------- */
// 代入で新しいプロパティを追加したり、既存の値を更新したりできます。
const student = {
  name: 'Aoi',
};

student.age = 20;
student.name = 'Ren';
console.log('追加・更新後:', student);

// delete はオブジェクト自身が持つプロパティを削除し、成功すると true を返します。
console.log('age の削除に成功:', delete student.age);
console.log('削除後の age:', student.age); // undefined

/* -------------------------------------------------------------
  5. スプレッド構文とコピー
-------------------------------------------------------------- */
// ...object は自身の列挙可能なプロパティを展開します。
// 後に書いたプロパティは、同じキーの値を上書きします。
const latte = {
  ...coffee,
  isHot: true,
  drinkName: 'Latte',
};
console.log('コピーして追加・上書き:', latte);

// オブジェクトのスプレッド構文によるコピーは浅いコピーです。
// ネストしたオブジェクトは元のオブジェクトと参照を共有します。
const coffeeWithOrigin = {
  name: 'Latte',
  origin: {
    country: 'Brazil',
  },
};
const shallowCopy = { ...coffeeWithOrigin };
shallowCopy.name = 'Mocha';
shallowCopy.origin.country = 'Colombia';
console.log('浅いコピー後の元の名前:', coffeeWithOrigin.name); // Latte
console.log('浅いコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia

// structuredClone は、対応するデータをネストした階層も含めてコピーします。
// 関数など複製できない値を含む場合は例外になるため、データに応じて使い分けます。
const deepCopy = structuredClone(coffeeWithOrigin);
deepCopy.origin.country = 'Ethiopia';
console.log('深いコピー後の元の産地:', coffeeWithOrigin.origin.country); // Colombia
console.log('深いコピー後のコピーの産地:', deepCopy.origin.country); // Ethiopia

/* -------------------------------------------------------------
  6. Object.assign によるコピーと結合
-------------------------------------------------------------- */
// Object.assign(target, source...) は、source のプロパティを target にコピーします。
// target 自体が変更され、同じキーは後から渡した値で上書きされます。
// このコピーも浅いコピーです。
const object1 = { a: 1 };
const object2 = { b: 2 };
const object3 = { a: 3, b: 3, c: 3 };
Object.assign(object1, object2, object3);
console.log('結合後の object1:', object1); // { a: 3, b: 3, c: 3 }

/* -------------------------------------------------------------
  7. オブジェクトの分割代入
-------------------------------------------------------------- */
// プロパティ名と同じ名前の変数に値を取り出せます。
const { title, price } = book;
console.log('タイトル:', title);
console.log('価格:', price);

// キー名: 変数名 の形で、別の名前の変数に取り出せます。
const { title: bookTitle } = book;
console.log('別名で取り出したタイトル:', bookTitle);

// ...rest には、先に取り出したプロパティ以外が新しいオブジェクトとして入ります。
const { title: restBookTitle, ...bookDetails } = book;
console.log('残りのプロパティ:', bookDetails);

// 値が undefined の場合に使うデフォルト値を指定できます。null には適用されません。
const { publisher = '出版社未登録' } = book;
console.log('出版社:', publisher);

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
console.log('著者:', firstName, lastName);

/* -------------------------------------------------------------
  8. 関数の引数で分割代入
-------------------------------------------------------------- */
// 引数のオブジェクトから、必要なプロパティだけを取り出して使えます。
function showBookInfo({ title: bookName, price = '未設定' }) {
  console.log('関数で受け取ったタイトル:', bookName);
  console.log('関数で受け取った価格:', price);
}

showBookInfo(book);
showBookInfo({ title: 'JavaScript 入門' }); // price がないため、デフォルト値を使います。

// 配列の引数は要素の順番に対応して値を取り出します。
function showCoordinates([x, y]) {
  console.log('座標:', x, y);
}

showCoordinates([10, 20]);

/* -------------------------------------------------------------
  9. in 演算子と自身のプロパティ
-------------------------------------------------------------- */
// in は、キーがオブジェクト自身またはプロトタイプチェーン上にあると true を返します。
console.log('title が存在する:', 'title' in book);
console.log('toString が存在する:', 'toString' in book); // 継承したプロパティ

// 自身のプロパティだけを調べる場合は Object.hasOwn を使います。
console.log('book 自身の toString:', Object.hasOwn(book, 'toString')); // false

/* -------------------------------------------------------------
  10. Optional Chaining と Null 合体演算子
-------------------------------------------------------------- */
// ?. は、左側が null または undefined のとき、そこで評価を止めて undefined を返します。
const reader = {
  profile: {
    name: 'Kousuke',
  },
  greet() {
    return 'こんにちは';
  },
};

console.log('読者名:', reader.profile?.name); // Kousuke
console.log('住所:', reader.profile?.address?.city); // undefined

// ブラケット記法、配列要素、メソッド呼び出しにも使えます。
console.log('最初のタグ:', reader.profile?.tags?.[0]); // undefined
console.log('挨拶:', reader.greet?.()); // こんにちは
console.log('未定義のメソッド:', reader.sayGoodbye?.()); // undefined

const missingReader = null;
console.log('読者情報:', missingReader?.profile?.name); // undefined

// ?? は、左側が null または undefined の場合だけ代替値を返します。
const readerName = missingReader?.profile?.name ?? '名前未登録';
console.log('読者名の初期値:', readerName); // 名前未登録
console.log('空文字の長さ:', ''?.length); // 0

/* -------------------------------------------------------------
  11. this とメソッド呼び出し
-------------------------------------------------------------- */
// 通常の関数の this は、基本的に呼び出し方で決まります。
// このファイルは通常のブラウザースクリプトなので、トップレベルの this は window です。
console.log('トップレベルの this は window:', this === window);

function showThis() {
  console.log('単独で呼び出したときの this:', this); // strict モードでは undefined
}

showThis();

const car = {
  color: 'red',
  showThis,
  changeColor(color) {
    this.color = color;
  },
};

// car.showThis() の this は car。メソッドは「どのオブジェクトから呼び出したか」で決まります。
car.showThis();
const anotherCar = { ...car };
anotherCar.changeColor('white');
console.log('色を変更した anotherCar:', anotherCar.color); // white
console.log('元の car の色:', car.color); // red

/* -------------------------------------------------------------
  12. アロー関数と this
-------------------------------------------------------------- */
// アロー関数は自分自身の this を持たず、定義された場所の外側の this を引き継ぎます。
const personWithMethods = {
  name: 'Kousuke',
  greet() {
    function normalFunction() {
      console.log('内側の通常関数の this:', this); // strict モードでは undefined
    }

    const arrowFunction = () => {
      console.log('内側のアロー関数の this.name:', this.name);
    };

    normalFunction();
    arrowFunction();
  },
};

personWithMethods.greet();

// アロー関数をメソッドにすると、呼び出し元のオブジェクトを this にできません。
const arrowMethod = {
  name: 'オブジェクトの名前',
  greet: () => this.name,
};
console.log('アロー関数のメソッド:', arrowMethod.greet() === window.name);

// 外側のメソッドの this をコールバック内でも使う場合、アロー関数が便利です。
const callbackUser = {
  name: 'Aoi',
  greetLater() {
    setTimeout(() => {
      console.log('遅延実行した挨拶:', this.name);
    }, 0);
  },
};

callbackUser.greetLater();

/* -------------------------------------------------------------
  13. call と apply
-------------------------------------------------------------- */
// call / apply は関数をすぐに実行し、this と引数を指定します。
// call は引数を順番に渡し、apply は引数を配列（または配列風オブジェクト）で渡します。
// アロー関数の this は call / apply では変更できません。
function describe(name, role) {
  console.log(`${this.team} の ${name}（${role}）`);
}

describe.call({ team: '開発チーム' }, 'Aoi', 'デザイナー');
describe.apply({ team: '学習チーム' }, ['Ren', '学習者']);

/* -------------------------------------------------------------
  14. bind
-------------------------------------------------------------- */
// bind は関数をすぐに実行せず、this と一部の引数を固定した新しい関数を返します。
const describeDeveloper = describe.bind(
  { team: 'JavaScript チーム' },
  'Kousuke',
);
describeDeveloper('エンジニア');

/* -------------------------------------------------------------
  15. getter と setter
-------------------------------------------------------------- */
// getter はプロパティを読み取るとき、setter は値を代入するときに実行されます。
// どちらも通常のプロパティと同じ書き方で使い、呼び出しに () は付けません。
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

pastaCalculator.total = 600;
console.log('人数:', pastaCalculator.member); // 10
console.log('必要なパスタの量:', pastaCalculator.total); // 600

// getter / setter を持つプロパティはアクセサプロパティです。
// servingSize や member のように値を直接保持するプロパティはデータプロパティです。

/* -------------------------------------------------------------
  16. Property Descriptor
-------------------------------------------------------------- */
// Property Descriptor はプロパティの値や属性を表します。
// データプロパティの属性は value / writable / enumerable / configurable です。
// Object.defineProperty で省略した属性は false になります。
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
);
descriptorSample.name = 'Latte';
console.log('変更後の name:', descriptorSample.name);
console.log('列挙されるキー:', Object.keys(descriptorSample));

// getter / setter の descriptor は value / writable の代わりに get / set を持ちます。
console.log(
  'total の descriptor:',
  Object.getOwnPropertyDescriptor(pastaCalculator, 'total'),
);

/* -------------------------------------------------------------
  17. 学習ポイントのまとめ
-------------------------------------------------------------- */
// プロパティの読み書き: ドット記法、ブラケット記法
// 一覧取得: Object.keys / values / entries、自身のキーだけを調べる Object.hasOwn
// コピー: スプレッド構文と Object.assign は浅いコピー、structuredClone は対応データの深いコピー
// this: 通常の関数は呼び出し方、アロー関数は定義時の外側の this を使う
// メソッド: this を使う場合は通常のメソッド構文を使う
