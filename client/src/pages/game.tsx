import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { GameEngine } from "@/lib/game/engine";
import { GameRenderer } from "@/lib/game/renderer";
import { InputHandler } from "@/lib/game/input";

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const engineRef = useRef<GameEngine>();
  const rendererRef = useRef<GameRenderer>();
  const inputHandlerRef = useRef<InputHandler>();
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine();
    const renderer = new GameRenderer(canvasRef.current);
    const inputHandler = new InputHandler(canvasRef.current, engine, renderer);

    engineRef.current = engine;
    rendererRef.current = renderer;
    inputHandlerRef.current = inputHandler;

    const animate = () => {
      if (!engineRef.current || !rendererRef.current) return;

      engineRef.current.updateAnimations();
      const state = engineRef.current.getState();
      rendererRef.current.render(state);
      setScore(state.score);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (rendererRef.current) {
        rendererRef.current.resize();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-6">
        <div className="text-2xl font-bold mb-4 text-center">
          Score: {score}
        </div>
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="border border-border rounded-lg touch-none"
          />
        </div>
        <div className="mt-4 text-sm text-center text-muted-foreground">
          Drag similar cars together to merge and upgrade them! 🚗 + 🚗 = 🚕
        </div>
      </Card>
    </div>
  );
}