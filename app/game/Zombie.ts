export class Zombie {
  width: number;
  height: number;
  y: number;
  x: number;
  vx: number;
  vy: number;
  animate: number;
  position: number;
  looking: 'left' | 'right';
  xDirection: number;
  hp: number;
  img: HTMLImageElement;
  imgInverted: HTMLImageElement;
  loaded: boolean;
  loadedInverted: boolean;
  canvasHeight: number;

  constructor(x: number, canvasHeight: number) {
    this.canvasHeight = canvasHeight;
    this.width = 50;
    this.height = 80;
    this.y = 0;
    this.x = x;
    this.vx = 0;
    this.vy = 0;
    this.animate = 0;
    this.position = 0;
    this.looking = Math.random() < 0.5 ? 'left' : 'right';
    this.xDirection = 0.2;
    this.hp = 1;
    this.loaded = false;
    this.loadedInverted = false;

    this.img = new Image();
    this.img.src = '/assets/zombieSprite.png';
    this.img.onload = () => {
      this.loaded = true;
    };

    this.imgInverted = new Image();
    this.imgInverted.src = '/assets/zombieSpriteInverted.png';
    this.imgInverted.onload = () => {
      this.loadedInverted = true;
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.y > this.canvasHeight - this.height) {
      this.y = this.canvasHeight - this.height;
    } else {
      this.vy++;
    }

    if (this.looking === 'left' && this.loadedInverted) {
      ctx.drawImage(
        this.imgInverted,
        (this.animate * 249) / 8,
        (this.position * 128) / 2,
        249 / 8,
        128 / 2,
        this.x,
        this.y,
        this.width,
        this.height
      );
      this.x += this.xDirection;
    } else if (this.loaded) {
      ctx.drawImage(
        this.img,
        (this.animate * 248) / 8,
        (this.position * 128) / 2,
        249 / 8,
        128 / 2,
        this.x,
        this.y,
        this.width,
        this.height
      );
      this.x -= this.xDirection;
    }
    this.y++;
  }

  isTouching(obstacle: { x: number; y: number; width: number; height: number }) {
    return (
      this.x < obstacle.x + obstacle.width &&
      this.x + this.width > obstacle.x &&
      this.y < obstacle.y + obstacle.height &&
      this.y + this.height > obstacle.y
    );
  }
}
