// Adapted Input Handler for Chrome Extension
class InputHandler {
  constructor(canvas, engine, renderer) {
    this.canvas = canvas;
    this.engine = engine;
    this.renderer = renderer;
    this.isDragging = false;
    this.draggedItemId = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.lastValidX = 0;
    this.lastValidY = 0;
    
    this.setupEventListeners();
  }

  setupEventListeners() {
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
  }

  handleStart(e) {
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

  handleMove(e) {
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

  handleEnd() {
    this.isDragging = false;
    this.draggedItemId = null;
  }
}