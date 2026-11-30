// ==========================================
// player.js - Jogador (v0.5.2 - Cartunesco Melhorado)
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

    draw(ctx, camX, camY, mounted) {
        const sx = Math.round(this.x - camX);
        const sy = Math.round(this.y - camY);
        const drawY = mounted ? sy - 15 : sy;
        
        ctx.save();

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? 3 : 0;
        
        // Cores
        let cCoat = '#6b4423';
        let cShadow = '#4a2e15';
        let cPants = '#2a1a0a';
        let cSkin = '#e8b88a';
        let cHat = '#3a2410';
        let cScarf = '#a02c2c';
        
        if (this.isWet) {
            cCoat = '#2b4b6b'; cShadow = '#1a2b3b'; cPants = '#1a2b3b'; cScarf = '#5a1a1a';
        }

        if (this.direction === 'down' || this.direction === 'up') {
            // Pernas
            ctx.fillStyle = cPants;
            if (!mounted) {
                ctx.fillRect(sx - 8, drawY + 18 - legOffset, 6, 8);
                ctx.fillRect(sx + 2, drawY + 18 + legOffset, 6, 8);
            } else {
                ctx.fillRect(sx - 12, drawY + 12, 6, 10);
                ctx.fillRect(sx + 6, drawY + 12, 6, 10);
            }

            // Corpo
            ctx.fillStyle = cCoat;
            ctx.beginPath();
            ctx.roundRect(sx - 12, drawY - 8, 24, 26, 4);
            ctx.fill();
            
            // Sombra do corpo
            ctx.fillStyle = cShadow;
            ctx.beginPath();
            ctx.roundRect(sx - 12, drawY - 8, 6, 26, 4);
            ctx.fill();

            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 12, drawY + 8, 24, 4);
            ctx.fillStyle = this.isWet ? '#a0a0a0' : '#d4a017';
            ctx.fillRect(sx - 3, drawY + 8, 6, 4);

            // Lenço
            ctx.fillStyle = cScarf;
            ctx.fillRect(sx - 8, drawY - 4, 16, 5);

            // Cabeça
            ctx.fillStyle = cSkin;
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            // Rosto (só para baixo)
            if (this.direction === 'down') {
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(sx - 5, drawY - 18, 2, 3);
                ctx.fillRect(sx + 3, drawY - 18, 2, 3);
                ctx.fillStyle = '#4a2a10';
                ctx.fillRect(sx - 4, drawY - 11, 8, 2);
            }

            // Chapéu
            ctx.fillStyle = cHat;
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);
        } 
        else {
            // Lados
            ctx.fillStyle = cPants;
            if (!mounted) {
                if (this.direction === 'right') {
                    ctx.fillRect(sx + 2 - legOffset, drawY + 18, 6, 8);
                    ctx.fillRect(sx - 4 + legOffset, drawY + 18, 6, 8);
                } else {
                    ctx.fillRect(sx - 8 + legOffset, drawY + 18, 6, 8);
                    ctx.fillRect(sx + 2 - legOffset, drawY + 18, 6, 8);
                }
            } else {
                ctx.fillRect(sx - 10, drawY + 12, 6, 10);
                ctx.fillRect(sx + 4, drawY + 12, 6, 10);
            }

            // Corpo
            ctx.fillStyle = cCoat;
            ctx.beginPath();
            ctx.roundRect(sx - 8, drawY - 8, 16, 26, 4);
            ctx.fill();
            
            ctx.fillStyle = cShadow;
            if (this.direction === 'right') {
                ctx.fillRect(sx - 8, drawY - 8, 4, 26);
            } else {
                ctx.fillRect(sx + 4, drawY - 8, 4, 26);
            }

            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 8, drawY + 8, 16, 4);
            
            // Lenço
            ctx.fillStyle = cScarf;
            ctx.fillRect(sx - 6, drawY - 4, 12, 4);

            // Cabeça
            ctx.fillStyle = cSkin;
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            // Olho
            ctx.fillStyle = '#1a1a1a';
            if (this.direction === 'right') {
                ctx.fillRect(sx + 3, drawY - 18, 2, 3);
            } else {
                ctx.fillRect(sx - 5, drawY - 18, 2, 3);
            }

            // Chapéu
            ctx.fillStyle = cHat;
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);
        }
        
        ctx.restore();
    }
}
