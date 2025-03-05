import type { GameEngine } from "./engine";
import type { GameRenderer } from "./renderer";

export class InputHandler {
  private isDragging = false;
  private draggedItemId: number | null = null;
  private startX = 0;
  private startY = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private engine: GameEngine,
    private renderer: GameRenderer
  ) {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.canvas.addEventListener("mousedown", this.handleStart.bind(this));
    this.canvas.addEventListener("mousemove", this.handleMove.bind(this));
    this.canvas.addEventListener("mouseup", this.handleEnd.bind(this));
    
    this.canvas.addEventListener("touchstart", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleStart(touch);
    });
    
    this.canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleMove(touch);
    });
    
    this.canvas.addEventListener("touchend", (e) => {
      e.preventDefault();
      this.handleEnd();
    });
  }

  private handleStart(e: MouseEvent | Touch) {
    const pos = this.renderer.getCellCoordinates(e.clientX, e.clientY);
    const state = this.engine.getState();
    const item = state.items.find(i => i.x === pos.x && i.y === pos.y);
    
    if (item) {
      this.isDragging = true;
      this.draggedItemId = item.id;
      this.startX = pos.x;
      this.startY = pos.y;
    }
  }

  private handleMove(e: MouseEvent | Touch) {
    if (!this.isDragging) return;
    
    const pos = this.renderer.getCellCoordinates(e.clientX, e.clientY);
    if (pos.x !== this.startX || pos.y !== this.startY) {
      if (this.draggedItemId !== null) {
        this.engine.moveItem(this.draggedItemId, pos.x, pos.y);
      }
    }
  }

  private handleEnd() {
    this.isDragging = false;
    this.draggedItemId = null;
  }
}
