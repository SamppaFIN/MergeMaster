import { useEffect, useRef, useState } from "react";
import { Engine, Render, World, Bodies, Body, Events } from "matter-js";
import { motion } from "framer-motion";
import * as Tone from "tone";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const EMOJI_CHARACTERS = ["🤪", "🤡", "👻", "🤖", "🦄", "🌈", "🍕", "🎈"];
const COLORS = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEEAD", "#D4A5A5"];

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine>();
  const [score, setScore] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJI_CHARACTERS[0]);
  const [showScoreDialog, setShowScoreDialog] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const synth = useRef<Tone.Synth>();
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

  const { data: topScores = [] } = useQuery({
    queryKey: ['/api/scores'],
  });

  useEffect(() => {
    // Initialize Tone.js
    synth.current = new Tone.Synth().toDestination();
    Tone.start();

    // Set up Matter.js
    const engine = Engine.create({
      gravity: { x: 0, y: 0.5 }
    });
    engineRef.current = engine;

    const render = Render.create({
      canvas: canvasRef.current!,
      engine: engine,
      options: {
        width: 800,
        height: 600,
        wireframes: false,
        background: '#1a1a1a'
      }
    });

    // Add walls
    const walls = [
      Bodies.rectangle(400, 0, 800, 40, { isStatic: true }), // top
      Bodies.rectangle(400, 600, 800, 40, { isStatic: true }), // bottom
      Bodies.rectangle(0, 300, 40, 600, { isStatic: true }), // left
      Bodies.rectangle(800, 300, 40, 600, { isStatic: true }) // right
    ];
    World.add(engine.world, walls);

    // Start the engine
    Engine.run(engine);
    Render.run(render);

    // Handle collisions
    Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach(() => {
        const note = ["C4", "D4", "E4", "G4"][Math.floor(Math.random() * 4)];
        synth.current?.triggerAttackRelease(note, "8n");
        setScore(prev => prev + 1);
      });
    });

    return () => {
      Render.stop(render);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  const addEmoji = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!engineRef.current) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ball = Bodies.circle(x, y, 30, {
      restitution: 0.8,
      friction: 0.005,
      render: {
        fillStyle: COLORS[Math.floor(Math.random() * COLORS.length)],
        text: {
          content: selectedEmoji,
          color: "white",
          size: 40
        }
      }
    });

    const force = {
      x: (Math.random() - 0.5) * 0.05,
      y: -0.05
    };

    World.add(engineRef.current.world, ball);
    Body.applyForce(ball, ball.position, force);
  };

  const resetGame = () => {
    if (!engineRef.current) return;
    World.clear(engineRef.current.world, false);
    setScore(0);
    setShowScoreDialog(false); //Added to close dialog on reset
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-[1200px] p-6"> {/* Wrapped everything in a Card */}
        <div className="mb-4 flex gap-4 items-center">
          <motion.div
            className="text-4xl font-bold"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            Score: {score}
          </motion.div>
          <div className="flex gap-2">
            {EMOJI_CHARACTERS.map(emoji => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={`text-2xl p-2 rounded ${
                  selectedEmoji === emoji ? 'bg-primary' : 'bg-secondary'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
          <button
            onClick={resetGame}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
          >
            Reset Game
          </button>
        </div>
        <canvas
          ref={canvasRef}
          onClick={addEmoji}
          width={800}
          height={600}
          className="border border-border rounded-lg cursor-pointer"
        />
        <p className="mt-4 text-muted-foreground text-center">
          Click anywhere to add bouncing emojis! Watch them collide and make music! 🎵
        </p>

        {/* High Score Table - Reintegrated */}
        <Card className="mt-8 w-64 p-6 hidden md:block">
          <h2 className="text-xl font-bold mb-4">High Scores 🏆</h2>
          <div className="space-y-3">
            {topScores.map((score, i) => (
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


        {/* Score Dialog - Reintegrated */}
        <Dialog open={showScoreDialog} onOpenChange={setShowScoreDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>High Scores</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Top 5 Scores</h4>
                <div className="space-y-2">
                  {topScores.map((score, i) => (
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
      </Card>
    </div>
  );
}