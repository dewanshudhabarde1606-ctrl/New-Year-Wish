
import { useState, useEffect, useRef } from "react";
import "./App.css";

const pages = [
  {
    eyebrow: "A NOTE TO THE YEAR AHEAD",
    title: <>Welcome to a<br /><span>New Beginning.</span></>,
    description:
      "Some beginnings don't need a grand entrance. Sometimes, all it takes is the courage to believe that beautiful things are still ahead.",
    button: "ENTER THE UNIVERSE",
    symbol: "✧",
  },
  {
    eyebrow: "A LITTLE SOMETHING FOR YOU",
    title: <>Out of all the people<br />this year could bring,</>,
    highlight: "I'm glad it brought you.",
    description:
      "Some connections become special without trying. And having you as a part of my world is something I genuinely appreciate.",
    button: "THERE'S MORE",
    symbol: "♡",
  },
  {
    eyebrow: "SOMETHING YOU SHOULD KNOW",
    title: <>You make ordinary<br />moments feel</>,
    highlight: "a little extraordinary.",
    description:
      "You may not always realise it, but your presence has a way of making an ordinary day feel a little brighter.",
    button: "A WISH FOR YOU",
    symbol: "✦",
  },
  {
    eyebrow: "FROM MY HEART TO YOURS",
    title: <>May life surprise you<br />with happiness you</>,
    highlight: "never had to ask for.",
    description:
      "May you find the kind of peace that stays, the kind of people who understand, and the kind of happiness that feels like home.",
    button: "ONE LAST THOUGHT",
    symbol: "☾",
  },
  {
    eyebrow: "FOR EVERYTHING YOU'RE BECOMING",
    title: <>Become everything<br />your younger self</>,
    highlight: "once dreamed of.",
    description:
      "And never forget to enjoy the little moments along the way. You deserve a year that feels as beautiful as the dreams you carry.",
    button: "DISCOVER YOUR SURPRISE",
    symbol: "✧",
  },
];

const makeStar = () => ({
  id: Date.now() + Math.random(),
  x: 9 + Math.random() * 82,
  y: 12 + Math.random() * 72,
});

function App() {
  const [page, setPage] = useState(0);
  const [launching, setLaunching] = useState(false);
  const [gameMode, setGameMode] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(20);
  const [activeStar, setActiveStar] = useState(null);
  const [burst, setBurst] = useState(null);
  const [soundOn, setSoundOn] = useState(true);

  const audioRef = useRef(null);
  const spawnTimeout = useRef(null);

  // Soft celestial bell sound
  const playChime = (type = "next") => {
    if (!soundOn) return;

    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!audioRef.current) {
        audioRef.current = new AudioContext();
      }

      const ctx = audioRef.current;

      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const notes =
        type === "catch"
          ? [880, 1174, 1568]
          : [523, 784];

      notes.forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const start = ctx.currentTime + index * 0.075;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.045, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start(start);
        oscillator.stop(start + 0.7);
      });
    } catch {
      // Audio is optional; the experience works without it.
    }
  };

  // Page transition
  const nextPage = () => {
    if (launching) return;

    playChime("next");
    setLaunching(true);

    setTimeout(() => {
      if (page < pages.length - 1) {
        setPage((p) => p + 1);
      } else {
        setGameMode(true);
        setScore(0);
        setTime(20);
        setGameOver(false);
        setActiveStar(makeStar());
      }

      setLaunching(false);
    }, 850);
  };

  // Game countdown
  useEffect(() => {
    if (!gameMode || gameOver) return;

    if (time <= 0) {
      setGameOver(true);
      setActiveStar(null);
      return;
    }

    const timer = setTimeout(() => {
      setTime((t) => t - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [gameMode, gameOver, time]);

  // One new star appears at a time, quickly
  useEffect(() => {
    if (!gameMode || gameOver) return;

    const interval = setInterval(() => {
      setActiveStar((current) => {
        if (current) return null;
        return makeStar();
      });
    }, 650);

    return () => clearInterval(interval);
  }, [gameMode, gameOver]);

  // Catch a star
  const catchStar = (star) => {
    if (!star || gameOver) return;

    playChime("catch");
    setScore((s) => s + 1);

    setBurst({
      id: Date.now(),
      x: star.x,
      y: star.y,
    });

    setActiveStar(null);

    if (spawnTimeout.current) {
      clearTimeout(spawnTimeout.current);
    }

    spawnTimeout.current = setTimeout(() => {
      setActiveStar(makeStar());
    }, 110);

    setTimeout(() => {
      setBurst(null);
    }, 550);
  };

  const restartGame = () => {
    clearTimeout(spawnTimeout.current);
    setScore(0);
    setTime(20);
    setGameOver(false);
    setActiveStar(makeStar());
    setBurst(null);
  };

  const restartJourney = () => {
    clearTimeout(spawnTimeout.current);
    setPage(0);
    setGameMode(false);
    setGameOver(false);
    setScore(0);
    setTime(20);
    setActiveStar(null);
    setBurst(null);
  };

  const current = pages[page];

  return (
    <main className="universe">
      <div className="nebula nebula-one" />
      <div className="nebula nebula-two" />
      <div className="nebula nebula-three" />

      <div className="star-field">
        {Array.from({ length: 85 }, (_, i) => (
          <span
            key={i}
            className={`star star-${i % 3}`}
            style={{
              left: `${(i * 37 + 11) % 100}%`,
              top: `${(i * 53 + 7) % 100}%`,
              animationDelay: `${(i % 9) * 0.4}s`,
            }}
          />
        ))}
      </div>

      <header className="top-nav">
        <div className="brand">
          <span className="brand-icon">✦</span>
          NEW YEAR <span className="brand-light">UNIVERSE</span>
        </div>

        <button
          className="sound-toggle"
          onClick={() => setSoundOn((v) => !v)}
        >
          {soundOn ? "♫ SOUND ON" : "♫ SOUND OFF"}
        </button>
      </header>

      <section className="experience" key={gameMode ? "game" : page}>
        {!gameMode ? (
          <div className="content">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="eyebrow">
              <span className="eyebrow-star">✧</span>
              {current.eyebrow}
              <span className="eyebrow-star">✧</span>
            </div>

            <div className="symbol">{current.symbol}</div>

            <h1 className="main-title">
              {current.title}
              {current.highlight && (
                <>
                  <br />
                  <span className="highlight">
                    {current.highlight}
                  </span>
                </>
              )}
            </h1>

            <p className="description">{current.description}</p>

            {page === 0 && (
              <div className="year-display">
                <span>20</span>
                <span className="year-glow">27</span>
              </div>
            )}

            <div className="button-area">
              <button
                className="launch-button"
                onClick={nextPage}
                disabled={launching}
              >
                <span className="button-text">{current.button}</span>
                <span className="button-arrow">↗</span>
              </button>
            </div>

            <div className="page-indicator">
              {pages.map((_, index) => (
                <span
                  key={index}
                  className={`page-dot ${
                    index === page ? "active" : ""
                  }`}
                />
              ))}
            </div>

            <p className="page-count">
              CHAPTER {String(page + 1).padStart(2, "0")} / 05
            </p>
          </div>
        ) : (
          <div className="game-container">
            {!gameOver ? (
              <>
                <p className="eyebrow">✧ A MOMENT OF PLAY ✧</p>

                <h1 className="game-title">
                  A little <span>Star Hunt.</span>
                </h1>

                <p className="description">
                  The universe won't wait. Catch the stars
                  before they disappear into the night.
                </p>

                <div className="game-stats">
                  <div className="stat-card">
                    <span>STARS COLLECTED</span>
                    <strong key={score} className="score-pop">
                      {score}
                    </strong>
                  </div>

                  <div className="stat-card">
                    <span>TIME REMAINING</span>
                    <strong className={time <= 5 ? "time-warning" : ""}>
                      00:{String(time).padStart(2, "0")}
                    </strong>
                  </div>
                </div>

                <div className="game-arena">
                  <div className="arena-message">
                    ONE STAR. ONE CHANCE. CATCH IT!
                  </div>

                  {activeStar && (
                    <button
                      key={activeStar.id}
                      className="catch-star"
                      style={{
                        left: `${activeStar.x}%`,
                        top: `${activeStar.y}%`,
                      }}
                      onClick={() => catchStar(activeStar)}
                      aria-label="Catch the star"
                    >
                      ✦
                    </button>
                  )}

                  {burst && (
                    <div
                      key={burst.id}
                      className="star-burst"
                      style={{
                        left: `${burst.x}%`,
                        top: `${burst.y}%`,
                      }}
                    >
                      ✧
                    </div>
                  )}
                </div>

                <p className="game-hint">
                  ✦ Keep your eyes open. The stars move fast. ✦
                </p>
              </>
            ) : (
              <div className="game-result">
                <div className="result-icon">✧</div>
                <p className="eyebrow">YOUR LITTLE UNIVERSE</p>

                <h1 className="game-title">
                  You collected <span>{score} stars.</span>
                </h1>

                <p className="description">
                  Every little star is a reminder:
                  even the smallest moments can shine.
                  <br />
                  Here's wishing you a year full of them.
                </p>

                <button className="launch-button" onClick={restartGame}>
                  <span className="button-text">PLAY AGAIN</span>
                  <span className="button-arrow">↻</span>
                </button>

                <button className="replay-link" onClick={restartJourney}>
                  REVISIT THE JOURNEY
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {launching && (
        <div className="launch-overlay">
          <div className="rocket">🚀</div>
          <div className="explosion">✦</div>
          <div className="explosion explosion-two">✧</div>
        </div>
      )}

      <footer className="bottom-nav">
        <span>MADE OF LITTLE MOMENTS ♡</span>
        <span>2027 · THE BEGINNING</span>
      </footer>
    </main>
  );
}

export default App;
