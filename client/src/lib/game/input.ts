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
    // Mouse events for desktop
    this.canvas.addEventListener("mousedown", this.handleStart.bind(this));
    window.addEventListener("mousemove", this.handleMove.bind(this));
    window.addEventListener("mouseup", this.handleEnd.bind(this));

    // Touch events for mobile with improved handling
    this.canvas.addEventListener("touchstart", (e) => {
      e.preventDefault(); // Prevent scrolling
      const touch = e.touches[0];
      this.handleStart(touch);
    }, { passive: false });

    window.addEventListener("touchmove", (e) => {
      e.preventDefault(); // Prevent scrolling
      if (this.isDragging && e.touches.length > 0) {
        const touch = e.touches[0];
        this.handleMove(touch);
      }
    }, { passive: false });

    window.addEventListener("touchend", () => {
      this.handleEnd();
    });

    window.addEventListener("touchcancel", () => {
      this.handleEnd();
    });

    // Prevent all default touch actions on canvas
    this.canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('touchend', (e) => e.preventDefault(), { passive: false });

    // Prevent context menu on long press
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // Add a small delay to distinguish between tap and drag on mobile
    this.canvas.addEventListener('touchstart', (e) => {
      // Cancel any click event that might be generated
      e.stopPropagation();
    }, { passive: false });
  }

  private handleStart(e: MouseEvent | Touch) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);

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