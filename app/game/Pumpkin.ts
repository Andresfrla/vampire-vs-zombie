export class Pumpkin {
  x: number;
  y: number;
  animate: number;
  position: number;
  width: number;
  height: number;
  img: HTMLImageElement;
  loaded: boolean;

  constructor(x: number) {
    this.x = x;
    this.y = 0;
    this.animate = 0;
    this.position = 0;
    this.width = 30;
    this.height = 30;
    this.loaded = false;

    this.img = new Image();
    this.img.src = '/assets/PumpkinSprite.png';
    this.img.onload = () => {
      this.loaded = true;
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.y++;
    if (this.loaded) {
      ctx.drawImage(
        this.img,
        (this.animate * 124) / 8,
        this.position * 16,
        124 / 8,
        16,
        this.x,
        this.y,
        this.width,
        this.height
      );
    }
  }
}
