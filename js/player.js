// ==========================================
// player.js - Jogador (v0.6.3 - Colisão Realista)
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
        // Tamanho da caixa de colisão do jogador
        this.colRadius = 12;
    }

    update(dt, state) {
        let dx = 0, dy = 0;
        if (state.keys['w'] || state.keys['arrowup']) { dy -= 1; this.direction = 'up'; }
        if (state.keys['s'] || state.keys['arrowdown']) { dy += 1; this.direction = 'down'; }
        if (state.keys['a'] || state.keys['arrowleft']) { dx -= 1; this.direction = 'left'; }
        if (state.keys['d'] || state.keys['arrowright']) { dx += 1; this.direction = 'right'; }

        this.isMoving = dx !== 0 || dy !== 0;
        
        const inWater = isPointInPolygon(this.x, this.y, lakePolygon);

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

            let nextX = this.x + dx * speed * dt;
            let nextY = this.y + dy * speed * dt;

            // Verifica colisão no eixo X
            if (!this.checkAllCollisions(nextX, this.y, state.mounted)) {
                this.x = nextX;
            }
            // Verifica colisão no eixo Y
            if (!this.checkAllCollisions(this.x, nextY, state.mounted)) {
                this.y = nextY;
            }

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

    checkAllCollisions(nx, ny, isMounted) {
        // 1. Colisão com Casas
        for (const h of houses) {
            const houseLeft = h.x + 5;
            const houseRight = h.x + h.w - 5;
            const houseTop = h.y + h.h * 0.3;
            const houseBottom = h.y + h.h;

            if (nx + this.colRadius > houseLeft && nx - this.colRadius < houseRight &&
                ny + this.colRadius > houseTop && ny - this.colRadius < houseBottom) {
                return true;
            }
        }

        // 2. Colisão com Pedras (Raio do corpo todo)
        for (const r of rocks) {
            const dist = Math.hypot(nx - r.x, ny - r.y);
            // Multiplica o tamanho da pedra por 1.2 para cobrir a área visual toda
            if (dist < (r.size * 1.2) + this.colRadius) {
                return true;
            }
        }

        // 3. Colisão com Árvores (Raio da Copa toda)
        for (const t of trees) {
            // A copa da árvore é grande e fica acima do tronco
            const treeCenterX = t.x;
            const treeCenterY = t.y - (t.size * 0.5); // Ponto médio da copa
            // O raio da copa é baseado no tamanho da árvore
            const treeRadius = t.size * 0.8;
            
            const dist = Math.hypot(nx - treeCenterX, ny - treeCenterY);
            if (dist < treeRadius + this.colRadius) {
                return true;
            }
        }

        // 4. Colisão com o Cavalo (Se não estiver montado)
        if (!isMounted) {
            const distHorse = Math.hypot(nx - horse.x, ny - horse.y);
            // O cavalo é grande, raio de 30
            if (distHorse < 30 + this.colRadius) {
                return true;
            }
        }

        return false;
    }

    draw(ctx, camX, camY, mounted) {
        const sx = Math.round(this.x - camX);
        const sy = Math.round(this.y - camY);
        const inWater = isPointInPolygon(this.x, this.y, lakePolygon);
        const drawY = mounted ? sy - 15 : (inWater ? sy + 10 : sy);
        
        ctx.save();

        if (!inWater) {
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        const legOffset = (this.animFrame === 1 || this.animFrame === 3) ? 3 : 0;
        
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
            ctx.fillStyle = cPants;
            if (!mounted) {
                ctx.fillRect(sx - 8, drawY + 18 - legOffset, 6, 8);
                ctx.fillRect(sx + 2, drawY + 18 + legOffset, 6, 8);
            } else {
                ctx.fillRect(sx - 12, drawY + 12, 6, 10);
                ctx.fillRect(sx + 6, drawY + 12, 6, 10);
            }

            if (!mounted) {
                ctx.fillStyle = cCoat;
                if (this.direction === 'down') {
                    ctx.fillRect(sx - 16, drawY - 4 + legOffset, 6, 14);
                    ctx.fillRect(sx + 10, drawY - 4 - legOffset, 6, 14);
                } else {
                    ctx.fillRect(sx - 16, drawY - 4 - legOffset, 6, 14);
                    ctx.fillRect(sx + 10, drawY - 4 + legOffset, 6, 14);
                }
            }

            ctx.fillStyle = cCoat;
            ctx.beginPath();
            ctx.roundRect(sx - 12, drawY - 8, 24, 26, 4);
            ctx.fill();
            
            ctx.fillStyle = cShadow;
            ctx.beginPath();
            ctx.roundRect(sx - 12, drawY - 8, 6, 26, 4);
            ctx.fill();

            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 12, drawY + 8, 24, 4);
            ctx.fillStyle = this.isWet ? '#a0a0a0' : '#d4a017';
            ctx.fillRect(sx - 3, drawY + 8, 6, 4);

            ctx.fillStyle = cScarf;
            ctx.fillRect(sx - 8, drawY - 4, 16, 5);

            ctx.fillStyle = cSkin;
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            if (this.direction === 'down') {
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(sx - 5, drawY - 18, 2, 3);
                ctx.fillRect(sx + 3, drawY - 18, 2, 3);
                ctx.fillStyle = '#4a2a10';
                ctx.fillRect(sx - 4, drawY - 11, 8, 2);
            }

            ctx.fillStyle = cHat;
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);
        } 
        else {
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

            if (!mounted) {
                ctx.fillStyle = cCoat;
                const armOff = (this.direction === 'right') ? -legOffset : legOffset;
                ctx.fillRect(sx - 4 + armOff, drawY - 4, 6, 14);
            }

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

            ctx.fillStyle = '#3a2410';
            ctx.fillRect(sx - 8, drawY + 8, 16, 4);
            
            ctx.fillStyle = cScarf;
            ctx.fillRect(sx - 6, drawY - 4, 12, 4);

            ctx.fillStyle = cSkin;
            ctx.beginPath();
            ctx.arc(sx, drawY - 16, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#1a1a1a';
            if (this.direction === 'right') {
                ctx.fillRect(sx + 3, drawY - 18, 2, 3);
            } else {
                ctx.fillRect(sx - 5, drawY - 18, 2, 3);
            }

            ctx.fillStyle = cHat;
            ctx.beginPath();
            ctx.ellipse(sx, drawY - 22, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(sx - 8, drawY - 32, 16, 10);
        }
        
        ctx.restore();
    }
}
