
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}


let balance = 0;
let clickPower = 1;
let autoPower = 0;
let bestScore = 0;

let clickPrice = 50;
let autoPrice = 200;


const userLabel = document.getElementById("userLabel");
const balanceElement = document.getElementById("balance");
const incomeLine = document.getElementById("incomeLine");

const coinButton = document.getElementById("coinButton");

const clickPowerElement = document.getElementById("clickPower");
const autoPowerElement = document.getElementById("autoPower");
const bestScoreElement = document.getElementById("bestScore");

const buyClickButton = document.getElementById("buyClick");
const buyAutoButton = document.getElementById("buyAuto");

const resetButton = document.getElementById("resetButton");
const shareButton = document.getElementById("shareButton");

const toast = document.getElementById("toast");


if (tg && tg.initDataUnsafe?.user) {
    const user = tg.initDataUnsafe.user;

    userLabel.textContent =
        user.first_name || "Игрок";
}


function saveGame() {
    const gameData = {
        balance,
        clickPower,
        autoPower,
        bestScore,
        clickPrice,
        autoPrice
    };

    localStorage.setItem(
        "goldClickerSave",
        JSON.stringify(gameData)
    );
}


function loadGame() {
    const savedGame = localStorage.getItem("goldClickerSave");

    if (savedGame) {
        try {
            const data = JSON.parse(savedGame);

            balance = Number(data.balance) || 0;
            clickPower = Number(data.clickPower) || 1;
            autoPower = Number(data.autoPower) || 0;
            bestScore = Number(data.bestScore) || 0;

            clickPrice = Number(data.clickPrice) || 50;
            autoPrice = Number(data.autoPrice) || 200;

        } catch (error) {
            console.error("Ошибка загрузки сохранения:", error);
        }
    }

    updateDisplay();
}


function updateDisplay() {
    balanceElement.textContent =
        Math.floor(balance) + " 🪙";

    clickPowerElement.textContent = clickPower;
    autoPowerElement.textContent = autoPower;
    bestScoreElement.textContent = bestScore;

    incomeLine.textContent =
        "+" + clickPower + " монет за нажатие";

    buyClickButton.textContent =
        clickPrice + " 🪙";

    buyAutoButton.textContent =
        autoPrice + " 🪙";

    buyClickButton.disabled = balance < clickPrice;
    buyAutoButton.disabled = balance < autoPrice;

    saveGame();
}


let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}


function addCoins(amount) {
    balance += amount;

    if (balance > bestScore) {
        bestScore = Math.floor(balance);
    }

    updateDisplay();
}


coinButton.addEventListener("click", () => {
    addCoins(clickPower);

    if (tg?.HapticFeedback) {
        tg.HapticFeedback.impactOccurred("light");
    }

    coinButton.classList.remove("clicked");

    void coinButton.offsetWidth;

    coinButton.classList.add("clicked");

    showToast("+" + clickPower + " 🪙");
});


buyClickButton.addEventListener("click", () => {

    if (balance >= clickPrice) {
        balance -= clickPrice;

        clickPower += 1;

        clickPrice = Math.floor(clickPrice * 1.6);

        updateDisplay();

        showToast("Сила клика увеличена!");

        if (tg?.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred("success");
        }

    } else {
        showToast("Недостаточно монет!");
    }

});


buyAutoButton.addEventListener("click", () => {

    if (balance >= autoPrice) {
        balance -= autoPrice;

        autoPower += 1;

        autoPrice = Math.floor(autoPrice * 1.7);

        updateDisplay();

        showToast("Автокликер куплен!");

        if (tg?.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred("success");
        }

    } else {
        showToast("Недостаточно монет!");
    }

});


setInterval(() => {

    if (autoPower > 0) {
        addCoins(autoPower);
    }

}, 1000);


resetButton.addEventListener("click", () => {

    const confirmed = confirm(
        "Ты действительно хочешь сбросить весь прогресс?"
    );

    if (confirmed) {
        balance = 0;
        clickPower = 1;
        autoPower = 0;

        clickPrice = 50;
        autoPrice = 200;

        // Рекорд сохраняется даже после сброса
        localStorage.removeItem("goldClickerSave");

        updateDisplay();

        showToast("Игра сброшена!");
    }

});


shareButton.addEventListener("click", async () => {

    const message =
        "Я играю в GOLD CLICKER! 🪙\n" +
        "Мой баланс: " + Math.floor(balance) + " монет!\n" +
        "Попробуй побить мой рекорд!";

    if (tg) {
        tg.openTelegramLink(
            "https://t.me/share/url?url=" +
            encodeURIComponent("https://t.me/") +
            "&text=" +
            encodeURIComponent(message)
        );

    } else if (navigator.share) {
        try {
            await navigator.share({
                title: "Gold Clicker",
                text: message
            });
        } catch (error) {
            console.log("Отправка отменена");
        }

    } else {
        try {
            await navigator.clipboard.writeText(message);
            showToast("Результат скопирован!");

        } catch (error) {
            showToast("Не удалось скопировать результат");
        }
    }

});


loadGame();

console.log("Gold Clicker успешно запущен!");
