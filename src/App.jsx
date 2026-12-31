
import { useEffect, useRef, useState, useCallback } from "react";
import "./App.css";

const BASE = import.meta.env.BASE_URL;

const messages = [
  {
    symbol: "✦",
    eyebrow: "A LITTLE REMINDER",
    title: "If you're seeing this,",
    highlight: "you truly matter to me.",
    description:
      "Some people become special without even trying. If this little celebration has reached you, I hope you know that you hold a special place in my world.",
    button: "CONTINUE THE MAGIC",
  },
  {
    symbol: "♡",
    eyebrow: "FROM THE HEART",
    title: "Thank you for",
    highlight: "always being there.",
    description:
      "Thank you for your kindness, support, conversations and all those little moments. Sometimes, the smallest gestures leave the biggest impact. I genuinely appreciate you.",
    button: "ONE MORE THING",
  },
  {
    symbol: "✧",
    eyebrow: "A SMALL APOLOGY",
    title: "If I ever made you feel bad,",
    highlight: "I'm truly sorry.",
    description:
      "If anything I said or did ever hurt you, knowingly or unknowingly, please forgive me. I never intended to make your days heavier. I hope we carry only good feelings into this new year.",
    button: "LET'S MAKE A WISH",
  },
  {
    symbol: "☾",
    eyebrow: "MY WISH FOR YOU",
    title: "May this year bring you",
    highlight: "more reasons to smile.",
    description:
      "May you find peace in little things, achieve the goals you've been dreaming of, and always have beautiful people around you. Stay happy, keep shining, and I hope you stay a part of my journey.",
    button: "CATCH THE STARS",
  },
];

const getMotivation = (score) => {
  if (score < 5) return "Every small step brings brighter beginnings.";
  if (score < 10) return "Your courage makes every dream possible.";
  if (score < 15) return "Your dedication turns dreams into reality.";
  return "Your determination creates beautiful victories.";
};

function Fireworks({ active, onRocketLaunch }) {
  const canvasRef = useRef(null);
  const launchCallback = useRef(onRocketLaunch);

  useEffect(() => {
    launchCallback.current = onRocketLaunch;
  }, [onRocketLaunch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId;
    let lastLaunch = 0;
    let rockets = [];
    let particles = [];

    const colors = [
      "#ff4d9d", "#a855f7", "#38bdf8",
      "#facc15", "#fb7185", "#ffffff", "#34d399",
    ];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createRocket = () => {
      const x = width * (0.15 + Math.random() * 0.7);

      rockets.push({
        x,
        y: height + 10,
        targetY: height * (0.15 + Math.random() * 0.4),
        speed: 5 + Math.random() * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        trail: [],
      });

      launchCallback.current?.();
    };

    const explode = (rocket) => {
      for (let i = 0; i < 65 + Math.random() * 55; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 5;

        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.012,
          radius: 1.2 + Math.random() * 2.2,
          color: Math.random() > 0.15
            ? rocket.color
            : colors[Math.floor(Math.random() * colors.length)],
          gravity: 0.035 + Math.random() * 0.025,
        });
      }
    };

    const draw = (timestamp) => {
      ctx.clearRect(0, 0, width, height);

      if (timestamp - lastLaunch > (active ? 700 : 1900)) {
        createRocket();
        lastLaunch = timestamp;
      }

      rockets = rockets.filter((rocket) => {
        rocket.y -= rocket.speed;
        rocket.trail.push({ x: rocket.x, y: rocket.y });

        if (rocket.trail.length > 8) rocket.trail.shift();

        rocket.trail.forEach((point, index) => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 1.5 * (index / 8), 0, Math.PI * 2);
          ctx.fillStyle = rocket.color;
          ctx.globalAlpha = index / 8;
          ctx.fill();
        });

        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 14;
        ctx.shadowColor = rocket.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (rocket.y <= rocket.targetY) {
          explode(rocket);
          return false;
        }

        return true;
      });

      particles = particles.filter((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += particle.gravity;
        particle.vx *= 0.99;
        particle.alpha -= particle.decay;

        ctx.globalAlpha = Math.max(0, particle.alpha);
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 9;
        ctx.shadowColor = particle.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        return particle.alpha > 0;
      });

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="fireworks-canvas" />;
}

function App() {
  const [page, setPage] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  // Game states
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [stars, setStars] = useState([]);
  const [gameOver, setGameOver] = useState(false);

  const starId = useRef(0);
  const starListRef = useRef([]);
  const starTimers = useRef(new Map());

  // Audio references
  const soundOne = useRef(null);
  const soundTwo = useRef(null);
  const backgroundMusic = useRef(null);

  useEffect(() => {
    soundOne.current = new Audio(
      `${BASE}sounds/mixkit-clear-firework-explosions-2994.wav`
    );

    soundTwo.current = new Audio(
      `${BASE}sounds/mixkit-multiple-fireworks-explosions-1689.wav`
    );

    backgroundMusic.current = new Audio(
      `${BASE}music/mixkit-a-happy-child-532.mp3`
    );

    soundOne.current.preload = "auto";
    soundTwo.current.preload = "auto";

    backgroundMusic.current.preload = "auto";
    backgroundMusic.current.loop = true;
    backgroundMusic.current.volume = 0.35;

    return () => {
      soundOne.current?.pause();
      soundTwo.current?.pause();
      backgroundMusic.current?.pause();

      starTimers.current.forEach(clearTimeout);
      starTimers.current.clear();
    };
  }, []);

  const startMusic = useCallback(() => {
    if (!soundOn || !backgroundMusic.current) return;
    backgroundMusic.current.play().catch(() => {});
  }, [soundOn]);

  const playFirework = useCallback(() => {
    if (!soundOn) return;

    const sounds = [soundOne.current, soundTwo.current];
    const selected = sounds[Math.floor(Math.random() * sounds.length)];

    if (!selected) return;

    sounds.forEach((sound) => {
      if (sound && sound !== selected) {
        sound.pause();
        sound.currentTime = 0;
      }
    });

    selected.pause();
    selected.currentTime = 0;
    selected.volume = 0.7;
    selected.play().catch(() => {});
  }, [soundOn]);

  // Reset game whenever game page opens
  useEffect(() => {
    if (page !== 5) return;

    starTimers.current.forEach(clearTimeout);
    starTimers.current.clear();

    starListRef.current = [];
    setStars([]);
    setScore(0);
    setMissed(0);
    setTimeLeft(15);
    setGameOver(false);
  }, [page]);

  // Countdown timer
  useEffect(() => {
    if (page !== 5 || gameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          setGameOver(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [page, gameOver]);

  // Spawn stars and remove each after 1.4 seconds
  useEffect(() => {
    if (page !== 5 || gameOver) return;

    const spawnStar = () => {
      const star = {
        id: starId.current++,
        x: 7 + Math.random() * 86,
        y: 12 + Math.random() * 72,
        rotation: Math.random() * 40 - 20,
      };

      const updated = [...starListRef.current, star];
      starListRef.current = updated;
      setStars(updated);

      const timeout = setTimeout(() => {
        const exists = starListRef.current.some(
          (item) => item.id === star.id
        );

        if (exists) {
          const remaining = starListRef.current.filter(
            (item) => item.id !== star.id
          );

          starListRef.current = remaining;
          setStars(remaining);
          setMissed((previous) => previous + 1);
        }

        starTimers.current.delete(star.id);
      }, 1400);

      starTimers.current.set(star.id, timeout);
    };

    const spawner = setInterval(spawnStar, 650);
    spawnStar();

    return () => {
      clearInterval(spawner);
    };
  }, [page, gameOver]);

  // Clear remaining stars when game finishes
  useEffect(() => {
    if (!gameOver) return;

    const remainingCount = starListRef.current.length;

    setMissed((previous) => previous + remainingCount);
    starListRef.current = [];
    setStars([]);

    starTimers.current.forEach(clearTimeout);
    starTimers.current.clear();
  }, [gameOver]);

  // Catch star
  const catchStar = (id) => {
    if (gameOver) return;

    const exists = starListRef.current.some((star) => star.id === id);
    if (!exists) return;

    const timeout = starTimers.current.get(id);
    if (timeout) clearTimeout(timeout);

    starTimers.current.delete(id);

    const remaining = starListRef.current.filter(
      (star) => star.id !== id
    );

    starListRef.current = remaining;
    setStars(remaining);
    setScore((previous) => previous + 1);
  };

  // Navigate immediately without an artificial waiting delay.
  const goNext = () => {
    startMusic();
    setPage((current) => Math.min(current + 1, 6));
  };

  const goBack = () => {
    setPage((current) => Math.max(current - 1, 0));
  };

  const toggleSound = () => {
    if (soundOn) {
      soundOne.current?.pause();
      soundTwo.current?.pause();
      backgroundMusic.current?.pause();
      setSoundOn(false);
    } else {
      setSoundOn(true);
      backgroundMusic.current?.play().catch(() => {});
    }
  };

  const isWelcome = page === 0;
  const isGame = page === 5;
  const isFinal = page === 6;
  const current = page >= 1 && page <= 4 ? messages[page - 1] : null;

  return (
    <main className="universe">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="background-stars" />

      <Fireworks
        active={isWelcome || isFinal}
        onRocketLaunch={playFirework}
      />

      <header className="top-nav">
        <div className="brand">
          <span className="brand-star">✦</span>
          <span>NEW YEAR UNIVERSE</span>
        </div>

        <button
          className="sound-toggle"
          onClick={toggleSound}
          aria-label={soundOn ? "Mute sound" : "Enable sound"}
        >
          <span>{soundOn ? "♪" : "♫"}</span>
          {soundOn ? "SOUND ON" : "SOUND OFF"}
        </button>
      </header>

      {/* WELCOME PAGE */}
      {isWelcome && (
        <section className="welcome-screen">
          <div className="welcome-content">
            <p className="eyebrow">A NEW BEGINNING AWAITS</p>

            <h1 className="welcome-title">
              <span>HAPPY</span>
              <span className="new-year-text">NEW YEAR</span>
            </h1>

            <div className="year-reveal">
              <span>20</span>
              <span>2</span>
              <span className="digit-window">
                <span className="digit-track">
                  <span>6</span>
                  <span>7</span>
                </span>
              </span>
            </div>

            <p className="welcome-subtitle">
              New hopes. New dreams. New memories.
            </p>

            <button className="magic-button" onClick={goNext}>
              LET THE MAGIC BEGIN <span>✦</span>
            </button>
          </div>
        </section>
      )}

      {/* MESSAGE PAGES */}
      {!isWelcome && !isGame && !isFinal && current && (
        <section className="message-screen">
          <div className="message-content">
            <div className="message-symbol">{current.symbol}</div>

            <p className="eyebrow">{current.eyebrow}</p>

            <h2 className="message-title">
              {current.title}
              <span>{current.highlight}</span>
            </h2>

            <p className="message-description">{current.description}</p>

            <button className="magic-button" onClick={goNext}>
              {current.button} <span>✦</span>
            </button>

            <button className="back-button" onClick={goBack}>
              ← GO BACK
            </button>

            <p className="chapter-count">
              {String(page).padStart(2, "0")} / 04
            </p>
          </div>
        </section>
      )}

      {/* CATCH THE STARS GAME */}
      {isGame && (
        <section className="game-screen">
          <div className="game-heading">
            <p className="eyebrow">A LITTLE NEW YEAR CHALLENGE</p>

            <h2 className="game-title">
              CATCH THE <span>STARS</span>
            </h2>

            <p className="game-subtitle">
              Catch the stars before they disappear!
            </p>

            <div className="game-stats">
              <div className="game-stat">
                <span>SCORE</span>
                <strong>{score}</strong>
              </div>

              <div className="game-stat timer-stat">
                <span>TIME LEFT</span>
                <strong className={timeLeft <= 5 ? "timer-warning" : ""}>
                  {timeLeft}s
                </strong>
              </div>

              <div className="game-stat">
                <span>OUT</span>
                <strong>{missed}</strong>
              </div>
            </div>
          </div>

          <div className={`game-arena ${gameOver ? "game-finished" : ""}`}>
            {!gameOver ? (
              <>
                <div className="game-instruction">
                  QUICK! TAP THE STAR ✨
                </div>

                {stars.map((star) => (
                  <button
                    key={star.id}
                    className="catch-star"
                    style={{
                      left: `${star.x}%`,
                      top: `${star.y}%`,
                      "--star-rotation": `${star.rotation}deg`,
                    }}
                    onClick={() => catchStar(star.id)}
                    aria-label="Catch star"
                  >
                    ⭐
                  </button>
                ))}
              </>
            ) : (
              <div className="game-result">
                <div className="result-star">🌟</div>

                <p className="eyebrow">TIME'S UP!</p>

                <h3 className="result-heading">YOUR STAR SCORE</h3>

                <div className="result-score">
                  {score}
                  <span>STARS CAUGHT</span>
                </div>

                <div className="result-missed">
                  MISSED STARS: {missed}
                </div>

                <p className="motivational-thought">
                  {getMotivation(score)}
                </p>
              </div>
            )}
          </div>

          {/* NEXT BUTTON AFTER THE GAME */}
          {gameOver && (
            <button className="magic-button game-next-button" onClick={goNext}>
              NEXT <span>✦</span>
            </button>
          )}

          {!gameOver && (
            <p className="game-bottom-note">
              Every star is a little wish for you ♡
            </p>
          )}

          <button className="game-back-button" onClick={goBack}>
            ← GO BACK
          </button>
        </section>
      )}

      {/* FINAL NEW YEAR WISH */}
      {isFinal && (
        <section className="final-screen">
          <div className="final-content">
            <p className="eyebrow">A NEW CHAPTER BEGINS</p>

            <div className="final-sparkle">✦</div>

            <h2 className="final-title">
              Once Again,
              <span>Happy New Year!</span>
            </h2>

            <p className="final-description">
              From the bottom of my heart, I wish you a year filled with
              happiness, peace, endless possibilities and countless reasons
              to smile. May every little dream find its way to you.
            </p>

            <div className="final-signature">
              <span> With Love ♡</span>
              <span> Yours, Devanshu ♡</span>
            </div>

            <button
              className="magic-button"
              onClick={() => setPage(0)}
            >
              EXPERIENCE AGAIN <span>✦</span>
            </button>
          </div>
        </section>
      )}

      <footer className="bottom-footer">
        <span>MADE WITH ♡</span>
        <span>FOR SOMEONE SPECIAL</span>
      </footer>
    </main>
  );
}

export default App;
