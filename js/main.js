// ==========================================
// main.js - Coração do jogo e loop principal
// ==========================================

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

// Instancia o jogador e o cavalo (usando as classes dos outros arquivos)
const player = new Player(550, 900);
const horse = new Horse(650, 900);

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Configuração dos controles
window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    state.keys[key] = true;

    if (key === 'e') {
        const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
        if (dist < 80) {
            state.mounted = !state.mounted;
            horse.isMounted = state.mounted;
            if (!state.mounted) {
                // Ao desmontar, o jogador é reposicionado ao lado do cavalo
                player.x = horse.x + 40;
                player.y = horse.y;
            }
        }
    }

    // Previne que as setas e o espaço rolem a página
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

    // 1. Atualiza Lógica
    // O player.update retorna o nível de umidade atual
    player.update(dt, state);
    horse.update(dt, player.isMoving, state.mounted, player.direction);

    // 2. Atualiza Câmera (Segue o jogador)
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;
    
    // Limita a câmera às bordas do mundo
    camera.x = Math.max(0, Math.min(WORLD.width - canvas.width, camera.x));
    camera.y = Math.max(0, Math.min(WORLD.height - canvas.height, camera.y));

    // 3. Renderiza o Mundo
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawGround(ctx, camera.x, camera.y);
    drawGrassTufts(ctx, camera.x, camera.y);

    // Desenha a água primeiro (fica por baixo de tudo)
    for (const w of waterAreas) drawWater(ctx, w, camera.x, camera.y, state.time);

    // Desenha o cenário
    for (const h of houses) drawHouse(ctx, h, camera.x, camera.y);
    for (const r of rocks) drawRock(ctx, r, camera.x, camera.y);
    for (const t of trees) drawTree(ctx, t, camera.x, camera.y);

    // 4. Renderiza Entidades
    // O cavalo é desenhado primeiro para ficar na camada de trás
    horse.draw(ctx, camera.x, camera.y, player.direction);
    
    // O jogador é desenhado por cima
    player.draw(ctx, camera.x, camera.y, state.mounted);

    // 5. Atualiza HUD
    staminaFill.style.width = (state.stamina / state.maxStamina * 100) + '%';
    
    // HUD da água (só aparece se estiver molhado)
    if (player.isWet) {
        wetRow.style.display = 'flex';
        wetFill.style.width = player.wetness + '%';
    } else {
        wetRow.style.display = 'none';
    }

    requestAnimationFrame(gameLoop);
}

// Inicialização do Jogo
generateScenery();
document.getElementById('loading').style.display = 'none';
requestAnimationFrame(gameLoop);
