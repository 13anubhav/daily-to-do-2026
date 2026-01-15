
const START_TIME = "07:00";
const END_TIME = "21:30";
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
function toggleCard(element) {
    element.classList.toggle('is-completed');
    if (element.classList.contains('is-completed')) {
        element.classList.remove('past-dim');
    } else {
        const currentMins = getCurrentMinutes();
        const endMins = getMinutes(element.getAttribute('data-end'));
        if (currentMins >= endMins) {
            element.classList.add('past-dim');
        }
    }
}
function init() {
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
