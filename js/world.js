const WORLD = { width: 4000, height: 4000, tileSize: 64 };

const waterAreas = [
    { x: 1500, y: 1200, w: 600, h: 400 },
    { x: 2800, y: 2500, w: 350, h: 350 }
];

const houses = [];
const trees = [];
const rocks = [];
const grassTufts = [];
const flowers = [];

function generateScenery() {
    const houseTypes = [
        { w: 120, h: 100, color: '#c49a6c', roof: '#8b3a2b' }, // Cores mais vivas
        { w: 100, h: 90, color: '#b07d52', roof: '#6b4320' },
        { w: 140, h: 110, color: '#d4a373', roof: '#5a3a1e' },
        { w: 90, h: 85, color: '#9c6644', roof: '#4a2e15' }
    ];

    let housesPlaced = 0;
    while (housesPlaced < 15) {
        const type = houseTypes[Math.floor(Math.random() * houseTypes.length)];
        const hx = 300 + Math.random() * 1500;
        const hy = 300 + Math.random() * 1500;

        const inWater = waterAreas.some(w => 
            hx - 50 < w.x + w.w && hx + type.w + 50 > w.x && 
            hy - 50 < w.y + w.h && hy + type.h + 50 > w.y
        );
        const overlapsHouse = houses.some(h => 
            hx < h.x + h.w + 30 && hx + type.w + 30 > h.x &&
            hy < h.y + h.h + 30 && hy + type.h + 30 > h.y
        );

        if (!inWater && !overlapsHouse) {
            houses.push({ x: hx, y: hy, w: type.w, h: type.h, color: type.color, roof: type.roof });
            housesPlaced++;
        }
    }

    for (let i = 0; i < 250; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const nearHouse = houses.some(h => x > h.x - 60 && x < h.x + h.w + 60 && y > h.y - 60 && y < h.y + h.h + 60);
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        if (!nearHouse && !inWater) {
            trees.push({
                x, y, size: 25 + Math.random() * 35,
                shade: Math.random() > 0.5 ? '#2d6a1e' : '#1e4d14' // Verdes mais ricos
            });
        }
    }

    for (let i = 0; i < 60; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        const nearHouse = houses.some(h => x > h.x - 20 && x < h.x + h.w + 20 && y > h.y - 20 && y < h.y + h.h + 20);
        if (!inWater && !nearHouse) rocks.push({ x, y, size: 6 + Math.random() * 12 });
    }

    // Mais grama
    for (let i = 0; i < 2000; i++) {
        grassTufts.push({ x: Math.random() * WORLD.width, y: Math.random() * WORLD.height });
    }
    
    // Flores coloridas espalhadas
    for (let i = 0; i < 150; i++) {
        flowers.push({ 
            x: Math.random() * WORLD.width, 
            y: Math.random() * WORLD.height,
            color: Math.random() > 0.5 ? '#ff6b6b' : '#ffd93d'
        });
    }
}

function drawGround(ctx, camX, camY) {
    ctx.fillStyle = '#5c8f3e'; // Verde mais vivo estilo Stardew
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Textura de grama (pontinhos maiores e mais variados)
    const spacing = 30;
    const startX = Math.floor(camX / spacing) * spacing;
    const startY = Math.floor(camY / spacing) * spacing;
    
    for (let x = startX; x < camX + canvas.width + spacing; x += spacing) {
        for (let y = startY; y < camY + canvas.height + spacing; y += spacing) {
            const seed = (x * 13 + y * 7) % 30;
            if (seed < 15) {
                ctx.fillStyle = seed < 7 ? '#4a7a2e' : '#6da34d';
                ctx.fillRect(x - camX + (seed % 10), y - camY + (seed % 15), 3, 5);
            }
        }
    }
}

function drawWater(ctx, water, camX, camY, time) {
    const sx = water.x - camX;
    const sy = water.y - camY;

    // Gradiente na água
    const grad = ctx.createLinearGradient(sx, sy, sx, sy + water.h);
    grad.addColorStop(0, '#3a7ca5');
    grad.addColorStop(1, '#1e4d6b');
    ctx.fillStyle = grad;
    ctx.fillRect(sx, sy, water.w, water.h);

    // Ondas
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 15; i++) {
        const wy = sy + 20 + i * 25;
        ctx.beginPath();
        for (let wx = sx; wx < sx + water.w; wx += 15) {
            const offset = Math.sin((wx * 0.02) + (time * 2.5) + i) * 4;
            ctx.lineTo(wx, wy + offset);
        }
        ctx.stroke();
    }

    // Brilho na superfície
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(sx, sy, water.w, 30);

    // Borda da água
    ctx.strokeStyle = '#7a9a6a'; // Borda de terra/areia
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy, water.w, water.h);
}

function drawHouse(ctx, house, camX, camY) {
    const sx = house.x - camX;
    const sy = house.y - camY;
    if (sx + house.w < -100 || sx > canvas.width + 100 || sy + house.h < -100 || sy > canvas.height + 100) return;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx + 8, sy + 8, house.w, house.h);

    ctx.fillStyle = house.color;
    ctx.fillRect(sx, sy, house.w, house.h);

    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i < house.h; i += 15) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + i);
        ctx.lineTo(sx + house.w, sy + i);
        ctx.stroke();
    }

    // Telhado
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(sx - 15, sy);
    ctx.lineTo(sx + house.w / 2, sy - 55);
    ctx.lineTo(sx + house.w + 15, sy);
    ctx.closePath();
    ctx.fill();

    // Porta
    ctx.fillStyle = '#4a2e15';
    ctx.fillRect(sx + house.w / 2 - 15, sy + house.h - 40, 30, 40);
    
    // Janelas
    ctx.fillStyle = '#ffeeb0';
    ctx.fillRect(sx + 15, sy + 25, 20, 20);
    ctx.fillRect(sx + house.w - 35, sy + 25, 20, 20);
    
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 15, sy + 25, 20, 20);
    ctx.strokeRect(sx + house.w - 35, sy + 25, 20, 20);
}

function drawTree(ctx, tree, camX, camY) {
    const sx = tree.x - camX;
    const sy = tree.y - camY;
    if (sx < -100 || sx > canvas.width + 100 || sy < -100 || sy > canvas.height + 100) return;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 15, sy + 15, tree.size * 0.7, tree.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a2e15'; // Tronco mais quente
    ctx.fillRect(sx - 6, sy - 15, 12, 30);

    // Copa da árvore (com 3 tons de verde para dar volume)
    ctx.fillStyle = tree.shade;
    ctx.beginPath();
    ctx.arc(sx, sy - tree.size * 0.8, tree.size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    
    // Luz superior
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(sx - tree.size * 0.3, sy - tree.size * 0.9, tree.size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Sombra inferior
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.arc(sx + tree.size * 0.3, sy - tree.size * 0.6, tree.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawRock(ctx, rock, camX, camY) {
    const sx = rock.x - camX;
    const sy = rock.y - camY;
    if (sx < -50 || sx > canvas.width + 50 || sy < -50 || sy > canvas.height + 50) return;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 3, sy + rock.size * 0.5, rock.size, rock.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.arc(sx, sy, rock.size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath();
    ctx.arc(sx - rock.size * 0.2, sy - rock.size * 0.2, rock.size * 0.6, 0, Math.PI * 2);
    ctx.fill();
}

function drawGrassTufts(ctx, camX, camY) {
    for (const g of grassTufts) {
        const sx = g.x - camX;
        const sy = g.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        ctx.fillStyle = '#3d6b1e';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 4, sy + 8);
        ctx.lineTo(sx + 4, sy + 8);
        ctx.fill();
        
        ctx.fillStyle = '#4a7a2e';
        ctx.beginPath();
        ctx.moveTo(sx + 5, sy + 3);
        ctx.lineTo(sx + 2, sy + 10);
        ctx.lineTo(sx + 8, sy + 10);
        ctx.fill();
    }

    // Desenha as flores
    for (const f of flowers) {
        const sx = f.x - camX;
        const sy = f.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(sx - 1, sy - 1, 1, 0, Math.PI * 2);
        ctx.fill();
    }
}
