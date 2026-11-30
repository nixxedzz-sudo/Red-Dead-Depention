// ==========================================
// world.js - Cenário e Mundo (v0.6)
// ==========================================

const WORLD = {
    width: 4000,
    height: 4000,
    tileSize: 64
};

// Lago agora é um polígono (formato orgânico)
const lakePolygon = [
    { x: 1800, y: 1300 }, { x: 2200, y: 1250 }, { x: 2400, y: 1500 },
    { x: 2350, y: 1800 }, { x: 2100, y: 2000 }, { x: 1700, y: 1900 },
    { x: 1500, y: 1600 }, { x: 1600, y: 1350 }
];

// Arrays de objetos com posições fixas (Mapa Organizado)
const houses = [
    { x: 500, y: 500, w: 140, h: 110, color: '#a87b4f', roof: '#8b3a2b' },
    { x: 700, y: 600, w: 120, h: 100, color: '#c49a6c', roof: '#5a3a1e' },
    { x: 450, y: 750, w: 150, h: 120, color: '#8b6b3d', roof: '#4a2e15' },
    { x: 800, y: 400, w: 130, h: 105, color: '#9c6644', roof: '#6b4320' },
    { x: 3000, y: 3000, w: 140, h: 110, color: '#a87b4f', roof: '#8b3a2b' },
    { x: 3200, y: 2800, w: 120, h: 100, color: '#c49a6c', roof: '#5a3a1e' },
    { x: 2800, y: 3200, w: 150, h: 120, color: '#8b6b3d', roof: '#4a2e15' },
    { x: 1000, y: 3000, w: 130, h: 105, color: '#9c6644', roof: '#6b4320' },
    { x: 3500, y: 1000, w: 140, h: 110, color: '#a87b4f', roof: '#8b3a2b' },
    { x: 500, y: 2500, w: 120, h: 100, color: '#c49a6c', roof: '#5a3a1e' }
];

const trees = [];
const rocks = [];
const grassTufts = [];
const flowers = [];

// Gera a natureza de forma manual e organizada
function generateScenery() {
    // Árvores posicionadas em volta da vila e no mapa
    for (let i = 0; i < 400; i++) {
        let x, y;
        // Evita nascer no centro da vila e na água
        do {
            x = Math.random() * WORLD.width;
            y = Math.random() * WORLD.height;
        } while (
            (x > 300 && x < 1000 && y > 300 && y < 1000) || // Vila Principal
            isPointInPolygon(x, y, lakePolygon) || // Lago
            isOverlappingHouse(x, y) // Casas
        );

        trees.push({
            x, y,
            size: 30 + Math.random() * 20,
            leafDark: '#1e3a0f', leafMid: '#2d6a1e', leafLight: '#4a9a3a'
        });
    }

    // Pedras em formatos irregulares
    for (let i = 0; i < 100; i++) {
        let x, y;
        do {
            x = Math.random() * WORLD.width;
            y = Math.random() * WORLD.height;
        } while (isPointInPolygon(x, y, lakePolygon) || isOverlappingHouse(x, y));

        rocks.push({ 
            x, y, 
            size: 10 + Math.random() * 15,
            points: generateRockPoints() // Polígono irregular
        });
    }

    // Grama
    for (let i = 0; i < 5000; i++) {
        grassTufts.push({ 
            x: Math.random() * WORLD.width, 
            y: Math.random() * WORLD.height,
            shade: Math.random() > 0.7 ? '#3d6b1e' : (Math.random() > 0.5 ? '#4a7a2e' : '#5a8a3e')
        });
    }
    
    // Flores
    for (let i = 0; i < 300; i++) {
        flowers.push({ 
            x: Math.random() * WORLD.width, 
            y: Math.random() * WORLD.height,
            color: Math.random() > 0.5 ? '#ff6b6b' : (Math.random() > 0.5 ? '#ffd93d' : '#ffffff')
        });
    }
}

// Funções auxiliares de colisão matemática
function isOverlappingHouse(x, y) {
    return houses.some(h => x > h.x - 30 && x < h.x + h.w + 30 && y > h.y - 30 && y < h.y + h.h + 30);
}

function isPointInPolygon(x, y, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].y;
        const xj = polygon[j].x, yj = polygon[j].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

function generateRockPoints() {
    const pts = [];
    const numPts = 6 + Math.floor(Math.random() * 3); // 6 a 8 lados
    for (let i = 0; i < numPts; i++) {
        const angle = (i / numPts) * Math.PI * 2;
        const radius = 0.7 + Math.random() * 0.5; // Variação do raio
        pts.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
    }
    return pts;
}

function drawGround(ctx, camX, camY) {
    ctx.fillStyle = '#4a6b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const spacing = 20;
    const startX = Math.floor(camX / spacing) * spacing;
    const startY = Math.floor(camY / spacing) * spacing;
    
    for (let x = startX; x < camX + canvas.width + spacing; x += spacing) {
        for (let y = startY; y < camY + canvas.height + spacing; y += spacing) {
            const seed = (x * 13 + y * 7) % 100;
            if (seed < 60) {
                const offsetX = (seed % 10);
                const offsetY = (seed % 15);
                const grassColor = seed < 30 ? '#3d5a20' : '#557535';
                
                ctx.fillStyle = grassColor;
                ctx.fillRect(x - camX + offsetX, y - camY + offsetY, 2, 5);
                ctx.fillRect(x - camX + offsetX + 3, y - camY + offsetY + 1, 2, 4);
                if (seed < 15) {
                    ctx.fillRect(x - camX + offsetX + 6, y - camY + offsetY + 2, 2, 3);
                }
            }
        }
    }
}

function drawLake(ctx, camX, camY, time) {
    ctx.save();
    
    // Desenha o polígono do lago
    ctx.beginPath();
    ctx.moveTo(lakePolygon[0].x - camX, lakePolygon[0].y - camY);
    for (let i = 1; i < lakePolygon.length; i++) {
        ctx.lineTo(lakePolygon[i].x - camX, lakePolygon[i].y - camY);
    }
    ctx.closePath();

    // Gradiente para dar profundidade
    const minX = Math.min(...lakePolygon.map(p => p.x));
    const maxY = Math.max(...lakePolygon.map(p => p.y));
    const grad = ctx.createLinearGradient(minX - camX, 0, minX - camX, maxY - camY);
    grad.addColorStop(0, '#3a7ca5');
    grad.addColorStop(1, '#1e4d6b');
    
    ctx.fillStyle = grad;
    ctx.fill();

    // Borda de terra/areia (clip para desenhar ondas dentro)
    ctx.strokeStyle = '#6b8a5a';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.clip(); // Limita o desenho das ondas à área do lago

    // Ondas animadas
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 30; i++) {
        const wy = 1200 + i * 30 - camY;
        ctx.beginPath();
        for (let wx = 1400; wx < 2500; wx += 15) {
            const offset = Math.sin((wx * 0.02) + (time * 2.0) + i) * 6;
            ctx.lineTo(wx - camX, wy + offset);
        }
        ctx.stroke();
    }

    // Brilhos
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 20; i++) {
        const bx = 1500 + (Math.sin(time + i) * 0.5 + 0.5) * 800 - camX;
        const by = 1300 + (Math.cos(time * 0.8 + i) * 0.5 + 0.5) * 600 - camY;
        ctx.fillRect(bx, by, 2, 2);
    }

    ctx.restore();
}

function drawHouse(ctx, house, camX, camY) {
    const sx = house.x - camX;
    const sy = house.y - camY;

    if (sx + house.w < -100 || sx > canvas.width + 100 || sy + house.h < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx + 8, sy + 8, house.w, house.h);

    // Parede
    ctx.fillStyle = house.color;
    ctx.fillRect(sx, sy, house.w, house.h);

    // Tábuas horizontais
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i < house.h; i += 12) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + i);
        ctx.lineTo(sx + house.w, sy + i);
        ctx.stroke();
    }

    // Telhado (Formato triangular, sem linhas soltas)
    ctx.fillStyle = house.roof;
    ctx.beginPath();
    ctx.moveTo(sx - 15, sy);
    ctx.lineTo(sx + house.w / 2, sy - 55); // Pico
    ctx.lineTo(sx + house.w + 15, sy);
    ctx.closePath();
    ctx.fill();

    // Textura do telhado (linhas que NÃO saem da casa)
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
        const ratio = i / 5;
        const yLine = sy - (55 * (1 - ratio));
        const xLeft = (sx - 15) + (house.w / 2 + 15) * (1 - ratio);
        const xRight = (sx + house.w + 15) - (house.w / 2 + 15) * (1 - ratio);
        
        ctx.beginPath();
        ctx.moveTo(xLeft, yLine);
        ctx.lineTo(xRight, yLine);
        ctx.stroke();
    }

    // Porta
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(sx + house.w / 2 - 15, sy + house.h - 45, 30, 45);
    // Maçaneta
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(sx + house.w / 2 + 8, sy + house.h - 25, 4, 4);

    // Janelas
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(sx + 15, sy + 25, 22, 22);
    ctx.fillRect(sx + house.w - 37, sy + 25, 22, 22);
    
    ctx.strokeStyle = '#2a1a0a';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 15, sy + 25, 22, 22);
    ctx.strokeRect(sx + house.w - 37, sy + 25, 22, 22);
    
    // Brilho no vidro
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(sx + 18, sy + 28, 8, 8);
    ctx.fillRect(sx + house.w - 34, sy + 28, 8, 8);
}

function drawTree(ctx, tree, camX, camY) {
    const sx = Math.round(tree.x - camX);
    const sy = Math.round(tree.y - camY);

    if (sx < -100 || sx > canvas.width + 100 || sy < -100 || sy > canvas.height + 100) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 10, sy + 10, tree.size * 0.7, tree.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(sx - 6, sy - 10, 12, 35);

    // Copa da árvore (3 blocos com cores diferentes)
    ctx.fillStyle = tree.leafDark;
    ctx.fillRect(sx - tree.size * 0.6, sy - tree.size * 1.2, tree.size * 1.2, tree.size * 0.8);
    
    ctx.fillStyle = tree.leafMid;
    ctx.fillRect(sx - tree.size * 0.4, sy - tree.size * 1.4, tree.size * 0.8, tree.size * 0.8);
    
    ctx.fillStyle = tree.leafLight;
    ctx.fillRect(sx - tree.size * 0.2, sy - tree.size * 1.6, tree.size * 0.4, tree.size * 0.5);
}

function drawRock(ctx, rock, camX, camY) {
    const sx = rock.x - camX;
    const sy = rock.y - camY;
    if (sx < -50 || sx > canvas.width + 50 || sy < -50 || sy > canvas.height + 50) return;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(sx + 4, sy + rock.size * 0.6, rock.size, rock.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo da pedra (Polígono Irregular)
    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.moveTo(sx + rock.points[0].x * rock.size, sy + rock.points[0].y * rock.size);
    for (let i = 1; i < rock.points.length; i++) {
        ctx.lineTo(sx + rock.points[i].x * rock.size, sy + rock.points[i].y * rock.size);
    }
    ctx.closePath();
    ctx.fill();

    // Contorno e brilho para dar volume
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Brilho (topo esquerdo)
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath();
    ctx.arc(sx - rock.size * 0.3, sy - rock.size * 0.3, rock.size * 0.3, 0, Math.PI * 2);
    ctx.fill();
}

function drawGrassTufts(ctx, camX, camY) {
    for (const g of grassTufts) {
        const sx = g.x - camX;
        const sy = g.y - camY;
        if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;
        
        ctx.fillStyle = g.shade;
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
