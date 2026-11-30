// ==========================================
// player.js - Jogador (v0.4)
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
            this.wetness -= 30 * dt; // Seca em ~3.3 segundos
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
            if (this.animTimer > 0.15) {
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
        const sx = this.x - camX;
        const sy = this.y - camY;
        const drawY = mounted ? sy - 15 : sy;
        
        ctx.save();

        // Sombra no chão
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Animação de pernas
        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? 3 : 0;
        
        // Cores base das roupas
        let coatMain = '#5c3a1e';    // Casaco principal
        let coatShadow = '#4a2e15';  // Sombra do casaco
        let pantsColor = '#2a1a0a';  // Calça
        let scarfColor = '#a02c2c';  // Lenço vermelho
        
        // Se estiver molhado, aplica o tom azulado
        if (this.isWet) {
            coatMain = '#2b4b6b';
            coatShadow = '#1a2b3b';
            pantsColor = '#1a2b3b';
            scarfColor = '#5a1a1a';
        }

        // Desenha o corpo dependendo da direção
        if (this.direction === 'down' || this.direction === 'up') {
            // Corpo (com sombreamento lateral)
            ctx.fillStyle = coatMain;
            ctx.fillRect(sx - 12, drawY - 8, 24, 26);
            
            // Sombra lateral (dá volume)
            ctx.fillStyle = coatShadow;
            ctx.fillRect(sx - 12, drawY - 8, 6, 26); // Sombra na esquerda

            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 12, drawY + 10, 24, 4);
            // Fivela
            ctx.fillStyle = this.isWet ? '#a0a0a0' : '#d4a017';
            ctx.fillRect(sx - 3, drawY + 10, 6, 4);

            // Lenço no pescoço
            ctx.fillStyle = scarfColor;
            ctx.fillRect(sx - 8, drawY - 4, 16, 5);

            // Cabeça (pele)
            ctx.fillStyle = '#e8b88a';
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            // Rosto (só se for para baixo)
            if (this.direction === 'down') {
                // Olhos
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(sx - 5, drawY - 18, 2, 3);
                ctx.fillRect(sx + 3, drawY - 18, 2, 3);
                // Bigode
                ctx.fillStyle = '#4a2a10';
                ctx.fillRect(sx - 5, drawY - 12, 10, 2);
            }

            // Chapéu (com aba e copa)
            ctx.fillStyle = '#4a2a10';
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);
            
            // Fita do chapéu
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(sx - 8, drawY - 24, 16, 3);

            // Pernas
            ctx.fillStyle = pantsColor;
            if (!mounted) {
                ctx.fillRect(sx - 8, drawY + 18 - legOffset, 6, 8);
                ctx.fillRect(sx + 2, drawY + 18 + legOffset, 6, 8);
            } else {
                ctx.fillRect(sx - 12, drawY + 12, 6, 10);
                ctx.fillRect(sx + 6, drawY + 12, 6, 10);
            }
        } 
        else {
            // Lados (Esquerda / Direita)
            // Corpo mais fino
            ctx.fillStyle = coatMain;
            ctx.fillRect(sx - 8, drawY - 8, 16, 26);
            
            // Braço na frente (com sombra)
            ctx.fillStyle = coatShadow;
            ctx.fillRect(sx - 6, drawY - 4, 8, 16);

            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 8, drawY + 10, 16, 4);

            // Lenço
            ctx.fillStyle = scarfColor;
            ctx.fillRect(sx - 6, drawY - 4, 12, 4);

            // Cabeça
            ctx.fillStyle = '#e8b88a';
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            // Olho (só um, pois é de lado)
            ctx.fillStyle = '#1a1a1a';
            if (this.direction === 'right') {
                ctx.fillRect(sx + 4, drawY - 18, 2, 3);
            } else {
                ctx.fillRect(sx - 6, drawY - 18, 2, 3);
            }

            // Chapéu de lado (aba mais larga)
            ctx.fillStyle = '#4a2a10';
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);

            // Pernas (animação de lado)
            ctx.fillStyle = pantsColor;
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
        }
        
        ctx.restore();
    }
}
