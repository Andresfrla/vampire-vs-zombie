export class Vampire {
  width: number = 0;
  height: number = 0;
  width2: number = 0;
  height2: number = 0;
  frameWidth: number = 0;
  frameHeight: number = 0;
  sheetWidth: number = 0;
  sheetHeight: number = 0;
  cols: number = 0;
  rows: number = 0;
  baseHeight: number = 0;
  y: number = 0;
  x: number = 0;
  vx: number = 0;
  vy: number = 0;
  animate: number = 0;
  position: number = 0;
  scale: boolean = false;
  jumpStrength: number = 0;
  hp: number = 0;
  img: HTMLImageElement | null = null;
  img2: HTMLImageElement;
  loaded: boolean = false;
  loaded2: boolean = false;
  canvasHeight: number;
  vampireType: 'male' | 'female';
  animateMax: number = 0;
  spriteSheets: Record<
    'walk' | 'jump',
    {
      config: {
        sheet: string;
        sheetWidth: number;
        sheetHeight: number;
        cols: number;
        rows: number;
      };
      image: HTMLImageElement;
      loaded: boolean;
    }
  >;
  currentSheet: 'walk' | 'jump';

  constructor(canvasHeight: number, vampireType: 'male' | 'female' = 'male') {
    this.canvasHeight = canvasHeight;
    this.vampireType = vampireType;
    const spriteSet =
      vampireType === 'male'
        ? {
            walk: {
              sheet: '/assets/vampireSprite.png',
              sheetWidth: 400,
              sheetHeight: 450,
              cols: 5,
              rows: 4,
              scale: 1.25,
            },
            jump: {
              sheet: '/assets/vampireSprite.png',
              sheetWidth: 400,
              sheetHeight: 450,
              cols: 5,
              rows: 4,
              scale: 1.25,
            },
          }
        : {
            walk: {
              sheet: '/assets/vampireWomanWalk.png',
              sheetWidth: 768,
              sheetHeight: 128,
              cols: 6,
              rows: 1,
              scale: 1.3,
            },
            jump: {
              sheet: '/assets/vampireWomanJump.png',
              sheetWidth: 768,
              sheetHeight: 128,
              cols: 6,
              rows: 1,
              scale: 1.3,
            },
          };

    this.spriteSheets = Object.entries(spriteSet).reduce((acc, [key, config]) => {
      const image = new Image();
      const sheetKey = key as 'walk' | 'jump';
      const state = {
        config,
        image,
        loaded: false,
      };
      image.onload = () => {
        state.loaded = true;
        if (this.currentSheet === sheetKey) {
          this.loaded = true;
        }
      };
      image.src = config.sheet;
      acc[sheetKey] = state;
      return acc;
    }, {} as Vampire['spriteSheets']);

    this.currentSheet = 'walk';
    this.applyDimensions(spriteSet.walk);
    this.y = 150;
    this.x = 200;
    this.vx = 0;
    this.vy = 0;
    this.animate = 0;
    this.position = 0;
    this.scale = false;
    this.jumpStrength = 14;
    this.hp = 3;
    this.loaded = false;
    this.loaded2 = false;
    this.animateMax = this.cols - 1;

    this.img = this.spriteSheets.walk.image;
    if (this.spriteSheets.walk.loaded) {
      this.loaded = true;
    }

    this.img2 = new Image();
    this.img2.src = '/assets/pumpkinPortal.png';
    this.img2.onload = () => {
      this.loaded2 = true;
    };
  }

  private useSheet(sheet: 'walk' | 'jump') {
    if (this.currentSheet === sheet) return;
    this.currentSheet = sheet;
    const sheetState = this.spriteSheets[sheet];
    const { config } = sheetState;
    this.applyDimensions(config);
    this.img = sheetState.image;
    this.loaded = sheetState.loaded;
    this.animate = 0;
  }

  private applyDimensions(config: {
    sheetWidth: number;
    sheetHeight: number;
    cols: number;
    rows: number;
  }) {
    this.sheetWidth = config.sheetWidth;
    this.sheetHeight = config.sheetHeight;
    this.cols = config.cols;
    this.rows = config.rows;
    this.frameWidth = this.sheetWidth / this.cols;
    this.frameHeight = this.sheetHeight / this.rows;
    const targetHeight = this.vampireType === 'male' ? 140 : 140;
    const targetWidth = (this.frameWidth / this.frameHeight) * targetHeight;
    this.width = targetWidth;
    this.height = targetHeight;
    this.width2 = this.width * 1.5;
    this.height2 = this.height * 1.2;
    this.animateMax = this.cols - 1;
  }

  draw(ctx: CanvasRenderingContext2D, gravity: number) {
    if (this.y > this.canvasHeight - this.height) {
      this.y = this.canvasHeight - this.height;
      if (this.currentSheet === 'jump') {
        this.useSheet('walk');
      }
    } else {
      this.vy++;
    }

    if (this.scale && this.loaded2) {
      ctx.drawImage(
        this.img2,
        (this.animate * 640) / 5,
        (this.position * 400) / 4,
        640 / 5,
        400 / 4,
        this.x,
        this.y,
        this.width2,
        this.height2
      );
    } else if (this.loaded) {
      const frameX = this.animate * this.frameWidth;
      const frameY = Math.min(this.position, this.rows - 1) * this.frameHeight;

      // Apply mirror effect for female vampire walking left
      const shouldFlip = this.vampireType === 'female' && this.position === 2;

      if (shouldFlip) {
        ctx.save();
        ctx.translate(this.x + this.width, this.y);
        ctx.scale(-1, 1);
        ctx.drawImage(
          this.img as HTMLImageElement,
          frameX,
          frameY,
          this.frameWidth,
          this.frameHeight,
          0,
          0,
          this.width,
          this.height
        );
        ctx.restore();
      } else {
        ctx.drawImage(
          this.img as HTMLImageElement,
          frameX,
          frameY,
          this.frameWidth,
          this.frameHeight,
          this.x,
          this.y,
          this.width,
          this.height
        );
      }
    }
  }

  moveLeft() {
    this.useSheet('walk');
    this.vx -= 3;
    if (this.vx < -3) {
      this.vx = -3;
    }
    this.position = 2;
    if (this.vx === 0) {
      this.position = 0;
    }
  }

  moveRight() {
    this.useSheet('walk');
    this.vx += 3;
    if (this.vx > 3) {
      this.vx = 3;
    }
    this.position = 1;
    if (this.vx === 0) {
      this.position = 0;
    }
  }

  jump() {
    this.useSheet('jump');
    this.vy = -2 * this.jumpStrength;
    this.position = 3;
  }

  isTouching(obstacle: { x: number; y: number; width: number; height: number }) {
    return (
      this.x < obstacle.x + obstacle.width &&
      this.x + this.width > obstacle.x &&
      this.y < obstacle.y + obstacle.height &&
      this.y + this.height > obstacle.y
    );
  }

  stopMovement() {
    this.vx = 0;
  }
}
