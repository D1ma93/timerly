
export class CountdownTimer {

    constructor(onTick, onComplete) {
        this.onTick = onTick;
        this.onComplete = onComplete;

        this.duration = 0;
        this.remaining = 0;
        this.endTime = 0;
        this.interval = null;
        this.isRunning = false;
    }

    // Установка продолжительности таймера
    setDuration(milliseconds) {
        this.stop();

        this.duration = milliseconds;
        this.remaining = milliseconds;

        this.onTick(this.remaining, this.duration);
    }

    // Запуск таймера
    start() {
        if (this.isRunning || this.remaining <= 0) {
            return;
        }

        this.isRunning = true;

        this.endTime = Date.now() + this.remaining;

        this.interval = setInterval(() => {
            this.remaining = Math.max(
                0,
                this.endTime - Date.now()
            );

            this.onTick(this.remaining, this.duration);

            if (this.remaining <= 0) {
                this.stop();
                this.onComplete();
            }

        }, 100);
    }

    // Пауза
    pause() {
        if (!this.isRunning) {
            return;
        }

        this.remaining = Math.max(
            0,
            this.endTime - Date.now()
        );

        this.stop();

        this.onTick(this.remaining, this.duration);
    }

    // Остановка интервала
    stop() {
        clearInterval(this.interval);

        this.interval = null;
        this.isRunning = false;
    }

    // Сброс таймера
    reset() {
        this.stop();

        this.remaining = this.duration;

        this.onTick(this.remaining, this.duration);
    }

    // Получение оставшегося времени
    getRemaining() {
        return this.remaining;
    }
}

// Форматирование времени в часы, минуты и секунды
export function formatTime(milliseconds) {

    const totalSeconds = Math.ceil(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
}
