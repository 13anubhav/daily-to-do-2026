
const START_TIME = "07:00";
const END_TIME = "21:30";
const STORAGE_KEY = 'daily_perfect_day_progress';

function getMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function getCurrentMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
}

function updateProgressBar() {
    const startMins = getMinutes(START_TIME);
    const endMins = getMinutes(END_TIME);
    const currentMins = getCurrentMinutes();
    const totalDuration = endMins - startMins;
    let elapsed = currentMins - startMins;
    let percentage = 0;

    if (currentMins < startMins) {
        percentage = 0;
    } else if (currentMins > endMins) {
        percentage = 100;
    } else {
        percentage = (elapsed / totalDuration) * 100;
    }

    document.getElementById('progress-bar').style.width = `${percentage}%`;
    document.getElementById('progress-text').textContent = `${Math.round(percentage)}% Completed`;
}

function updateActiveStates() {
    const items = document.querySelectorAll('.timeline-item');
    const currentMins = getCurrentMinutes();

    items.forEach(item => {
        const startStr = item.getAttribute('data-start');
        const endStr = item.getAttribute('data-end');

        if (startStr && endStr) {
            const startMins = getMinutes(startStr);
            const endMins = getMinutes(endStr);

            item.classList.remove('is-active');

            // Only update past-dim if it's not completed (handled by toggle logic)
            // But strict time-based dimming might override user choice if not careful.
            // The original logic dimmed past items unless completed.

            if (currentMins >= startMins && currentMins <= endMins) {
                item.classList.add('is-active');
                item.classList.remove('past-dim');
            } else if (currentMins > endMins) {
                if (!item.classList.contains('is-completed')) {
                    item.classList.add('past-dim');
                }
            }
        }
    });
}

function updateRemainingTime() {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const diff = endOfDay - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('time-left').textContent =
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// --- Persistence Logic ---

function getTodayStr() {
    const now = new Date();
    return now.toISOString().split('T')[0];
}

function loadProgress() {
    const dataStr = localStorage.getItem(STORAGE_KEY);
    if (!dataStr) return;

    const data = JSON.parse(dataStr);
    const today = getTodayStr();

    // Reset if it's a new day
    if (data.date !== today) {
        localStorage.removeItem(STORAGE_KEY);
        return;
    }

    // Restore Timeline Ites
    if (data.timeline) {
        const timelineItems = document.querySelectorAll('.timeline-item');
        timelineItems.forEach((item, index) => {
            if (data.timeline[index]) {
                item.classList.add('is-completed');
                item.classList.remove('past-dim');
            }
        });
    }

    // Restore Checklist Items
    if (data.checklist) {
        const checkItems = document.querySelectorAll('.check-item');
        checkItems.forEach((item, index) => {
            if (data.checklist[index]) {
                item.classList.add('completed');
            }
        });
    }
}

function saveProgress() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    const timelineState = Array.from(timelineItems).map(item => item.classList.contains('is-completed'));

    const checkItems = document.querySelectorAll('.check-item');
    const checklistState = Array.from(checkItems).map(item => item.classList.contains('completed'));

    const data = {
        date: getTodayStr(),
        timeline: timelineState,
        checklist: checklistState
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function setupInteractions() {
    // Timeline Items
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.addEventListener('click', function () {
            this.classList.toggle('is-completed');

            // Re-evaluate past-dim logic immediately
            if (this.classList.contains('is-completed')) {
                this.classList.remove('past-dim');
            } else {
                const currentMins = getCurrentMinutes();
                const endMins = getMinutes(this.getAttribute('data-end'));
                if (currentMins > endMins) {
                    this.classList.add('past-dim');
                }
            }
            saveProgress();
        });
    });

    // Check Items (Non-negotiables)
    document.querySelectorAll('.check-item').forEach(item => {
        item.addEventListener('click', function () {
            this.classList.toggle('completed');
            saveProgress();
        });
    });
}

function init() {
    loadProgress(); // Load saved state first
    setupInteractions(); // Attach listeners

    updateProgressBar();
    updateActiveStates();
    updateRemainingTime();

    setInterval(() => {
        updateProgressBar();
        updateActiveStates();
        updateRemainingTime();
    }, 1000);
}

window.addEventListener('DOMContentLoaded', init);
