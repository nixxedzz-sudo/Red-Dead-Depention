// ==========================================
// FAROESTE 0.1 - Jogo simples estilo Red Dead
// ==========================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const staminaFill = document.getElementById('stamina-fill');

// Configuração do mundo
const WORLD = {
    width: 3000,
    height: 3000,
    tileSize: 64
};

// Câmera
const camera = { x: 0, y: 0 };

// Estado do jogo
const state = {
    keys: {},
    mounted: false,
    stamina: 100,
    maxStamina: 100,
    running: false,
    time: 0
};

// ==========================================
// CLASSE JOGADOR
// ==========================================
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 28;
        this.height = 40;
        this.speed = 180;
        this.runSpeed = 320;
        this.facing = 1; // 1 = direita, -1 = esquerda
        this.animTimer = 0;
        this.animFrame = 0;
    }

    update(dt) {
        let dx = 0, dy = 0;
        if (state.keys['w'] || state.keys['arrowup']) dy -= 1;
        if (state.keys['s'] || state.keys['arrowdown']) dy += 1;
        if (state.keys['a'] || state.keys['arrowleft']) { dx -= 1; this.facing = -1; }
        if (state.keys['d'] || state.keys['arrowright']) { dx += 1; this.facing = 1; }

        const moving = dx !== 0 || dy !== 0;
        const wantRun = (state.keys['shift']) && moving && state.stamina > 0 && !state.mounted;
        state.running = wantRun;

        let speed = this.speed;
        if (state.mounted) speed = horse.speed;
        if (wantRun) speed = this.runSpeed;

        // Consumo/regeneração de stamina
        if (wantRun) {
            state.stamina = Math.max(0, state.stamina - 30 * dt);
        } else {
            state.stamina = Math.min(state.maxStamina, state.stamina + 20 * dt);
        }

        if (moving) {
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len;
            dy /= len;
            this.x += dx * speed * dt;
            this.y += dy * speed * dt;

            // Limites do mundo
            this.x = Math.max(20, Math.min(WORLD.width - 20, this.x));
            this.y = Math.max(20, Math.min(WORLD.height - 20, this.y));

            this.animTimer += dt;
            if (this.animTimer > 0.15) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 4;
            }
        } else {
            this.animFrame = 0;
        }

        // Se montado, cavalo segue o jogador
        if (state.mounted) {
            horse.x = this.x;
            horse.y = this.y + 10;
        }
    }

    draw(ctx, camX, camY) {
        const sx = this.x - camX;
        const sy = this.y - camY;

        ctx.save();
        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pernas (animação simples)
        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? 3 : 0;

        // Corpo (casaco marrom)
        ctx.fillStyle = '#5c3a1e';
        ctx.fillRect(sx - 12, sy - 8, 24, 26);

        // Cinto
        ctx.fillStyle = '#3a2410';
        ctx.fillRect(sx - 12, sy + 10, 24, 4);

        // Cabeça
        ctx.fillStyle = '#e8b88a';
        ctx.beginPath();
        ctx.arc(sx, sy - 16, 10, 0, Math.PI * 2);
        ctx.fill();

        // Chapéu de cowboy
        ctx.fillStyle = '#4a2a10';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 22, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx - 8, sy - 30, 16, 9);

        // Pernas
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(sx - 8, sy + 18 - legOffset, 6, 8);
        ctx.fillRect(sx + 2, sy + 18 + legOffset, 6, 8);

        ctx.restore();
    }
}

// ==========================================
// CLASSE CAVALO
// ==========================================
class Horse {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 45;
        this.speed = 280;
    }

    draw(ctx, camX, camY) {
        const sx = this.x - camX;
        const sy = this.y - camY;

        ctx.save();

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 22, 28, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Corpo
        ctx.fillStyle = '#6b3f1e';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 24, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pescoço
        ctx.fillStyle = '#6b3f1e';
        ctx.beginPath();
        ctx.moveTo(sx + 14, sy - 8);
        ctx.lineTo(sx + 26, sy - 22);
        ctx.lineTo(sx + 32, sy - 14);
        ctx.lineTo(sx + 18, sy + 6);
        ctx.closePath();
        ctx.fill();

        // Cabeça
        ctx.fillStyle = '#5a3418';
        ctx.beginPath();
        ctx.ellipse(sx + 28, sy - 20, 8, 6, -0.3, 0, Math.PI * 2);
        ctx.fill();

        // Crina
        ctx.fillStyle = '#2a1a0a';
        ctx.beginPath();
        ctx.moveTo(sx + 14, sy - 10);
        ctx.lineTo(sx + 22, sy - 22);
        ctx.lineTo(sx + 26, sy - 20);
        ctx.lineTo(sx + 18, sy - 8);
        ctx.closePath();
        ctx.fill();

        // Pernas
        ctx.fillStyle = '#4a2a10';
        ctx.fillRect(sx - 18, sy + 10, 5, 16);
        ctx.fillRect(sx - 6, sy + 10, 5, 16);
        ctx.fillRect(sx + 8, sy + 10, 5, 16);
        ctx.fillRect(sx + 18, sy + 10, 5, 16);

        // Cauda
        ctx.strokeStyle = '#2a1a0a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx - 24, sy - 6);
        ctx.quadraticCurveTo(sx - 34, sy - 2, sx - 32, sy + 10);
        ctx.stroke();

        ctx.restore();
    }
}

// ==========================================
// CENÁRIO (casas, árvores, água)
// ==========================================
const houses = [
    { x: 400, y: 500, w: 120, h: 100, color: '#8b6b3d', roof: '#5a3a1e' },
    { x: 650, y: 480, w: 100, h: 90, color: '#a67c52', roof: '#6b4320' },
    { x: 550, y: 700, w: 140, h: 110, color: '#7a5c3a', roof: '#4a2e15' },
    { x: 900, y: 650, w: 110, h: 100, color: '#94714a', roof: '#5a3a1e' },
    { x: 320, y: 780, w: 90, h: 85, color: '#8b6b3d', roof: '#5a3a1e' }
];

const trees = [];
const rocks = [];
const grassTufts = [];
const waterAreas = [
    { x: 1500, y: 1200, w: 400, h: 300 }
];

// Gerar árvores, pedras e tufos de grama
function generateScenery() {
    // Árvores ao redor da cidade
    for (let i = 0; i < 120; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        // Evitar dentro de casas e perto da spawn
        const nearHouse = houses.some(h =>
            x > h.x - 60 && x < h.x + h.w + 60 &&
            y > h.y - 60 && y < h.y + h.h + 60
        );
        const nearSpawn = Math.hypot(x - 550, y - 900) < 250;
        const inWater = waterAreas.some(w =>
            x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h
        );
        if (!nearHouse && !nearSpawn && !inWater) {
            trees.push({
                x, y,
                size: 30 + Math.random() * 30,
                shade: Math.random() > 0.5 ? '#2d5016' : '#1e3a0f'
            });
        }
    }

    for (let i = 0; i < 40; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const inWater = waterAreas.some(w =>
            x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h
        );
        if (!inWater) {
            rocks.push({ x, y, size: 8 + Math.random() * 10 });
        }
    }

    for (let i = 0; i < 300; i++) {
        grassTufts.push({
            x: Math.random() * WORLD.width,
            y: Math.random() * WORLD.height,
            size: 3 + Math.random() * 3
        });
    }
}

function drawHouse(ctx, house, camX, camY) {
    const sx = house.x - camX;
    const sy = house.y - camY;

    if (sx + house.w < -100 || sx > canvas.width + 100) return;
    if (sy + house.h < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx + 8, sy + 8, house.w, house.h);

    // Parede
    ctx.fillStyle = house.color;
    ctx.fillRect(sx, sy, house.w, house.h);

    // Tábuas
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < house.w; i += 15) {
        ctx.beginPath();
        ctx.moveTo(sx + i, sy);
        ctx.lineTo(sx + i, sy + house.h);
        ctx.stroke();
    }

    // Telhado
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy);
    ctx.lineTo(sx + house.w / 2, sy - 40);
    ctx.lineTo(sx + house.w + 10, sy);
    ctx.closePath();
    ctx.fill();

    // Porta
    ctx.fillStyle = '#2a1a0a';
    ctx.fillRect(sx + house.w / 2 - 12, sy + house.h - 35, 24, 35);

    // Janelas
    ctx.fillStyle = '#4a6b7a';
    ctx.fillRect(sx + 12, sy + 20, 18, 18);
    ctx.fillRect(sx + house.w - 30, sy + 20, 18, 18);

    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 12, sy + 20, 18, 18);
    ctx.strokeRect(sx + house.w - 30, sy + 20, 18, 18);
}

function drawTree(ctx, tree, camX, camY) {
    const sx = tree.x - camX;
    const sy = tree.y - camY;

    if (sx < -100 || sx > canvas.width + 100 || sy < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(sx + 5, sy + 5, tree.size * 0.6, tree.size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(sx - 4, sy - 10, 8, 25);

    // Copa
    ctx.fillStyle = tree.shade;
    ctx.beginPath();
    ctx.arc(sx, sy - tree.size * 0.6, tree.size * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx - tree.size * 0.4, sy - tree.size * 0.3, tree.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + tree.size * 0.4, sy - tree.size * 0.3, tree.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawRock(ctx, rock, camX, camY) {
    const sx = rock.x - camX;
    const sy = rock.y - camY;
    if (sx < -50 || sx > canvas.width + 50 || sy < -50 || sy > canvas.height + 50) return;

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(sx + 2, sy + rock.size * 0.4, rock.size, rock.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6b6b6b';
    ctx.beginPath();
    ctx.arc(sx, sy, rock.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.arc(sx - rock.size * 0.3, sy - rock.size * 0.3, rock.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawWater(ctx, water, camX, camY, time) {
    const sx = water.x - camX;
    const sy = water.y - camY;

    ctx.fillStyle = '#2a5a8a';
    ctx.fillRect(sx, sy, water.w, water.h);

    // Ondas
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
        const wy = sy + 20 + i * 35;
        ctx.beginPath();
        for (let wx = sx; wx < sx + water.w; wx += 20) {
            const offset = Math.sin((wx + time * 0.05) * 0.05) * 3;
            ctx.lineTo(wx, wy + offset);
        }
        ctx.stroke();
    }

    // Borda
    ctx.strokeStyle = '#1a3a5a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx, sy, water.w, water.h);
}

function drawGround(ctx, camX, camY) {
    // Base verde do campo
    ctx.fillStyle = '#5a7a3a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Padrão sutil de grama
    const gridSize = 64;
    const startX = Math.floor(camX / gridSize) * gridSize;
    const startY = Math.floor(camY / gridSize) * gridSize;

    for (let x = startX; x < camX + canvas.width + gridSize; x += gridSize) {
        for (let y = startY; y < camY + canvas.height + gridSize; y += gridSize) {
            const shade = ((x / gridSize + y / gridSize) % 2 === 0) ? '#5a7a3a' : '#557535';
            ctx.fillStyle = shade;
            ctx.fillRect(x - camX, y - camY, gridSize, gridSize);
        }
    }
}

function drawGrassTufts(ctx, camX, camY) {
    ctx.fillStyle = '#3a5a20';
    for (const g of grassTufts) {
        const sx = g.x - camX;
        const sy = g.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        ctx.fillRect(sx, sy, g.size, g.size * 2);
        ctx.fillRect(sx - g.size, sy + g.size, g.size, g.size);
        ctx.fillRect(sx + g.size, sy + g.size, g.size, g.size);
    }
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================
const player = new Player(550, 900);
const horse = new Horse(650, 900);

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Input
window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    state.keys[key] = true;

    if (key === 'e') {
        const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
        if (dist < 80) {
            state.mounted = !state.mounted;
            if (!state.mounted) {
                // Desmonta ao lado do cavalo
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

// Loop do jogo
let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    state.time += dt;

    // Update
    player.update(dt);

    // Câmera segue jogador
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    camera.x += (targetCamX - camera.x) * 0.1;
    camera.y += (targetCamY - camera.y) * 0.1;

    // Limitar câmera ao mundo
    camera.x = Math.max(0, Math.min(WORLD.width - canvas.width, camera.x));
    camera.y = Math.max(0, Math.min(WORLD.height - canvas.height, camera.y));

    // Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGround(ctx, camera.x, camera.y);
    drawGrassTufts(ctx, camera.x, camera.y);

    // Água
    for (const w of waterAreas) drawWater(ctx, w, camera.x, camera.y, state.time);

    // Casas
    for (const h of houses) drawHouse(ctx, h, camera.x, camera.y);

    // Pedras
    for (const r of rocks) drawRock(ctx, r, camera.x, camera.y);

    // Árvores
    for (const t of trees) drawTree(ctx, t, camera.x, camera.y);

    // Cavalo (se não montado, desenha; se montado, desenha antes do player)
    if (!state.mounted) {
        horse.draw(ctx, camera.x, camera.y);
    }

    // Player
    player.draw(ctx, camera.x, camera.y);

    // Stamina UI
    staminaFill.style.width = (state.stamina / state.maxStamina * 100) + '%';

    requestAnimationFrame(gameLoop);
}

// Iniciar
generateScenery();
document.getElementById('loading').style.display = 'none';
requestAnimationFrame(gameLoop);
