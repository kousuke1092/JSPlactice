'use strict';

/* -------------------------------------------------------------
  JavaScript: 発展的な関数の使い方
-------------------------------------------------------------- */
// index.html から読み込み、開発者ツールのコンソールで実行結果を確認します。
console.log('=== JavaScript: 発展的な関数の使い方 ===');

/* -------------------------------------------------------------
  1. レキシカル環境とスコープ
-------------------------------------------------------------- */
// スコープは、変数や関数を参照できる範囲です。
// 関数が参照できる変数は、関数を呼び出した場所ではなく、定義した場所で決まります。
const globalVariable = 'グローバル変数';

function showVariables() {
  const localVariable = '関数内の変数';
  console.log('グローバルスコープ:', globalVariable);
  console.log('関数スコープ:', localVariable);
}

showVariables();

// 関数を呼び出すたびに、その呼び出しに対応するレキシカル環境が作られます。
// 関数の実行が終わると通常は不要になりますが、内側の関数が参照している場合は保持されます。

/* -------------------------------------------------------------
  2. クロージャ
-------------------------------------------------------------- */
// クロージャは、関数と、その関数が定義されたときのレキシカル環境の組み合わせです。
// 内側の関数は、外側の関数の実行が終わった後も、その環境にある変数を参照できます。
function createCounter() {
  let count = 0;

  return function increment() {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log('クロージャによるカウント:', counter()); // 1
console.log('クロージャによるカウント:', counter()); // 2
console.log('クロージャによるカウント:', counter()); // 3

// クロージャが保持するのは変数の値のコピーではなく、変数を参照できる環境です。
let fruit = 'りんご';
function showFruit() {
  console.log('定義した場所の変数:', fruit);
}

fruit = 'バナナ';
showFruit();

/* -------------------------------------------------------------
  3. クロージャでプライベート変数を作る
-------------------------------------------------------------- */
// age は返されたメソッドからだけ参照でき、外部から直接変更できません。
function createPerson(name) {
  let age = 0;

  return {
    name,
    getAge() {
      return age;
    },
    incrementAge() {
      age++;
      return age;
    },
  };
}

const person = createPerson('Kousuke');
console.log('名前:', person.name);
console.log('作成時の年齢:', person.getAge()); // 0
console.log('年齢を増やす:', person.incrementAge()); // 1
console.log('現在の年齢:', person.getAge()); // 1

/* -------------------------------------------------------------
  4. 即時実行関数式（IIFE）
-------------------------------------------------------------- */
// 関数を定義すると同時に実行する書き方です。
// スコープを分ける目的で使われていましたが、現在はブロックスコープなども利用できます。
const iifeCounter = (() => {
  let count = 0;

  return () => {
    count++;
    return count;
  };
})();

console.log('IIFEで作ったカウンター:', iifeCounter()); // 1
console.log('IIFEで作ったカウンター:', iifeCounter()); // 2

/* -------------------------------------------------------------
  5. 再帰関数
-------------------------------------------------------------- */
// 再帰関数は、自分自身を呼び出す関数です。
// 再帰を止める条件（基底条件）がないと、呼び出しが続いてエラーになります。
// 階乗: 3! = 3 * 2 * 1。ここでは 0 以上の整数を受け取るものとします。
const factorial = function calculateFactorial(number) {
  if (number <= 1) {
    return 1;
  }

  return number * calculateFactorial(number - 1);
};

console.log('階乗（名前付き関数式）:', factorial(3)); // 6

// 条件演算子を使うと、同じ処理を短く書けます。
const factorialBriefly = (number) =>
  number <= 1 ? 1 : number * factorialBriefly(number - 1);

console.log('階乗（アロー関数）:', factorialBriefly(3)); // 6
