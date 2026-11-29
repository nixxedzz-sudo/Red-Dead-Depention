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

function generateScenery() {
    const houseTypes = [
        { w: 120, h: 100, color: '#8b6b3d', roof: '#5a3a1e' },
        { w: 100, h: 90, color: '#a67c52', roof: '#6b4320' },
        { w: 140, h: 110, color: '#7a5c3a', roof: '#4a2e15' },
        { w: 90, h: 85, color: '#94714a', roof: '#3a2010' }
    ];

    // Gera 15 casas garantindo que não nasçam na água ou muito perto dela
    let housesPlaced = 0;
    while (housesPlaced < 15) {
        const type = houseTypes[Math.floor(Math.random() * houseTypes.length)];
        const hx = 300 + Math.random() * 1500;
        const hy = 300 + Math.random() * 1500;

        // Verifica colisão com a água (com uma margem de 50px de segurança)
        const inWater = waterAreas.some(w => 
            hx - 50 < w.x + w.w && 
            hx + type.w + 50 > w.x && 
            hy - 50 < w.y + w.h && 
            hy + type.h + 50 > w.y
        );

        // Verifica se não está colidindo com outra casa
        const overlapsHouse = houses.some(h => 
            hx < h.x + h.w + 30 && hx + type.w + 30 > h.x &&
            hy < h.y + h.h + 30 && hy + type.h + 30 > h.y
        );

        if (!inWater && !overlapsHouse) {
            houses.push({
                x: hx,
                y: hy,
                w: type.w,
                h: type.h,
                color: type.color,
                roof: type.roof
            });
            housesPlaced++;
        }
    }

    // Árvores
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const nearHouse = houses.some(h => x > h.x - 60 && x < h.x + h.w + 60 && y > h.y - 60 && y < h.y + h.h + 60);
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        
        if (!nearHouse && !inWater) {
            trees.push({
                x, y,
                size: 25 + Math.random() * 35,
                shade: Math.random() > 0.5 ? '#2d5016' : '#1e3a0f'
            });
        }
    }

    // Pedras
    for (let i = 0; i < 60; i++) {
        const x = Math.random() * WORLD.width;
        const y = Math.random() * WORLD.height;
        const inWater = waterAreas.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
        const nearHouse = houses.some(h => x > h.x - 20 && x < h.x + h.w + 20 && y > h.y - 20 && y < h.y + h.h + 20);
        if (!inWater && !nearHouse) rocks.push({ x, y, size: 6 + Math.random() * 12 });
    }

    // Grama
    for (let i = 0; i < 800; i++) {
        grassTufts.push({ x: Math.random() * WORLD.width, y: Math.random() * WORLD.height });
    }
}

function drawGround(ctx, camX, camY) {
    // Fundo base da grama
    ctx.fillStyle = '#4a6b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Textura de grama procedural (pontinhos)
    const spacing = 40;
    const startX = Math.floor(camX / spacing) * spacing;
    const startY = Math.floor(camY / spacing) * spacing;
    
    ctx.fillStyle = '#3d5a20';
    for (let x = startX; x < camX + canvas.width + spacing; x += spacing) {
        for (let y = startY; y < camY + canvas.height + spacing; y += spacing) {
            // Gera uma posição "aleatória" determinística baseada no grid
            const seed = (x * 13 + y * 7) % 20;
            if (seed < 10) {
                ctx.fillRect(x - camX + (seed % 10), y - camY + (seed % 15), 4, 2);
            }
        }
    }
}

function drawWater(ctx, water, camX, camY, time) {
    const sx = water.x - camX;
    const sy = water.y - camY;

    // Água base
    ctx.fillStyle = '#1e4d6b';
    ctx.fillRect(sx, sy, water.w, water.h);

    // Textura das ondas
    ctx.strokeStyle = 'rgba(100, 180, 255, 0.3)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
        const wy = sy + 20 + i * 30;
        ctx.beginPath();
        for (let wx = sx; wx < sx + water.w; wx += 20) {
            const offset = Math.sin((wx * 0.02) + (time * 2) + i) * 5;
            ctx.lineTo(wx, wy + offset);
        }
        ctx.stroke();
    }

    // Brilho da borda
    ctx.strokeStyle = '#6ab8e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, water.w, water.h);
}

function drawHouse(ctx, house, camX, camY) {
    const sx = house.x - camX;
    const sy = house.y - camY;

    if (sx + house.w < -100 || sx > canvas.width + 100 || sy + house.h < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(sx + 6, sy + 6, house.w, house.h);

    // Parede base
    ctx.fillStyle = house.color;
    ctx.fillRect(sx, sy, house.w, house.h);

    // Textura de madeira (linhas horizontais)
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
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
    ctx.moveTo(sx - 10, sy);
    ctx.lineTo(sx + house.w / 2, sy - 50);
    ctx.lineTo(sx + house.w + 10, sy);
    ctx.closePath();
    ctx.fill();
    
    // Linhas do telhado
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    for (let i = -40; i < 0; i += 10) {
        ctx.beginPath();
        ctx.moveTo(sx + (house.w/2) + i, sy + i + 10);
        ctx.lineTo(sx + (house.w/2) + i + 20, sy + i - 10);
        ctx.stroke();
    }

    // Porta
    ctx.fillStyle = '#2a1a0a';
    ctx.fillRect(sx + house.w / 2 - 15, sy + house.h - 40, 30, 40);
    
    // Janelas
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(sx + 15, sy + 25, 20, 20);
    ctx.fillRect(sx + house.w - 35, sy + 25, 20, 20);
    
    // Molduras da janela
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 15, sy + 25, 20, 20);
    ctx.strokeRect(sx + house.w - 35, sy + 25, 20, 20);
}

function drawTree(ctx, tree, camX, camY) {
    const sx = tree.x - camX;
    const sy = tree.y - camY;

    if (sx < -100 || sx > canvas.width + 100 || sy < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 10, sy + 10, tree.size * 0.7, tree.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(sx - 6, sy - 15, 12, 30);

    // Copa da árvore (3 círculos sobrepostos)
    ctx.fillStyle = tree.shade;
    ctx.beginPath();
    ctx.arc(sx, sy - tree.size * 0.8, tree.size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    
    // Highlight na árvore
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.arc(sx - tree.size * 0.3, sy - tree.size * 0.8, tree.size * 0.4, 0, Math.PI * 2);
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

    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(sx, sy, rock.size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(sx - rock.size * 0.2, sy - rock.size * 0.2, rock.size * 0.6, 0, Math.PI * 2);
    ctx.fill();
}

function drawGrassTufts(ctx, camX, camY) {
    for (const g of grassTufts) {
        const sx = g.x - camX;
        const sy = g.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        ctx.fillStyle = '#2d5016';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 3, sy + 6);
        ctx.lineTo(sx + 3, sy + 6);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(sx + 4, sy + 2);
        ctx.lineTo(sx + 2, sy + 8);
        ctx.lineTo(sx + 6, sy + 8);
        ctx.fill();
    }
}
