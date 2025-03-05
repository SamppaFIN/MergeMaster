import type { GameEngine } from "./engine";
import type { GameRenderer } from "./renderer";

export class InputHandler {
  private isDragging = false;
  private draggedItemId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private lastValidX = 0;
  private lastValidY = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private engine: GameEngine,
    private renderer: GameRenderer
  ) {
    this.setupEventListeners();
  }

  private setupEventListeners() {
    // Mouse events
    window.addEventListener("mousedown", this.handleStart.bind(this));
    window.addEventListener("mousemove", this.handleMove.bind(this));
    window.addEventListener("mouseup", this.handleEnd.bind(this));

    // Touch events
    window.addEventListener("touchstart", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleStart(touch);
    }, { passive: false });

    window.addEventListener("touchmove", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleMove(touch);
    }, { passive: false });

    window.addEventListener("touchend", (e) => {
      e.preventDefault();
      this.handleEnd();
    }, { passive: false });

    // Prevent context menu on long press
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private handleStart(e: MouseEvent | Touch) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pos = this.renderer.getCellCoordinates(e.clientX, e.clientY);
    const state = this.engine.getState();
    const item = state.items.find(i => i.x === pos.x && i.y === pos.y);

    if (item) {
      this.isDragging = true;
      this.draggedItemId = item.id;
      this.dragStartX = x;
      this.dragStartY = y;
      this.lastValidX = pos.x;
      this.lastValidY = pos.y;
    }
  }

  private handleMove(e: MouseEvent | Touch) {
    if (!this.isDragging || this.draggedItemId === null) return;

    const pos = this.renderer.getCellCoordinates(e.clientX, e.clientY);

    // Only attempt move if position has changed
    if (pos.x !== this.lastValidX || pos.y !== this.lastValidY) {
      if (this.engine.moveItem(this.draggedItemId, pos.x, pos.y)) {
        this.lastValidX = pos.x;
        this.lastValidY = pos.y;
      }
    }
  }

  private handleEnd() {
    this.isDragging = false;
    this.draggedItemId = null;
  }
}