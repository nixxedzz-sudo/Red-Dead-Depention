// ==========================================
// horse.js - Cavalo (v0.4)
// ==========================================

class Horse {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 320;
        this.animTimer = 0;
        this.animFrame = 0;
        this.isMounted = false;
        this.direction = 'right';
    }

    update(dt, isMoving, mounted, playerDir) {
        if (mounted) {
            this.direction = playerDir;
        }

        if (isMoving) {
            this.animTimer += dt;
            const animSpeed = mounted ? 0.1 : 0.2;
            if (this.animTimer > animSpeed) {
                this.animTimer = 0;
                this.animFrame = (this.animFrame + 1) % 4;
            }
        } else {
            this.animFrame = 0;
        }
    }

    draw(ctx, camX, camY) {
        const sx = this.x - camX;
        const sy = this.y - camY;
        
        ctx.save();

        // Inverte o desenho se estiver indo para a esquerda
        let flip = 1;
        if (this.direction === 'left') flip = -1;

        ctx.translate(sx, sy);
        ctx.scale(flip, 1);
        ctx.translate(-sx, -sy);

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 22, 32, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        const legOff1 = (this.animFrame === 1 || this.animFrame === 3) ? 4 : 0;
        const legOff2 = (this.animFrame === 1 || this.animFrame === 3) ? -4 : 0;

        const isSide = this.direction === 'left' || this.direction === 'right';

        if (isSide) {
            // --- DESENHO DE LADO (Mais detalhado) ---
            
            // Pernas de trás
            ctx.fillStyle = '#4a2a10';
            ctx.fillRect(sx - 22, sy + 8, 6, 18 + legOff2);
            ctx.fillRect(sx - 10, sy + 8, 6, 18 + legOff1);

            // Corpo principal
            ctx.fillStyle = '#8b5a2b';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 26, 18, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Barriga (tom mais claro para dar volume)
            ctx.fillStyle = '#a8764b';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 6, 20, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            // Pescoço (com ângulo)
            ctx.fillStyle = '#8b5a2b';
            ctx.beginPath();
            ctx.moveTo(sx + 14, sy - 8);
            ctx.lineTo(sx + 30, sy - 24);
            ctx.lineTo(sx + 36, sy - 14);
            ctx.lineTo(sx + 18, sy + 6);
            ctx.closePath();
            ctx.fill();

            // Cabeça
            ctx.fillStyle = '#6b3f1e';
            ctx.beginPath();
            ctx.ellipse(sx + 34, sy - 20, 10, 7, -0.3, 0, Math.PI * 2);
            ctx.fill();
            
            // Focinho
            ctx.fillStyle = '#4a2a10';
            ctx.beginPath();
            ctx.ellipse(sx + 42, sy - 16, 4, 5, -0.3, 0, Math.PI * 2);
            ctx.fill();

            // Olho
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(sx + 34, sy - 23, 2, 0, Math.PI * 2);
            ctx.fill();

            // Crina (fios)
            ctx.fillStyle = '#2a1a0a';
            ctx.beginPath();
            ctx.moveTo(sx + 14, sy - 10);
            ctx.lineTo(sx + 24, sy - 24);
            ctx.lineTo(sx + 30, sy - 22);
            ctx.lineTo(sx + 18, sy - 8);
            ctx.closePath();
            ctx.fill();

            // Pernas da frente
            ctx.fillStyle = '#4a2a10';
            ctx.fillRect(sx + 12, sy + 8, 6, 18 + legOff1);
            ctx.fillRect(sx + 22, sy + 8, 6, 18 + legOff2);

            // Cauda (com movimento)
            ctx.strokeStyle = '#2a1a0a';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(sx - 26, sy - 6);
            ctx.quadraticCurveTo(sx - 40, sy - 2 + legOff1, sx - 38, sy + 15);
            ctx.stroke();
        } else {
            // --- DESENHO DE FRENTE/COSTAS ---
            
            // Pernas traseiras (se for de costas)
            if (this.direction === 'up') {
                ctx.fillStyle = '#4a2a10';
                ctx.fillRect(sx - 18, sy + 8, 6, 16);
                ctx.fillRect(sx + 12, sy + 8, 6, 16);
            }

            // Corpo
            ctx.fillStyle = '#8b5a2b';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 20, 24, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Peito/Barriga mais clara
            ctx.fillStyle = '#a8764b';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 14, 18, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cabeça
            ctx.fillStyle = '#6b3f1e';
            ctx.beginPath();
            ctx.arc(sx, sy - 24, 12, 0, Math.PI * 2);
            ctx.fill();
            
            if (this.direction === 'down') {
                // Focinho
                ctx.fillStyle = '#4a2a10';
                ctx.beginPath();
                ctx.arc(sx, sy - 20, 6, 0, Math.PI * 2);
                ctx.fill();
                
                // Olhos
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(sx - 6, sy - 26, 1.5, 0, Math.PI * 2);
                ctx.arc(sx + 6, sy - 26, 1.5, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // De costas (crina cobre a cabeça)
                ctx.fillStyle = '#2a1a0a';
                ctx.beginPath();
                ctx.arc(sx, sy - 24, 12, 0, Math.PI * 2);
                ctx.fill();
            }

            // Pernas da frente (se for de frente)
            ctx.fillStyle = '#4a2a10';
            if (this.direction === 'down') {
                ctx.fillRect(sx - 18, sy + 8, 6, 16);
                ctx.fillRect(sx + 12, sy + 8, 6, 16);
            }

            // Cauda (visível de costas)
            if (this.direction === 'up') {
                ctx.strokeStyle = '#2a1a0a';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(sx, sy + 18);
                ctx.lineTo(sx, sy + 30);
                ctx.stroke();
            }
        }

        // Sela (se estiver montado)
        if (this.isMounted) {
            ctx.fillStyle = '#8b4513';
            if (isSide) {
                ctx.fillRect(sx - 10, sy - 14, 20, 6);
                ctx.fillStyle = '#d4a017';
                ctx.fillRect(sx - 2, sy - 14, 4, 6);
                // Estribo
                ctx.strokeStyle = '#aaa';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(sx, sy + 2);
                ctx.lineTo(sx - 4, sy + 12);
                ctx.stroke();
            } else {
                ctx.fillRect(sx - 12, sy - 10, 24, 6);
                ctx.fillStyle = '#d4a017';
                ctx.fillRect(sx - 2, sy - 10, 4, 6);
            }
        }

        ctx.restore();
    }
}
