// ==========================================
// horse.js - Cavalo (v0.5 - Estilo Pixel Art)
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
        if (mounted) this.direction = playerDir;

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

    drawPixel(ctx, x, y, size, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, size, size);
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

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 20, 28, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        const pSize = 3;
        const legOff1 = (this.animFrame === 1 || this.animFrame === 3) ? pSize*1.5 : 0;
        const legOff2 = (this.animFrame === 1 || this.animFrame === 3) ? -pSize*1.5 : 0;

        const isSide = this.direction === 'left' || this.direction === 'right';

        let cBody = '#8b5a2b';
        let cBelly = '#a8764b';
        let cLeg = '#4a2a10';
        let cHair = '#2a1a0a';

        if (isSide) {
            this.drawPixel(ctx, sx - 21, sy + 6, pSize, cLeg);
            this.drawPixel(ctx, sx - 21, sy + 9 + legOff2, pSize, cLeg);
            
            this.drawPixel(ctx, sx - 9, sy + 6, pSize, cLeg);
            this.drawPixel(ctx, sx - 9, sy + 9 + legOff1, pSize, cLeg);

            this.drawPixel(ctx, sx - 18, sy - 9, pSize*12, cBody);
            this.drawPixel(ctx, sx - 18, sy + 6, pSize*12, cBelly);

            this.drawPixel(ctx, sx + 15, sy - 18, pSize*6, cBody);
            this.drawPixel(ctx, sx + 27, sy - 24, pSize*3, cHair);
            this.drawPixel(ctx, sx + 27, sy - 15, pSize*3, cBody);

            this.drawPixel(ctx, sx + 24, sy - 18, pSize, '#000');

            this.drawPixel(ctx, sx + 9, sy + 6, pSize, cLeg);
            this.drawPixel(ctx, sx + 9, sy + 9 + legOff1, pSize, cLeg);
            
            this.drawPixel(ctx, sx + 21, sy + 6, pSize, cLeg);
            this.drawPixel(ctx, sx + 21, sy + 9 + legOff2, pSize, cLeg);

            this.drawPixel(ctx, sx - 24, sy - 9, pSize, cHair);
            this.drawPixel(ctx, sx - 27, sy - 6, pSize, cHair);
            this.drawPixel(ctx, sx - 30, sy + 0 + legOff1, pSize, cHair);

        } else {
            if (this.direction === 'up') {
                this.drawPixel(ctx, sx - 18, sy + 6, pSize, cLeg);
                this.drawPixel(ctx, sx + 15, sy + 6, pSize, cLeg);
            }

            this.drawPixel(ctx, sx - 15, sy - 9, pSize*10, cBody);
            this.drawPixel(ctx, sx - 12, sy - 3, pSize*8, cBelly);

            this.drawPixel(ctx, sx - 6, sy - 24, pSize*4, cBody);
            
            if (this.direction === 'down') {
                this.drawPixel(ctx, sx - 6, sy - 18, pSize*4, cHair);
                this.drawPixel(ctx, sx - 6, sy - 24, pSize, '#000');
                this.drawPixel(ctx, sx + 3, sy - 24, pSize, '#000');
            } else {
                this.drawPixel(ctx, sx - 6, sy - 24, pSize*4, cHair);
                this.drawPixel(ctx, sx - 3, sy + 12, pSize*2, cHair);
            }

            this.drawPixel(ctx, sx - 18, sy + 6, pSize, cLeg);
            this.drawPixel(ctx, sx + 15, sy + 6, pSize, cLeg);
        }

        if (this.isMounted) {
            this.drawPixel(ctx, sx - 9, sy - 12, pSize*6, '#8b4513');
            this.drawPixel(ctx, sx - 3, sy - 12, pSize*2, '#d4a017');
        }

        ctx.restore();
    }
}
