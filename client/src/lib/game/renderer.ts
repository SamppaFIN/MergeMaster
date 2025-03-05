import type { GameState } from "./types";
import { GameEngine } from "./engine";

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cellSize: number;
  private colors = [
    "#FFE6E6", "#E6FFE6", "#E6E6FF", "#FFFDE6",
    "#FFE6F5", "#E6FFF5", "#E6FEFF", "#FFE6E6"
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

    // Draw powerup if active
    if (state.powerup.active && state.powerup.position) {
      this.drawPowerup(state.powerup.position.x, state.powerup.position.y, state.powerup.timeLeft, state);
    }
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

  private drawPowerup(x: number, y: number, timeLeft: number, state: GameState) {
    const cellX = x * this.cellSize;
    const cellY = y * this.cellSize;
    const centerX = cellX + this.cellSize / 2;
    const centerY = cellY + this.cellSize / 2;

    // Draw outer rotating glow
    const time = Date.now() / 1000;
    const numRays = 8;
    for (let i = 0; i < numRays; i++) {
      const angle = (i / numRays) * Math.PI * 2 + time;
      const gradient = this.ctx.createRadialGradient(
        centerX + Math.cos(angle) * 5,
        centerY + Math.sin(angle) * 5,
        0,
        centerX + Math.cos(angle) * 5,
        centerY + Math.sin(angle) * 5,
        this.cellSize / 2
      );
      gradient.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
      gradient.addColorStop(0.7, 'rgba(255, 140, 0, 0.2)');
      gradient.addColorStop(1, 'rgba(255, 69, 0, 0)');

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, this.cellSize / 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw pulsing inner circle with color transition
    const pulseSize = 0.8 + Math.sin(time * 3) * 0.1;
    const hue = (time * 30) % 360;
    this.ctx.fillStyle = `hsl(${hue}, 80%, 65%)`;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, (this.cellSize / 3) * pulseSize, 0, Math.PI * 2);
    this.ctx.fill();

    // Draw star symbol
    this.ctx.fillStyle = '#fff';
    this.ctx.font = `${this.cellSize * 0.4}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('⭐', centerX, centerY);

    // Draw merge counter and next merge points
    this.ctx.fillStyle = '#fff';
    this.ctx.font = `bold ${this.cellSize * 0.25}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // Show progress
    this.ctx.fillText(
      `${state.powerup.mergeCount}/3 merges`,
      centerX,
      centerY - this.cellSize * 0.4
    );

    // Show next merge points
    const nextPoints = GameEngine.POWERUP_BASE_POINTS * (state.powerup.mergeCount + 1);
    this.ctx.fillText(
      `Next: ${nextPoints}+ pts`,
      centerX,
      centerY + this.cellSize * 0.4
    );

    // Draw timer
    const angle = (timeLeft / 5) * Math.PI * 2;
    this.ctx.beginPath();
    this.ctx.arc(
      centerX,
      centerY,
      this.cellSize / 2 - 2,
      -Math.PI / 2,
      -Math.PI / 2 + angle,
      false
    );
    this.ctx.strokeStyle = `hsla(${hue}, 80%, 75%, 0.8)`;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    // Draw time remaining text
    this.ctx.fillStyle = '#fff';
    this.ctx.font = `bold ${this.cellSize * 0.3}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(
      Math.ceil(timeLeft).toString(),
      centerX,
      centerY + this.cellSize * 0.2
    );
  }

  private drawExplosion(x: number, y: number, progress: number) {
    const centerX = x + this.cellSize / 2;
    const centerY = y + this.cellSize / 2;
    const radius = (this.cellSize / 2) * progress;

    // Draw explosion circles
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = `rgba(255, 200, 0, ${1 - progress})`;
    this.ctx.fill();

    // Draw particles
    const particles = 8;
    for (let i = 0; i < particles; i++) {
      const angle = (i / particles) * Math.PI * 2;
      const particleX = centerX + Math.cos(angle) * radius;
      const particleY = centerY + Math.sin(angle) * radius;

      this.ctx.beginPath();
      this.ctx.arc(particleX, particleY, 4 * (1 - progress), 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 100, 0, ${1 - progress})`;
      this.ctx.fill();
    }
  }

  private drawItem(item: GameItem) {
    const x = item.x * this.cellSize;
    const y = item.y * this.cellSize;

    // Draw cell background
    this.ctx.fillStyle = this.colors[item.level % this.colors.length];
    this.ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);

    // Draw car emoji
    this.ctx.font = `${this.cellSize * 0.6}px Arial`;
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(
      ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚛'][item.level - 1] || '🚗',
      x + this.cellSize / 2,
      y + this.cellSize / 2
    );

    // Draw merge animation if active
    if (item.mergeAnimation) {
      this.drawExplosion(x, y, item.mergeAnimation.progress);
    }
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