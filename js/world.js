// ==========================================
// world.js - Cenário e Mundo (v0.4)
// ==========================================

const WORLD = {
    width: 4000,
    height: 4000,
    tileSize: 64
};

const waterAreas = [
    { x: 1500, y: 1200, w: 600, h: 400 },
    { x: 2800, y: 2500, w: 350, h: 350 }
];

const houses = [];
const trees = [];
const rocks = [];
const grassTufts = [];
const flowers = [];

// Gera o cenário com base em regras para não sobrepor
function generateScenery() {
    // Paleta de cores para casas (tons de madeira e telhado)
    const houseTypes = [
        { w: 140, h: 110, wallColor: '#a87b4f', wallShadow: '#8a5e36', roofColor: '#8b3a2b', roofHighlight: '#b04a38' },
        { w: 120, h: 100, wallColor: '#c49a6c', wallShadow: '#9e7648', roofColor: '#5a3a1e', roofHighlight: '#7a502a' },
        { w: 150, h: 120, wallColor: '#8b6b3d', wallShadow: '#6b4e28', roofColor: '#4a2e15', roofHighlight: '#6b4423' }
    ];

    let housesPlaced = 0;
    while (housesPlaced < 12) {
        const type = houseTypes[Math.floor(Math.random() * houseTypes.length)];
        const hx = 400 + Math.random() * 1800;
        const hy = 400 + Math.random() * 1800;

        // Verifica colisão com água
        const inWater = waterAreas.some(w => 
            hx - 50 < w.x + w.w && hx + type.w + 50 > w.x && 
            hy - 50 < w.y + w.h && hy + type.h + 50 > w.y
        );
        
        // Verifica colisão com outras casas
        const overlapsHouse = houses.some(h => 
            hx < h.x + h.w + 40 && hx + type.w + 40 > h.x &&
            hy < h.y + h.h + 40 && hy + type.h + 40 > h.y
        );

        if (!inWater && !overlapsHouse) {
            houses.push({
                x: hx, y: hy, w: type.w, h: type.h,
                wall: type.wallColor, wallShadow: type.wallShadow,
                roof: type.roofColor, roofHighlight: type.roofHighlight
            });
            housesPlaced++;
        }
    }

    // Árvores com variação de tamanho e cor
    for (let i = 0; i < 300; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const nearHouse = houses.some(h => x > h.x - 80 && x < h.x + h.w + 80 && y > h.y - 80 && y < h.y + h.h + 80);
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        
        if (!nearHouse && !inWater) {
            trees.push({
                x, y,
                size: 30 + Math.random() * 40,
                // Cores de árvore com mais variação (verde escuro, médio, claro)
                leafDark: Math.random() > 0.5 ? '#1e3a0f' : '#2d5016',
                leafMid: Math.random() > 0.5 ? '#2d6a1e' : '#3a7a28',
                leafLight: '#4a9a3a'
            });
        }
    }

    // Pedras com sombreamento
    for (let i = 0; i < 80; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        const nearHouse = houses.some(h => x > h.x - 20 && x < h.x + h.w + 20 && y > h.y - 20 && y < h.y + h.h + 20);
        if (!inWater && !nearHouse) {
            rocks.push({ 
                x, y, 
                size: 8 + Math.random() * 16,
                baseColor: '#6b6b6b',
                highlightColor: '#9e9e9e',
                shadowColor: '#3a3a3a'
            });
        }
    }

    // MUITA grama (tufos) para dar textura
    for (let i = 0; i < 4000; i++) {
        grassTufts.push({ 
            x: Math.random() * WORLD.width, 
            y: Math.random() * WORLD.height,
            // Variação de cor na grama
            shade: Math.random() > 0.7 ? '#3d6b1e' : (Math.random() > 0.5 ? '#4a7a2e' : '#5a8a3e')
        });
    }
    
    // Flores para colorir o campo
    for (let i = 0; i < 250; i++) {
        flowers.push({ 
            x: Math.random() * WORLD.width, 
            y: Math.random() * WORLD.height,
            color: Math.random() > 0.5 ? '#ff6b6b' : (Math.random() > 0.5 ? '#ffd93d' : '#ffffff')
        });
    }
}

// Chão com textura de grama (tufos desenhados)
function drawGround(ctx, camX, camY) {
    // Cor base do chão (verde mais vivo e "sujo")
    ctx.fillStyle = '#4a6b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Desenha a textura de grama em um grid (para não sobrecarregar)
    const spacing = 20;
    const startX = Math.floor(camX / spacing) * spacing;
    const startY = Math.floor(camY / spacing) * spacing;
    
    for (let x = startX; x < camX + canvas.width + spacing; x += spacing) {
        for (let y = startY; y < camY + canvas.height + spacing; y += spacing) {
            // Gera um "seed" para variação determinística
            const seed = (x * 13 + y * 7) % 100;
            // Desenha pequenos tufos de grama
            if (seed < 60) {
                const offsetX = (seed % 10);
                const offsetY = (seed % 15);
                const grassColor = seed < 30 ? '#3d5a20' : '#557535';
                
                ctx.fillStyle = grassColor;
                // Desenha 2-3 fios de grama
                ctx.fillRect(x - camX + offsetX, y - camY + offsetY, 2, 5);
                ctx.fillRect(x - camX + offsetX + 3, y - camY + offsetY + 1, 2, 4);
                if (seed < 15) {
                    ctx.fillRect(x - camX + offsetX + 6, y - camY + offsetY + 2, 2, 3);
                }
            }
        }
    }
}

// Água com gradiente e reflexos animados
function drawWater(ctx, water, camX, camY, time) {
    const sx = water.x - camX;
    const sy = water.y - camY;

    // Gradiente de profundidade (mais escuro no fundo)
    const grad = ctx.createLinearGradient(sx, sy, sx, sy + water.h);
    grad.addColorStop(0, '#3a7ca5'); // Água rasa (mais clara)
    grad.addColorStop(1, '#1e4d6b'); // Água funda (mais escura)
    ctx.fillStyle = grad;
    ctx.fillRect(sx, sy, water.w, water.h);

    // Linhas de onda (ondas senoidais)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 20; i++) {
        const wy = sy + 10 + i * 20;
        ctx.beginPath();
        for (let wx = sx; wx < sx + water.w; wx += 10) {
            // Movimento das ondas baseado no tempo
            const offset = Math.sin((wx * 0.02) + (time * 2.0) + i) * 4;
            ctx.lineTo(wx, wy + offset);
        }
        ctx.stroke();
    }

    // Brilho na superfície (reflexo do sol)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(sx, sy, water.w, 40);
    
    // Pequenos "brilhos" (sparkles) animados
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 15; i++) {
        // Posições pseudo-aleatórias baseadas no tempo
        const bx = sx + (Math.sin(time + i) * 0.5 + 0.5) * water.w;
        const by = sy + (Math.cos(time * 0.8 + i) * 0.5 + 0.5) * water.h;
        ctx.fillRect(bx, by, 2, 2);
    }

    // Borda da água (efeito de terra)
    ctx.strokeStyle = '#6b8a5a';
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy, water.w, water.h);
}

// Casa com telhado detalhado e paredes com tábuas
function drawHouse(ctx, house, camX, camY) {
    const sx = house.x - camX;
    const sy = house.y - camY;

    // Culling (não desenha se estiver fora da tela)
    if (sx + house.w < -100 || sx > canvas.width + 100 || sy + house.h < -100 || sy > canvas.height + 100) return;

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx + 8, sy + 8, house.w, house.h);

    // Parede (com textura de tábuas horizontais)
    ctx.fillStyle = house.wall;
    ctx.fillRect(sx, sy, house.w, house.h);

    // Linhas das tábuas (sombra e luz)
    ctx.strokeStyle = house.wallShadow;
    ctx.lineWidth = 1;
    for (let i = 0; i < house.h; i += 12) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + i);
        ctx.lineTo(sx + house.w, sy + i);
        ctx.stroke();
    }

    // Telhado (com inclinação e telhas)
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(sx - 15, sy);
    ctx.lineTo(sx + house.w / 2, sy - 60); // Pico do telhado
    ctx.lineTo(sx + house.w + 15, sy);
    ctx.closePath();
    ctx.fill();

    // Detalhes do telhado (telhas)
    ctx.strokeStyle = house.roofHighlight;
    ctx.lineWidth = 2;
    for (let i = -50; i < 0; i += 8) {
        // Linhas diagonais no telhado
        ctx.beginPath();
        ctx.moveTo(sx + (house.w / 2) + i, sy + i + 10);
        ctx.lineTo(sx + (house.w / 2) + i + 30, sy + i - 20);
        ctx.stroke();
    }

    // Porta (com maçaneta)
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(sx + house.w / 2 - 15, sy + house.h - 45, 30, 45);
    ctx.fillStyle = '#d4a017'; // Maçaneta dourada
    ctx.fillRect(sx + house.w / 2 + 8, sy + house.h - 25, 4, 4);

    // Janelas (com brilho e moldura)
    ctx.fillStyle = '#87CEEB'; // Azul céu
    ctx.fillRect(sx + 15, sy + 25, 22, 22);
    ctx.fillRect(sx + house.w - 37, sy + 25, 22, 22);
    
    // Moldura escura
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 15, sy + 25, 22, 22);
    ctx.strokeRect(sx + house.w - 37, sy + 25, 22, 22);
    
    // Brilho no vidro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(sx + 18, sy + 28, 8, 8);
    ctx.fillRect(sx + house.w - 34, sy + 28, 8, 8);
}

// Árvore com copa em camadas (volume)
function drawTree(ctx, tree, camX, camY) {
    const sx = tree.x - camX;
    const sy = tree.y - camY;

    if (sx < -100 || sx > canvas.width + 100 || sy < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(sx + 15, sy + 15, tree.size * 0.7, tree.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(sx - 6, sy - 10, 12, 35);

    // Copa da árvore (3 círculos com cores diferentes para dar volume)
    // Camada escura (fundo)
    ctx.fillStyle = tree.leafDark;
    ctx.beginPath();
    ctx.arc(sx, sy - tree.size * 0.9, tree.size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    
    // Camada média
    ctx.fillStyle = tree.leafMid;
    ctx.beginPath();
    ctx.arc(sx - tree.size * 0.2, sy - tree.size * 0.9, tree.size * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // Camada clara (luz do sol)
    ctx.fillStyle = tree.leafLight;
    ctx.beginPath();
    ctx.arc(sx - tree.size * 0.3, sy - tree.size * 1.0, tree.size * 0.35, 0, Math.PI * 2);
    ctx.fill();
}

// Pedra com volume (base, sombra e brilho)
function drawRock(ctx, rock, camX, camY) {
    const sx = rock.x - camX;
    const sy = rock.y - camY;
    if (sx < -50 || sx > canvas.width + 50 || sy < -50 || sy > canvas.height + 50) return;

    // Sombra no chão
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 4, sy + rock.size * 0.6, rock.size, rock.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo da pedra (escuro)
    ctx.fillStyle = rock.shadowColor;
    ctx.beginPath();
    ctx.arc(sx + 2, sy + 2, rock.size, 0, Math.PI * 2);
    ctx.fill();

    // Base da pedra (cor média)
    ctx.fillStyle = rock.baseColor;
    ctx.beginPath();
    ctx.arc(sx, sy, rock.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Brilho (luz do sol)
    ctx.fillStyle = rock.highlightColor;
    ctx.beginPath();
    ctx.arc(sx - rock.size * 0.3, sy - rock.size * 0.3, rock.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

// Tufos de grama e flores
function drawGrassTufts(ctx, camX, camY) {
    // Desenha os tufos de grama
    for (const g of grassTufts) {
        const sx = g.x - camX;
        const sy = g.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        ctx.fillStyle = g.shade;
        // Desenha um "tufo" (3 fios de grama)
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 3, sy + 8);
        ctx.lineTo(sx + 3, sy + 8);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(sx + 5, sy + 2);
        ctx.lineTo(sx + 2, sy + 10);
        ctx.lineTo(sx + 8, sy + 10);
        ctx.fill();
    }

    // Desenha as flores
    for (const f of flowers) {
        const sx = f.x - camX;
        const sy = f.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        // Pétalas
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Miolo branco
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx - 1, sy - 1, 1, 0, Math.PI * 2);
        ctx.fill();
    }
}
