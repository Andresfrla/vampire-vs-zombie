export class Background {
  x: number;
  y: number;
  width: number;
  height: number;
  img: HTMLImageElement;
  loaded: boolean;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.x = 0;
    this.y = 0;
    this.width = canvasWidth;
    this.height = canvasHeight;
    this.loaded = false;
    this.img = new Image();
    this.img.src = '/assets/Battleground.png';
    this.img.onload = () => {
      this.loaded = true;
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.loaded) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
  }
}
