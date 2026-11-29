const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const staminaFill = document.getElementById('stamina-fill');
const wetFill = document.getElementById('wet-fill');
const wetRow = document.getElementById('wet-row');

const camera = { x: 0, y: 0 };
const state = {
    keys: {},
    mounted: false,
    stamina: 100,
    maxStamina: 100,
    running: false,
    time: 0
};

const player = new Player(550, 900);
const horse = new Horse(650, 900);
let horseMounted = false;

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    state.keys[key] = true;

    if (key === 'e') {
        const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
        if (dist < 80) {
            state.mounted = !state.mounted;
            horse.isMounted = state.mounted;
            if (!state.mounted) {
                player.x = horse.x + 40;
                player.y = horse.y;
            }
        }
    }

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
});

let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    state.time += dt;

    // Atualiza Lógica
    const wetness = player.update(dt, state);
    horse.update(dt, player.isMoving, state.mounted);

    // Câmera
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;
    camera.x = Math.max(
