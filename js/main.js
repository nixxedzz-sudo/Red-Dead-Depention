// ==========================================
// main.js - Loop Principal (v0.4)
// ==========================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Elementos do HUD
const staminaFill = document.getElementById('stamina-fill');
const wetFill = document.getElementById('wet-fill');
const wetRow = document.getElementById('wet-row');

// Câmera
const camera = { x: 0, y: 0 };

// Estado Global
const state = {
    keys: {},
    mounted: false,
    stamina: 100,
    maxStamina: 100,
    running: false,
    time: 0
};

// Instâncias
const player = new Player(550, 900);
const horse = new Horse(650, 900);

// Redimensionamento
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Controles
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

// Loop
let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    state.time += dt;

    // Lógica
    player.update(dt, state);
    horse.update(dt, player.isMoving, state.mounted, player.direction);

    // Câmera
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;
    camera.x = Math.max(0, Math.min(WORLD.width - canvas.width, camera.x));
    camera.y = Math.max(0, Math.min(WORLD.height - canvas.height, camera.y));

    // Renderização
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawGround(ctx, camera.x, camera.y);
    drawGrassTufts(ctx, camera.x, camera.y);

    for (const w of waterAreas) {
        drawWater(ctx, w, camera.x, camera.y, state.time);
    }

    for (const h of houses) {
        drawHouse(ctx, h, camera.x, camera.y);
    }
    for (const r of rocks) {
        drawRock(ctx, r, camera.x, camera.y);
    }
    for (const t of trees) {
        drawTree(ctx, t, camera.x, camera.y);
    }

    // Entidades (Cavalo desenhado antes do player para ficar atrás)
    horse.draw(ctx, camera.x, camera.y);
    player.draw(ctx, camera.x, camera.y, state.mounted);

    // HUD
    staminaFill.style.width = (state.stamina / state.maxStamina * 100) + '%';
    
    if (player.isWet) {
        wetRow.style.display = 'flex';
        wetFill.style.width = player.wetness + '%';
    } else {
        wetRow.style.display = 'none';
    }

    requestAnimationFrame(gameLoop);
}

// Início
generateScenery();
document.getElementById('loading').style.display = 'none';
requestAnimationFrame(gameLoop);
