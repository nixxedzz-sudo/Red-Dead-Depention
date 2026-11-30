// ==========================================
// minimap.js - Desenho do Minimapa (v0.6.1)
// ==========================================

function drawMinimap(player, horse) {
    const mmCanvas = document.getElementById('minimapCanvas');
    const mmCtx = mmCanvas.getContext('2d');
    const mmWidth = mmCanvas.width;
    const mmHeight = mmCanvas.height;

    mmCtx.clearRect(0, 0, mmWidth, mmHeight);
    
    mmCtx.fillStyle = '#2a3d1a';
    mmCtx.fillRect(0, 0, mmWidth, mmHeight);

    const scaleX = mmWidth / WORLD.width;
    const scaleY = mmHeight / WORLD.height;

    // Lago
    mmCtx.fillStyle = '#2a5a8a';
    mmCtx.beginPath();
    mmCtx.moveTo(lakePolygon[0].x * scaleX, lakePolygon[0].y * scaleY);
    for (let i = 1; i < lakePolygon.length; i++) {
        mmCtx.lineTo(lakePolygon[i].x * scaleX, lakePolygon[i].y * scaleY);
    }
    mmCtx.closePath();
    mmCtx.fill();

    // Casas
    mmCtx.fillStyle = '#8b6b3d';
    for (const h of houses) {
        mmCtx.fillRect(h.x * scaleX, h.y * scaleY, Math.max(2, h.w * scaleX), Math.max(2, h.h * scaleY));
    }

    // Árvores
    mmCtx.fillStyle = '#1e3a0f';
    for (let i = 0; i < trees.length; i += 4) {
        const t = trees[i];
        mmCtx.fillRect(t.x * scaleX, t.y * scaleY, 1, 1);
    }

    // Cavalo
    if (!state.mounted) {
        mmCtx.fillStyle = '#e8b88a';
        mmCtx.beginPath();
        mmCtx.arc(horse.x * scaleX, horse.y * scaleY, 3, 0, Math.PI * 2);
        mmCtx.fill();
    }

    // Jogador
    mmCtx.fillStyle = '#ff3333';
    mmCtx.beginPath();
    mmCtx.arc(player.x * scaleX, player.y * scaleY, 4, 0, Math.PI * 2);
    mmCtx.fill();

    // Borda
    mmCtx.strokeStyle = '#8b6b3d';
    mmCtx.lineWidth = 2;
    mmCtx.strokeRect(0, 0, mmWidth, mmHeight);
}
