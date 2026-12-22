
import {
    CountdownTimer,
    formatTime
} from "./timer.js";

// Получение элементов интерфейса
const display = document.querySelector("#timerDisplay");
const circle = document.querySelector("#timerCircle");

const hoursInput = document.querySelector("#hours");
const minutesInput = document.querySelector("#minutes");
const secondsInput = document.querySelector("#seconds");

const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

const message = document.querySelector("#message");
const caption = document.querySelector("#timerCaption");
const status = document.querySelector("#timerStatus");

const presetButtons = document.querySelectorAll(".preset-button");

const inputs = [
    hoursInput,
    minutesInput,
    secondsInput
];

// Звуковой сигнал при завершении таймера
function playSound() {

    const audioContext = new (
        window.AudioContext ||
        window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    gain.gain.setValueAtTime(
        0.2,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 1
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1);
}

// Обновление цифрового табло
function updateDisplay(remaining, duration) {

    display.textContent = formatTime(remaining);

    const progress = duration > 0
        ? (remaining / duration) * 100
        : 100;

    circle.style.setProperty(
        "--progress",
        `${progress}%`
    );
}

// Создание экземпляра таймера
const timer = new CountdownTimer(

    // Обновление интерфейса
    (remaining, duration) => {
        updateDisplay(remaining, duration);
    },

    // Завершение таймера
    () => {
        caption.textContent = "ВРЕМЯ ВЫШЛО";
        status.textContent = "ТАЙМЕР ЗАВЕРШЁН";

        message.textContent =
            "Время вышло! Отличная работа.";

        startButton.disabled = true;
        pauseButton.disabled = true;

        playSound();
    }
);

// Получение времени из полей ввода
function getInputTime() {

    const [hours, minutes, seconds] = inputs.map(
        input => Number(input.value)
    );

    if (
        inputs.some(input => input.value.trim() === "") ||
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        !Number.isInteger(seconds) ||
        hours < 0 ||
        hours > 99 ||
        minutes < 0 ||
        minutes > 59 ||
        seconds < 0 ||
        seconds > 59
    ) {
        throw new Error("Проверьте введённое время");
    }

    const totalSeconds =
        hours * 3600 +
        minutes * 60 +
        seconds;

    if (totalSeconds <= 0) {
        throw new Error("Установите время больше нуля");
    }

    return totalSeconds * 1000;
}

// Установка времени в поля
function setInputTime(totalMinutes) {

    hoursInput.value = Math.floor(totalMinutes / 60);
    minutesInput.value = totalMinutes % 60;
    secondsInput.value = 0;

    timer.setDuration(totalMinutes * 60 * 1000);

    resetInterface();
}

// Сброс интерфейса
function resetInterface() {

    caption.textContent = "ГОТОВ К ЗАПУСКУ";
    status.textContent = "ТАЙМЕР ОБРАТНОГО ОТСЧЁТА";

    message.textContent = "Выбери время или готовый интервал";

    startButton.disabled = false;
    pauseButton.disabled = true;

    startButton.textContent = "▶ Запустить";
}

// Запуск таймера
startButton.addEventListener("click", () => {

    if (timer.isRunning) {
        return;
    }

    // Если таймер закончился, не запускаем его повторно
    if (timer.getRemaining() <= 0) {
        try {
            timer.setDuration(getInputTime());
        } catch (error) {
            message.textContent = error.message;
            return;
        }
    }

    // Если таймер ещё не установлен
    if (timer.duration === 0) {
        try {
            timer.setDuration(getInputTime());
        } catch (error) {
            message.textContent = error.message;
            return;
        }
    }

    timer.start();

    caption.textContent = "ОТСЧЁТ ВРЕМЕНИ";
    status.textContent = "ТАЙМЕР АКТИВЕН";

    message.textContent = "Таймер запущен. Время пошло!";

    startButton.disabled = true;
    pauseButton.disabled = false;

    pauseButton.textContent = "Ⅱ Пауза";
});

// Пауза и продолжение
pauseButton.addEventListener("click", () => {

    if (timer.isRunning) {

        timer.pause();

        caption.textContent = "ТАЙМЕР НА ПАУЗЕ";
        status.textContent = "ОТСЧЁТ ПРИОСТАНОВЛЕН";

        message.textContent = "Таймер поставлен на паузу";

        pauseButton.textContent = "▶ Продолжить";
        startButton.disabled = false;

    } else {

        timer.start();

        caption.textContent = "ОТСЧЁТ ВРЕМЕНИ";
        status.textContent = "ТАЙМЕР АКТИВЕН";

        message.textContent = "Отсчёт продолжен";

        pauseButton.textContent = "Ⅱ Пауза";
        startButton.disabled = true;
    }
});

// Сброс таймера
resetButton.addEventListener("click", () => {

    timer.reset();

    resetInterface();

    message.textContent = "Таймер сброшен";
});

// Готовые интервалы
const presets = new Map([
    ["1", 1],
    ["5", 5],
    ["10", 10],
    ["15", 15],
    ["30", 30],
    ["60", 60]
]);

presetButtons.forEach(button => {

    button.addEventListener("click", () => {

        const minutes = presets.get(
            button.dataset.minutes
        );

        if (minutes === undefined) {
            return;
        }

        setInputTime(minutes);

        // Убираем активный класс у всех кнопок
        presetButtons.forEach(item => {
            item.classList.remove("active");
        });

        // Выделяем выбранный интервал
        button.classList.add("active");

        message.textContent =
            `Установлен таймер на ${minutes} мин.`;
    });

});

// Изменение времени вручную
inputs.forEach(input => {

    input.addEventListener("input", () => {

        if (timer.isRunning) {
            return;
        }

        timer.stop();

        resetInterface();

        timer.setDuration(0);

        display.textContent = "00:00:00";

        circle.style.setProperty("--progress", "100%");

        presetButtons.forEach(button => {
            button.classList.remove("active");
        });
    });

});

// Первоначальная установка времени
timer.setDuration(5 * 60 * 1000);
