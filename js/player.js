class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 180;
        this.runSpeed = 320;
        this.direction = 'down'; // down, up, left, right
        this.animTimer = 0;
        this.animFrame = 0;
        this.isMoving = false;
        
        // Sistema de molhado
        this.isWet = false;
        this.wetness = 0; // 0 a 100
    }

    update(dt, state) {
        let dx = 0, dy = 0;
        if (state.keys['w'] || state.keys['arrowup']) { dy -= 1; this.direction = 'up'; }
        if (state.keys['s'] || state.keys['arrowdown']) { dy += 1; this.direction = 'down'; }
        if (state.keys['a'] || state.keys['arrowleft']) { dx -= 1; this.direction = 'left'; }
        if (state.keys['d'] || state.keys['arrowright']) { dx += 1; this.direction = 'right'; }

        this.isMoving = dx !== 0 || dy !== 0;
        
        // Verifica se está na água
        const inWater = waterAreas.some(w => 
            this.x > w.x && this.x < w.x + w.w && 
            this.y > w.y && this.y < w.y + w.h
        );

        if (inWater) {
            this.wetness = 100;
            this.isWet = true;
        } else if (this.isWet) {
            // Seca com o tempo (perde 10 de wetness por segundo)
            this.wetness -= 15 * dt;
            if (this.wetness <= 0) {
                this.wetness = 0;
                this.isWet = false;
            }
        }

        const wantRun = (state.keys['shift']) && this.isMoving && state.stamina > 0 && !state.mounted && !this.isWet;
        state.running = wantRun;

        // Define velocidade (molhado deixa mais lento)
        let speed = this.speed;
        if (state.mounted) speed = horse.speed;
        else if (this.isWet) speed *= 0.6; // 40% mais lento
        else if (wantRun) speed = this.runSpeed;

        if (wantRun) {
            state.stamina = Math.max(0, state.stamina - 30 * dt);
        } else {
            state.stamina = Math.min(state.maxStamina, state.stamina + 20 * dt);
        }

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
        
        return this.wetness;
    }

    draw(ctx, camX, camY, mounted) {
        const sx = this.x - camX;
        const sy = this.y - camY;
        const drawY = mounted ? sy - 15 : sy;
        
        ctx.save();
        
        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Efeito Molhado (filtro azul)
        if (this.isWet) {
            ctx.filter = 'brightness(0.8) sepia(0.4) hue-rotate(180deg)';
        }

        // Animação de pernas
        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? 3 : 0;

        // Desenha o corpo dependendo da direção
        ctx.fillStyle = '#5c3a1e'; // Cor do casaco

        if (this.direction === 'down' || this.direction === 'up') {
            // Frente e Costas (Corpo reto)
            ctx.fillRect(sx - 12, drawY - 8, 24, 26);
            
            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 12, drawY + 10, 24, 4);
            ctx.fillStyle = '#d4a017';
            ctx.fillRect(sx - 3, drawY + 10, 6, 4);

            // Cabeça
            ctx.fillStyle = '#e8b88a';
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            // Se for para baixo, desenha o rosto
            if (this.direction === 'down') {
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(sx - 5, drawY - 18, 2, 3); // Olho esq
                ctx.fillRect(sx + 3, drawY - 18, 2, 3); // Olho dir
                ctx.fillStyle = '#4a2a10';
                ctx.fillRect(sx - 5, drawY - 12, 10, 2); // Bigode
            }

            // Chapéu (Frente e Costas)
            ctx.fillStyle = '#4a2a10';
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 30, 16, 9);
            
            // Pernas
            ctx.fillStyle = '#2a1a0a';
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
            // O corpo fica mais fino
            ctx.fillRect(sx - 8, drawY - 8, 16, 26);
            
            // Braço na frente
            ctx.fillStyle = '#4a2e15';
            ctx.fillRect(sx - 6, drawY - 4, 8, 16);

            // Cinto
            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 8, drawY + 10, 16, 4);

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

            // Chapéu (De lado, a aba fica pontuda)
            ctx.fillStyle = '#4a2a10';
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 30, 16, 9);

            // Pernas (Animação de lado)
            ctx.fillStyle = '#2a1a0a';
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
