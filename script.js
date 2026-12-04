// Firebaseから必要な機能を読み込む
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, push, set, onChildAdded } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// Firebaseと繋げるための情報設定
// GitHubに提出するときはxxxにするのを忘れない！
const firebaseConfig = {
    apiKey: "xxx",
    authDomain: "xxx",
    databaseURL: "xxx",
    projectId: "xxx",
    storageBucket: "xxx",
    messagingSenderId: "xxx",
    appId: "xxx",
};

// Firebaseでチャットのデータを保存・取得する
let dbRef;

// Firebaseを使える状態にする
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// メッセージを保存する場所
dbRef = ref(db, "chat");

// 保存済みのメッセージと、新しく追加されたメッセージを受信する
onChildAdded(dbRef, function (data) {
    const msg = data.val();
    showMessage(msg);
});

// 送信ボタンをクリックしたとき
$("#send").on("click", function () {
    sendMessage();
});

// メッセージ欄でEnterキーを押したとき
$("#text").on("keydown", function (event) {
    // 日本語の変換を確定するEnterでは送信しない
    if (event.originalEvent.isComposing || event.keyCode === 229) {
        return;
    }

    // Shift+Enterは改行、Enterだけなら送信
    if (event.key === "Enter" && event.shiftKey === false) {
        event.preventDefault();
        sendMessage();
    }
});

// Firebaseにメッセージを保存する
function sendMessage() {


    // 名前、本文、選択された役職を取得する
    const uname = $("#uname").val();
    const text = $("#text").val();
    const role = $("input[name='role']:checked").val();

    // 名前・役職・本文のどれかが未入力なら送信しない
    if (uname === "" || text === "" || !role) {
        $("#status").text("名前・役職・メッセージを入力してください。");
        return;
    }

    // 3つの情報を1つのオブジェクトにまとめる
    const msg = {
        uname: uname,
        text: text,
        role: role
    };

    // pushで新しい保存場所を作る
    const newPostRef = push(dbRef);

    // Firebaseにメッセージを保存する
    set(newPostRef, msg);

    // 送信後に本文だけを消す
    $("#text").val("");
}

// Firebaseから受信したメッセージを画面に表示する
function showMessage(msg) {
    // データがない場合は何も表示しない
    if (!msg) {
        return;
    }

    // 役職に合わせて名前、画像、CSSクラスを決める
    let roleName;
    let icon;
    let roleClass;

    if (msg.role === "1") {
        roleName = "社長";
        icon = "img/icon-1.png";
        roleClass = "role-1";
    } else if (msg.role === "2") {
        roleName = "部長";
        icon = "img/icon-2.png";
        roleClass = "role-2";
    } else if (msg.role === "3") {
        roleName = "課長";
        icon = "img/icon-3.png";
        roleClass = "role-3";
    } else if (msg.role === "5") {
        roleName = "バイト";
        icon = "img/icon-5.png";
        roleClass = "role-5";
    } else {
        roleName = "平社員";
        icon = "img/icon-4.png";
        roleClass = "role-4";
    }

    // チャット1件分を画面に表示するための枠
    const message = $("<div>");
    message.addClass("message");

    // 役職アイコン
    const image = $("<img>");
    image.addClass("message-icon");
    image.attr("src", icon);
    image.attr("alt", roleName);

    // 名前と吹き出しをまとめる箱
    const content = $("<div>");
    content.addClass("message-content");

    // 名前と役職を表示
    const name = $("<div>");
    name.addClass("message-name");
    name.text(msg.uname + "（" + roleName + "）");

    // 白い吹き出し
    const bubble = $("<div>");
    bubble.addClass("bubble");

    // 本文を作り、役職ごとの文字サイズと色を適用
    const body = $("<p>");
    body.addClass("message-text");
    body.addClass(roleClass);

    // text()を使い、入力された文章は文章として表示させる
    body.text(msg.text);

    // アイコン・名前・役職・本文を１件のチャットとして表示する
    bubble.append(body);
    content.append(name);
    content.append(bubble);
    message.append(image);
    message.append(content);

    // 新しいメッセージは一番下に表示する
    $("#output").append(message);

    // 最新メッセージが見えるように最下部へ移動する
    $("#output").scrollTop($("#output")[0].scrollHeight);
}
