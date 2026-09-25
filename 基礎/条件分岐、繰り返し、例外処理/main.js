'use strict';

/* -------------------------------------------------------------
  JavaScript条件分岐、繰り返し、例外処理まとめ
------------------------------------------------------------- */

console.log('=== JavaScript 条件分岐、繰り返し、例外処理 ===');

/* -------------------------------------------------------------
  1. 条件分岐
------------------------------------------------------------- */
if (true) {
  console.log('条件が真です');
} else if (false) {
  console.log('条件が偽です');
} else {
  console.log('どちらでもない場合');
}

/*
  Tips :
  TruthyとFalsyについて
  JavaScriptでは、条件式の評価において、値が真（truthy）か偽（falsy）かを判断します。
  MDN Web Docsの「Truthy and Falsy」ページでは、どの値がtruthyでどの値がfalsyであるかを詳しく説明しています。
  参考リンク: https://developer.mozilla.org/ja/docs/Glossary/Truthy
*/
if (0) {
  console.log('これは実行されません');
} else if ('') {
  console.log('これも実行されません');
} else if (null) {
  console.log('これも実行されません');
}

/* -------------------------------------------------------------
  2. 繰り返し処理
------------------------------------------------------------- */
// forループは、指定した回数だけ繰り返し処理を行います。
for (let i = 0; i < 5; i++) {
  console.log('forループ:', i);
}

// whileループは、条件が真である限り繰り返し処理を行います。
let count = 0;
while (count < 5) {
  console.log('whileループ:', count);
  count++;
}
//  do...whileループは、条件を後で評価するため、少なくとも1回はループが実行されます。
do {
  console.log('do...whileループ:', count);
  count--;
} while (count > 0);

// forEachメソッドは、配列の各要素に対して指定した関数を実行します。
const numbers = [1, 2, 3, 4, 5];
numbers.forEach((num) => {
  console.log('forEachループ:', num);
});

// for-ofループは、反復可能なオブジェクト（配列や文字列など）の各要素に対して繰り返し処理を行います。
for (const num of numbers) {
  console.log('for-ofループ:', num);
}

// for-inループは、オブジェクトの列挙可能なプロパティに対して繰り返し処理を行います。
const person = { name: 'John', age: 30 };
for (const key in person) {
  console.log('for-inループ:', key, person[key]);
}

// continue文は、ループの現在の反復をスキップして次の反復に進みます。
for (let i = 0; i < 5; i++) {
  if (i === 2) {
    continue; // iが2のときはスキップ
  }
  console.log('continue文:', i);
}

/* -------------------------------------------------------------
  3. 例外処理
------------------------------------------------------------- */
// Errorオブジェクトを使って例外をスローし、try-catch文で例外をキャッチして処理することができます。
// finallyブロックは、例外の有無に関わらず必ず実行される処理を記述するために使用されます。
// 例外を握りつぶすこともできますが、通常は例外を再スローするか、適切なエラーハンドリングを行うことが推奨されます。
try {
  throw new Error('これは例外です');
} catch (error) {
  console.error('例外が発生しました:', error.message);
} finally {
  console.log('例外処理が終了しました');
}

/* -------------------------------------------------------------
  4. switch文
------------------------------------------------------------- */
// switch文は、複数の条件分岐を簡潔に書くための構文です。
let vegietable = 'tomato';
switch (vegietable) {
  case 'carrot': {
    const message = '人参です';
    console.log(`これは ${message}`);
    break;
  }
  case 'tomato': {
    const message = 'トマトです';
    console.log(`これは ${message}`);
    break;
  }
  default: {
    const message = 'その他の野菜です';
    console.log(`これは ${message}`);
  }
}
