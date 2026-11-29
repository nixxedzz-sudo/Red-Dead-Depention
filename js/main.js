// ==========================================
// main.js - Coração do jogo e loop principal (v0.3)
// ==========================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Elementos do HUD
const staminaFill = document.getElementById('stamina-fill');
const wetFill = document.getElementById('wet-fill');
const wetRow = document.getElementById('wet-row');

// Configuração da Câmera
const camera = { x: 0, y: 0 };

// Estado Global do Jogo
const state = {
    keys: {},
    mounted: false,
    stamina: 100,
    maxStamina: 100,
    running: false,
    time: 0
};

// Instancia o Jogador e o Cavalo
const player = new Player(550, 900);
const horse = new Horse(650, 900);

// Função para redimensionar o Canvas quando a janela muda de tamanho
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize(); // Chama uma vez no início para ajustar o tamanho

// ==========================================
// Controles de Teclado
// ==========================================
window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    state.keys[key] = true;

    // Montar / Desmontar Cavalo
    if (key === 'e') {
        const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
        if (dist < 80) {
            state.mounted = !state.mounted;
            horse.isMounted = state.mounted;
            
            // Se acabou de desmontar, reposiciona o jogador ao lado do cavalo
            if (!state.mounted) {
                player.x = horse.x + 40;
                player.y = horse.y;
            }
        }
    }

    // Previne que as setas do teclado e o espaço rolem a página
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
});

// ==========================================
// Loop Principal do Jogo (Game Loop)
// ==========================================
let lastTime = performance.now();

function gameLoop(now) {
    // Calcula o Delta Time (tempo desde o último frame) para não depender do FPS
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    state.time += dt;

    // ----------------------------------------
    // 1. Atualização da Lógica
    // ----------------------------------------
    player.update(dt, state);
    
    // Atualiza o cavalo passando a direção atual do jogador
    horse.update(dt, player.isMoving, state.mounted, player.direction);

    // ----------------------------------------
    // 2. Atualização da Câmera
    // ----------------------------------------
    // A câmera centraliza no jogador
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    
    // Interpolação suave da câmera
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;
    
    // Limita a câmera para não mostrar o "vazio" fora do mapa
    camera.x = Math.max(0, Math.min(WORLD.width - canvas.width, camera.x));
    camera.y = Math.max(0, Math.min(WORLD.height - canvas.height, camera.y));

    // ----------------------------------------
    // 3. Renderização do Mundo
    // ----------------------------------------
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Chão e Grama
    drawGround(ctx, camera.x, camera.y);
    drawGrassTufts(ctx, camera.x, camera.y);

    // Água (desenhada primeiro para ficar no fundo)
    for (const w of waterAreas) {
        drawWater(ctx, w, camera.x, camera.y, state.time);
    }

    // Estruturas e Natureza
    for (const h of houses) {
        drawHouse(ctx, h, camera.x, camera.y);
    }
    for (const r of rocks) {
        drawRock(ctx, r, camera.x, camera.y);
    }
    for (const t of trees) {
        drawTree(ctx, t, camera.x, camera.y);
    }

    // ----------------------------------------
    // 4. Renderização das Entidades (Personagens)
    // ----------------------------------------
    // O cavalo é desenhado primeiro, depois o jogador (para o jogador ficar na frente)
    horse.draw(ctx, camera.x, camera.y);
    player.draw(ctx, camera.x, camera.y, state.mounted);

    // ----------------------------------------
    // 5. Atualização do HUD (Interface)
    // ----------------------------------------
    // Barra de Stamina
    staminaFill.style.width = (state.stamina / state.maxStamina * 100) + '%';
    
    // Barra de Molhado
    if (player.isWet) {
        wetRow.style.display = 'flex';
        wetFill.style.width = player.wetness + '%';
    } else {
        wetRow.style.display = 'none';
    }

    // Chama o próximo frame
    requestAnimationFrame(gameLoop);
}

// ==========================================
// Inicialização do Jogo
// ==========================================
generateScenery();
document.getElementById('loading').style.display = 'none';
requestAnimationFrame(gameLoop);
