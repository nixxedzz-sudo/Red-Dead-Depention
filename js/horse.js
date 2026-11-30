// ==========================================
// horse.js - Cavalo (v0.6.1 - Correção de Animação)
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
        this.isMoving = false;
    }

    update(dt, playerMoving, mounted, playerDir) {
        if (mounted) {
            this.direction = playerDir;
            this.isMoving = playerMoving;
        } else {
            this.isMoving = false;
        }

        if (this.isMoving) {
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
        const sx = Math.round(this.x - camX);
        const sy = Math.round(this.y - camY);
        
        ctx.save();

        let flip = 1;
        if (this.direction === 'left') flip = -1;

        ctx.translate(sx, sy);
        ctx.scale(flip, 1);
        ctx.translate(-sx, -sy);

        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 28, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        const legOff1 = (this.animFrame === 1 || this.animFrame === 3) ? 4 : 0;
        const legOff2 = (this.animFrame === 1 || this.animFrame === 3) ? -4 : 0;

        const isSide = this.direction === 'left' || this.direction === 'right';

        let cBody = '#8b5a2b';
        let cBelly = '#a8764b';
        let cLeg = '#4a2a10';
        let cHair = '#2a1a0a';

        if (isSide) {
            // Pernas traseiras (animadas)
            ctx.fillStyle = cLeg;
            ctx.fillRect(sx - 20, sy + 6, 6, 18 + legOff2);
            ctx.fillRect(sx - 8, sy + 6, 6, 18 + legOff1);

            // Corpo
            ctx.fillStyle = cBody;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 24, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = cBelly;
            ctx.beginPath();
            ctx.ellipse(sx, sy + 5, 18, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            // Pescoço
            ctx.fillStyle = cBody;
            ctx.beginPath();
            ctx.moveTo(sx + 14, sy - 8);
            ctx.lineTo(sx + 28, sy - 22);
            ctx.lineTo(sx + 34, sy - 12);
            ctx.lineTo(sx + 18, sy + 6);
            ctx.closePath();
            ctx.fill();

            // Cabeça
            ctx.fillStyle = cBody;
            ctx.beginPath();
            ctx.ellipse(sx + 30, sy - 18, 9, 7, -0.3, 0, Math.PI * 2);
            ctx.fill();
            
            // Focinho
            ctx.fillStyle = cLeg;
            ctx.beginPath();
            ctx.ellipse(sx + 38, sy - 14, 4, 5, -0.3, 0, Math.PI * 2);
            ctx.fill();

            // Olho
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(sx + 30, sy - 21, 1.5, 0, Math.PI * 2);
            ctx.fill();

            // Crina e Topete
            ctx.fillStyle = cHair;
            ctx.beginPath();
            ctx.moveTo(sx + 14, sy - 10);
            ctx.lineTo(sx + 22, sy - 24);
            ctx.lineTo(sx + 28, sy - 22);
            ctx.lineTo(sx + 18, sy - 8);
            ctx.closePath();
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(sx + 26, sy - 26, 4, 0, Math.PI * 2);
            ctx.fill();

            // Pernas dianteiras (animadas)
            ctx.fillStyle = cLeg;
            ctx.fillRect(sx + 10, sy + 6, 6, 18 + legOff1);
            ctx.fillRect(sx + 20, sy + 6, 6, 18 + legOff2);

            // Cauda
            ctx.strokeStyle = cHair;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(sx - 24, sy - 6);
            ctx.quadraticCurveTo(sx - 36, sy - 2 + legOff1, sx - 34, sy + 12);
            ctx.stroke();

        } else {
            // Frente / Costas
            if (this.direction === 'up') {
                ctx.fillStyle = cLeg;
                ctx.fillRect(sx - 16, sy + 6, 6, 16);
                ctx.fillRect(sx + 10, sy + 6, 6, 16);
            }

            // Corpo
            ctx.fillStyle = cBody;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 18, 22, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = cBelly;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 12, 16, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cabeça
            ctx.fillStyle = cBody;
            ctx.beginPath();
            ctx.arc(sx, sy - 22, 10, 0, Math.PI * 2);
            ctx.fill();
            
            if (this.direction === 'down') {
                ctx.fillStyle = cLeg;
                ctx.beginPath();
                ctx.arc(sx, sy - 18, 5, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(sx - 4, sy - 24, 1.5, 0, Math.PI * 2);
                ctx.arc(sx + 4, sy - 24, 1.5, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = cHair;
                ctx.beginPath();
                ctx.arc(sx, sy - 28, 5, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = cHair;
                ctx.beginPath();
                ctx.arc(sx, sy - 22, 10, 0, Math.PI * 2);
                ctx.fill();
            }

            // Pernas
            ctx.fillStyle = cLeg;
            if (this.direction === 'down') {
                ctx.fillRect(sx - 16, sy + 6, 6, 16);
                ctx.fillRect(sx + 10, sy + 6, 6, 16);
            }

            if (this.direction === 'up') {
                ctx.strokeStyle = cHair;
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(sx, sy + 16);
                ctx.lineTo(sx, sy + 26);
                ctx.stroke();
            }
        }

        // Sela
        if (this.isMounted) {
            ctx.fillStyle = '#8b4513';
            if (isSide) {
                ctx.fillRect(sx - 8, sy - 12, 16, 6);
                ctx.fillStyle = '#d4a017';
                ctx.fillRect(sx - 2, sy - 12, 4, 6);
            } else {
                ctx.fillRect(sx - 10, sy - 8, 20, 6);
                ctx.fillStyle = '#d4a017';
                ctx.fillRect(sx - 2, sy - 8, 4, 6);
            }
        }

        ctx.restore();
    }
}
