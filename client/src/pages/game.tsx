import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GameEngine } from "@/lib/game/engine";
import { GameRenderer } from "@/lib/game/renderer";
import { InputHandler } from "@/lib/game/input";

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const engineRef = useRef<GameEngine>();
  const rendererRef = useRef<GameRenderer>();
  const inputHandlerRef = useRef<InputHandler>();
  const animationFrameRef = useRef<number>();

  const resetGame = () => {
    if (engineRef.current) {
      engineRef.current.resetGame();
      setGameOver(false);
      setWon(false);
      setScore(0);
    }
  };

  const handlePurchase = (level: number, price: number) => {
    if (engineRef.current && score >= price) {
      if (engineRef.current.purchaseCar(level)) {
        setScore(engineRef.current.getState().score);
      }
    }
  };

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
      setGameOver(state.gameOver);
      setWon(state.won);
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
        <div className="flex justify-between items-center mb-4">
          <div className="text-2xl font-bold">Score: {score}</div>
          <Button onClick={resetGame} variant="outline">
            Reset Game
          </Button>
        </div>
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="border border-border rounded-lg touch-none"
          />
        </div>
        {(gameOver || won) && (
          <div className="mt-4 text-xl font-bold text-center text-primary">
            {won ? "🎉 You won! You created the ultimate vehicle! 🚛" : "Game Over!"}
          </div>
        )}
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-2">Shop</h3>
          <div className="flex gap-2 flex-wrap">
            {GameEngine.SHOP_ITEMS.map((item) => (
              <Button
                key={item.level}
                onClick={() => handlePurchase(item.level, item.price)}
                disabled={score < item.price || gameOver || won}
                variant="outline"
                className="flex-1"
              >
                {item.emoji} ({item.price} pts)
              </Button>
            ))}
          </div>
        </div>
        <div className="mt-4 text-sm text-center text-muted-foreground">
          Drag similar cars together to merge and upgrade them! 🚗 + 🚗 = 🚕
        </div>
      </Card>
    </div>
  );
}