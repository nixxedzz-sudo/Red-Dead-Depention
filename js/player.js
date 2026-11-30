// ==========================================
// player.js - Jogador (v0.5 - Estilo Pixel Art)
// ==========================================

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 180;
        this.runSpeed = 300;
        this.direction = 'down';
        this.animTimer = 0;
        this.animFrame = 0;
        this.isMoving = false;
        this.isWet = false;
        this.wetness = 0;
    }

    update(dt, state) {
        let dx = 0, dy = 0;
        if (state.keys['w'] || state.keys['arrowup']) { dy -= 1; this.direction = 'up'; }
        if (state.keys['s'] || state.keys['arrowdown']) { dy += 1; this.direction = 'down'; }
        if (state.keys['a'] || state.keys['arrowleft']) { dx -= 1; this.direction = 'left'; }
        if (state.keys['d'] || state.keys['arrowright']) { dx += 1; this.direction = 'right'; }

        this.isMoving = dx !== 0 || dy !== 0;
        
        const inWater = waterAreas.some(w => 
            this.x > w.x && this.x < w.x + w.w && this.y > w.y && this.y < w.y + w.h
        );

        if (inWater) {
            this.wetness = 100;
            this.isWet = true;
        } else if (this.isWet) {
            this.wetness -= 30 * dt;
            if (this.wetness <= 0) {
                this.wetness = 0;
                this.isWet = false;
            }
        }

        const wantRun = (state.keys['shift']) && this.isMoving && state.stamina > 0 && !state.mounted && !this.isWet;
        state.running = wantRun;

        let speed = this.speed;
        if (state.mounted) speed = horse.speed;
        else if (this.isWet) speed *= 0.6;
        else if (wantRun) speed = this.runSpeed;

        if (wantRun) state.stamina = Math.max(0, state.stamina - 30 * dt);
        else state.stamina = Math.min(state.maxStamina, state.stamina + 20 * dt);

        if (this.isMoving) {
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len;
            dy /= len;
            this.x += dx * speed * dt;
            this.y += dy * speed * dt;

            this.x = Math.max(20, Math.min(WORLD.width - 20, this.x));
            this.y = Math.max(20, Math.min(WORLD.height - 20, this.y));

            this.animTimer += dt;
            if (this.animTimer > 0.12) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 4;
            }
        } else {
            this.animFrame = 0;
        }

        if (state.mounted) {
            horse.x = this.x;
            horse.y = this.y;
        }
    }

    drawPixel(ctx, x, y, size, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, size, size);
    }

    draw(ctx, camX, camY, mounted) {
        const sx = Math.round(this.x - camX);
        const sy = Math.round(this.y - camY);
        const drawY = mounted ? sy - 15 : sy;
        
        ctx.save();

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const pSize = 3; // Tamanho do "pixel"
        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? pSize : 0;
        
        // Paleta de cores
        let cCoat = '#6b4423';
        let cShadow = '#4a2e15';
        let cPants = '#2a1a0a';
        let cHat = '#3a2410';
        let cSkin = '#e8b88a';
        let cScarf = '#a02c2c';
        
        if (this.isWet) {
            cCoat = '#2b4b6b'; cShadow = '#1a2b3b'; cPants = '#1a2b3b'; cScarf = '#5a1a1a';
        }

        if (this.direction === 'down') {
            this.drawPixel(ctx, sx - 9, drawY + 18 - legOffset, pSize*2, cPants);
            this.drawPixel(ctx, sx + 3, drawY + 18 + legOffset, pSize*2, cPants);
            
            this.drawPixel(ctx, sx - 12, drawY - 6, pSize*8, cCoat);
            this.drawPixel(ctx, sx - 12, drawY - 6, pSize*2, cShadow);
            
            this.drawPixel(ctx, sx - 12, drawY + 9, pSize*8, '#3a2410');
            this.drawPixel(ctx, sx - 3, drawY + 9, pSize*2, '#d4a017');
            
            this.drawPixel(ctx, sx - 6, drawY - 9, pSize*4, cScarf);

            this.drawPixel(ctx, sx - 9, drawY - 24, pSize*6, cSkin);
            
            this.drawPixel(ctx, sx - 6, drawY - 21, pSize, '#000');
            this.drawPixel(ctx, sx + 3, drawY - 21, pSize, '#000');
            
            this.drawPixel(ctx, sx - 15, drawY - 27, pSize*10, cHat);
            this.drawPixel(ctx, sx - 9, drawY - 36, pSize*6, cHat);
        } 
        else if (this.direction === 'up') {
            this.drawPixel(ctx, sx - 9, drawY + 18 - legOffset, pSize*2, cPants);
            this.drawPixel(ctx, sx + 3, drawY + 18 + legOffset, pSize*2, cPants);
            
            this.drawPixel(ctx, sx - 12, drawY - 6, pSize*8, cCoat);
            this.drawPixel(ctx, sx - 12, drawY - 6, pSize*2, cShadow);
            
            this.drawPixel(ctx, sx - 12, drawY + 9, pSize*8, '#3a2410');
            
            this.drawPixel(ctx, sx - 9, drawY - 24, pSize*6, cSkin);
            
            this.drawPixel(ctx, sx - 15, drawY - 27, pSize*10, cHat);
            this.drawPixel(ctx, sx - 9, drawY - 36, pSize*6, cHat);
        } 
        else {
            if (this.direction === 'right') {
                this.drawPixel(ctx, sx - 3 - legOffset, drawY + 18, pSize*2, cPants);
                this.drawPixel(ctx, sx + 6 + legOffset, drawY + 18, pSize*2, cPants);
            } else {
                this.drawPixel(ctx, sx - 9 + legOffset, drawY + 18, pSize*2, cPants);
                this.drawPixel(ctx, sx + 0 - legOffset, drawY + 18, pSize*2, cPants);
            }

            this.drawPixel(ctx, sx - 6, drawY - 6, pSize*4, cCoat);
            this.drawPixel(ctx, sx - 6, drawY - 6, pSize, cShadow);
            
            this.drawPixel(ctx, sx - 6, drawY + 9, pSize*4, '#3a2410');
            this.drawPixel(ctx, sx - 6, drawY - 9, pSize*4, cScarf);

            this.drawPixel(ctx, sx - 6, drawY - 24, pSize*5, cSkin);
            
            if (this.direction === 'right') {
                this.drawPixel(ctx, sx + 3, drawY - 21, pSize, '#000');
            } else {
                this.drawPixel(ctx, sx - 6, drawY - 21, pSize, '#000');
            }
            
            this.drawPixel(ctx, sx - 12, drawY - 27, pSize*8, cHat);
            this.drawPixel(ctx, sx - 6, drawY - 36, pSize*5, cHat);
        }
        
        ctx.restore();
    }
}
