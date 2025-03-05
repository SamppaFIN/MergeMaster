import type { GameState, GameItem } from "./engine";

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cellSize: number;
  private colors = [
    "#FFB7B2", "#BAFFC9", "#BAE1FF", "#FFFFBA",
    "#FFB8E7", "#B4F8C8", "#A0E7E5", "#FFAEBC"
  ];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get canvas context");
    this.ctx = ctx;
    this.cellSize = 0;
    this.resize();
  }

  resize() {
    const size = Math.min(window.innerWidth - 40, 600);
    this.canvas.width = size;
    this.canvas.height = size;
    this.cellSize = size / 6;
  }

  render(state: GameState) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawGrid();
    state.items.forEach(item => this.drawItem(item));
  }

  private drawGrid() {
    this.ctx.strokeStyle = "#ddd";
    this.ctx.lineWidth = 1;

    for (let i = 0; i <= 6; i++) {
      const pos = i * this.cellSize;
      this.ctx.beginPath();
      this.ctx.moveTo(pos, 0);
      this.ctx.lineTo(pos, this.canvas.height);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(0, pos);
      this.ctx.lineTo(this.canvas.width, pos);
      this.ctx.stroke();
    }
  }

  private drawItem(item: GameItem) {
    const x = item.x * this.cellSize;
    const y = item.y * this.cellSize;
    
    this.ctx.fillStyle = this.colors[item.level % this.colors.length];
    this.ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
    
    this.ctx.fillStyle = "#000";
    this.ctx.font = `${this.cellSize / 3}px Arial`;
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(
      String(item.level),
      x + this.cellSize / 2,
      y + this.cellSize / 2
    );
  }

  getCellCoordinates(x: number, y: number): {x: number, y: number} {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    const canvasX = (x - rect.left) * scaleX;
    const canvasY = (y - rect.top) * scaleY;
    
    return {
      x: Math.floor(canvasX / this.cellSize),
      y: Math.floor(canvasY / this.cellSize)
    };
  }
}
