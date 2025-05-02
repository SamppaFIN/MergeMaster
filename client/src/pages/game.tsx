import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GameEngine } from "@/lib/game/engine";
import { GameRenderer } from "@/lib/game/renderer";
import { InputHandler } from "@/lib/game/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

function createAudio(url: string) {
  const audio = new Audio(url);
  audio.volume = 0.3;
  return audio;
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [maxMoves, setMaxMoves] = useState(GameEngine.BASE_MAX_MOVES);
  const [level, setLevel] = useState(1);
  const [showScoreDialog, setShowScoreDialog] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const engineRef = useRef<GameEngine>();
  const rendererRef = useRef<GameRenderer>();
  const inputHandlerRef = useRef<InputHandler>();
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  // Sound effects
  const soundsRef = useRef({
    powerupSpawn: createAudio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=="),
    powerupMerge: createAudio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=="),
    powerupSuccess: createAudio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=="),
    powerupFail: createAudio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA=="),
  });

  const { data: topScores = [] } = useQuery<Array<{id: number, playerName: string, score: number}>>({
    queryKey: ['/api/scores'],
  });

  const queryClient = useQueryClient();
  const submitScore = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/scores', {
        playerName,
        score,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
      setShowScoreDialog(false);
    },
  });

  const resetGame = () => {
    if (engineRef.current) {
      engineRef.current.resetGame();
      setGameOver(false);
      setWon(false);
      setScore(0);
      setMoves(0);
      setShowScoreDialog(false);
      lastTimeRef.current = performance.now();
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
    if (gameOver || won) {
      setShowScoreDialog(true);
    }
  }, [gameOver, won]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine();
    const renderer = new GameRenderer(canvasRef.current);
    const inputHandler = new InputHandler(canvasRef.current, engine, renderer);

    // Set up sound effect callbacks
    engine.onPowerupSpawn = () => soundsRef.current.powerupSpawn.play();
    engine.onPowerupMerge = () => soundsRef.current.powerupMerge.play();
    engine.onPowerupSuccess = () => soundsRef.current.powerupSuccess.play();
    engine.onPowerupFail = () => soundsRef.current.powerupFail.play();

    engineRef.current = engine;
    rendererRef.current = renderer;
    inputHandlerRef.current = inputHandler;
    lastTimeRef.current = performance.now();

    const animate = (time: number) => {
      if (!engineRef.current || !rendererRef.current) return;

      const deltaTime = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      engineRef.current.updateAnimations();
      engineRef.current.updatePowerup(deltaTime);

      const state = engineRef.current.getState();
      rendererRef.current.render(state);
      setScore(state.score);
      setGameOver(state.gameOver);
      setWon(state.won);
      setMoves(state.moves);
      setMaxMoves(state.maxMoves);
      setLevel(state.level);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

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
      <div className="flex gap-4 w-full max-w-[1200px]">
        <Card className="w-full max-w-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-2xl font-bold">Score: {score}</div>
              <div className="text-sm text-muted-foreground">
                Level: {level} | Moves: {moves}/{maxMoves}
              </div>
            </div>
            <div>
              <Button 
                onClick={resetGame} 
                variant="outline"
                className="w-full mb-2"
              >
                Reset Game
              </Button>
              {won && engineRef.current && (
                <Button 
                  onClick={() => {
                    if (engineRef.current) {
                      engineRef.current.nextLevel();
                      setShowScoreDialog(false);
                    }
                  }} 
                  className="w-full"
                  variant="default"
                >
                  Next Level
                </Button>
              )}
            </div>
          </div>
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              className="border border-border rounded-lg touch-none"
            />
          </div>
          {(gameOver || won) && (
            <div className="mt-4 text-xl font-bold text-center text-primary">
              {won
                ? "🎉 You won! You created the ultimate vehicle! 🚛"
                : moves >= GameEngine.MAX_MOVES
                  ? `Game Over! Out of moves. Final score: ${score}`
                  : "Game Over!"
              }
            </div>
          )}
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">Shop</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {GameEngine.SHOP_ITEMS.map((item) => (
                <Button
                  key={item.level}
                  onClick={() => handlePurchase(item.level, item.price)}
                  disabled={score < item.price || gameOver || won}
                  variant="outline"
                  className="p-4 h-auto min-h-[70px] md:min-h-[60px] text-lg touch-manipulation relative"
                  style={{
                    touchAction: 'manipulation',
                    WebkitTapHighlightColor: 'transparent'
                  }}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-3xl md:text-2xl">{item.emoji}</span>
                    <span className="text-sm font-semibold md:font-normal">{item.price} pts</span>
                  </div>
                  {score < item.price && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded">
                      <span className="text-muted-foreground text-sm">Need {item.price - score} more</span>
                    </div>
                  )}
                </Button>
              ))}
            </div>
          </div>
          <div className="mt-4 text-sm text-center text-muted-foreground">
            Drag similar cars together to merge and upgrade them! 🚗 + 🚗 = 🚕
            <br />
            <span className="text-primary">⭐ Special powerup: Make 3 merges in 5 seconds for bonus cars!</span>
          </div>
        </Card>

        {/* High Score Table */}
        <Card className="w-64 p-6 hidden md:block">
          <h2 className="text-xl font-bold mb-4">High Scores 🏆</h2>
          <div className="space-y-3">
            {topScores.map((score: {id: number, playerName: string, score: number}, i: number) => (
              <div
                key={score.id}
                className={`flex justify-between items-center p-2 rounded ${i === 0 ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}
              >
                <div>
                  <span className="font-bold mr-2">{i + 1}.</span>
                  <span className="font-medium">{score.playerName}</span>
                </div>
                <span className="font-mono">{score.score}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog open={showScoreDialog} onOpenChange={setShowScoreDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>High Scores</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Top 5 Scores</h4>
              <div className="space-y-2">
                {topScores.map((score: {id: number, playerName: string, score: number}, i: number) => (
                  <div key={score.id} className="flex justify-between">
                    <span>{i + 1}. {score.playerName}</span>
                    <span>{score.score}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Submit Your Score</h4>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={15}
                />
                <Button
                  onClick={() => submitScore.mutate()}
                  disabled={!playerName || submitScore.isPending}
                >
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}