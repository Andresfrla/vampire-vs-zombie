export class Block {
  x: number;
  y: number;
  x1: number;
  y1: number;
  width: number;
  height: number;
  img: HTMLImageElement;
  loaded: boolean;

  constructor(canvasHeight: number) {
    this.x = 200;
    this.y = 300;
    this.x1 = 700;
    this.y1 = 300;
    this.width = 150;
    this.height = 30;
    this.loaded = false;
    this.img = new Image();
    this.img.src = '/assets/block.png';
    this.img.onload = () => {
      this.loaded = true;
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.loaded) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
      ctx.drawImage(this.img, this.x1, this.y1, this.width, this.height);
    }
  }
}
