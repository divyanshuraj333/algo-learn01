import Welcome from "./Welcome";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const values = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const replay = [
  [0, 8, 4, "23 is smaller. Move low to 5."],
  [5, 8, 6, "38 is larger. Move high to 5."],
  [5, 5, 5, "31 matches! Return index 5 after three checks."],
];
const blank = { turn: 0, hints: 0, history: [] };
function App() {
  const [s, set] = useState(blank),
    [tab, T] = useState("Problem"),
    [rows, R] = useState([{}]),
    [i, I] = useState(0),
    [notes, N] = useState(""),
    [text, X] = useState(""),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [pending, P] = useState(null);
  const log = useRef();
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [s, busy, error]);
  const done = !!s.label,
    play = tab === "Replay",
    dry = tab === "Dry run";
  const row = play
    ? Object.fromEntries(
        ["low", "high", "mid"].map((k, j) => [k, String(replay[i][j])]),
      )
    : dry
      ? rows[i] || {}
      : {};
  function select(t) {
    T(t);
    I(0);
  }
  async function send(input, secret) {
    if (busy || done) return;
    B(true);
    E("");
    P(null);
    try {
      const r = await fetch(
        (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api/turn",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: s.id, turn: s.turn, input, secret }),
        },
      );
      const data = await r.json();
      if (!r.ok) {
        if (data.configure) P(input);
        E(data.error);
        return;
      }
      set(data);
      X("");
    } catch {
      E("Cannot reach the tutor. Check the backend URL and retry.");
    } finally {
      B(false);
    }
  }
  return (
    <>
      <header>
        <strong>✦ AlgoLearn</strong> Binary Search Companion{" "}
        <button
          disabled={busy}
          onClick={() => {
            set(blank);
            select("Problem");
            R([{}]);
            N("");
            X("");
            P(null);
            E("");
          }}
        >
          ↻ Start New Run
        </button>
        <Welcome locked={(s.turn > 0 && !done) || busy} />
      </header>
      <main>
        <aside>
          {[
            "Problem",
            "Dry run",
            "Scratchpad",
            ...(done ? ["Replay"] : []),
          ].map((t, j) => (
            <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
              <big>{["▤", "⇄", "✎", "▷"][j]}</big>
              {t}
            </button>
          ))}
        </aside>
        <section>
          <small>PINNED PROBLEM</small>
          <h1>Array Search: Binary Search</h1>Find <b>31</b> in this sorted
          array.
          <div className="array">
            {values.map((v, j) => (
              <div
                key={v}
                className={
                  +row.mid === j && row.mid !== ""
                    ? "mid"
                    : (row.low && j < +row.low) || (row.high && j > +row.high)
                      ? "dim"
                      : ""
                }
              >
                <strong>{v}</strong>
                {j}
                <small>
                  {["low", "mid", "high"]
                    .filter((k) => row[k] === String(j))
                    .join(" ")}
                </small>
              </div>
            ))}
          </div>
          {tab === "Problem" && (
            <>
              <h2>Explain your search</h2>
              <p>Where do low and high start?</p>
              <p>
                For each check, give the middle index, its value and how the
                boundaries change.
              </p>
              <p>
                Where did you find 31? How many middle values did you inspect?
              </p>
              <button onClick={() => select("Dry run")}>Open dry run →</button>
            </>
          )}
          {tab === "Scratchpad" && (
            <>
              <h2>Scratchpad</h2>
              <textarea
                rows="9"
                placeholder="Try code or jot down your thinking here…"
                value={notes}
                onChange={(e) => N(e.target.value)}
              />
            </>
          )}
          {dry && (
            <>
              <h2>Your trace · Step {i + 1}</h2>Try your own values. Edits here
              use no turns.
              <div className="fields">
                {["low", "mid", "high", "value", "decision"].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      value={row[k] || ""}
                      onChange={(e) =>
                        R(
                          rows.map((r, j) =>
                            j === i ? { ...r, [k]: e.target.value } : r,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
              <button
                onClick={() => {
                  R([{}]);
                  I(0);
                }}
              >
                Clear trace
              </button>{" "}
              <button
                disabled={done}
                onClick={() =>
                  X(
                    rows
                      .map((r) =>
                        Object.entries(r)
                          .map(([k, v]) => k + "=" + v)
                          .join(", "),
                      )
                      .join("\n"),
                  )
                }
              >
                Copy to reply
              </button>
            </>
          )}
          {play && (
            <>
              <h2>Walkthrough · Check {i + 1}</h2>
              <pre>
                mid = floor(({row.low} + {row.high}) / 2) = {row.mid}
                {"\n"}
                <mark>
                  {["low = mid + 1", "high = mid − 1", "return mid"][i]}
                </mark>
              </pre>
              {replay[i][3]}
            </>
          )}
          {(dry || play) && (
            <p>
              <button disabled={!i} onClick={() => I(i - 1)}>
                ← Previous
              </button>{" "}
              <button
                disabled={play && i === 2}
                onClick={() => {
                  if (dry && !rows[i + 1]) R([...rows, {}]);
                  I(i + 1);
                }}
              >
                Next →
              </button>
            </p>
          )}
          <footer>
            {done ? "Complete" : "Practice in progress"} ·{" "}
            {dry || tab === "Scratchpad"
              ? "Private working space until you send a reply"
              : "Indices 0–8"}
          </footer>
        </section>
        <article>
          <nav>
            <h2>Socratic Tutor</h2>
            <span>Turns {s.turn}/3</span>
            <span>Hints {s.hints}/2</span>
          </nav>
          <div className="log" ref={log} aria-live="polite">
            <small>✦ YOUR TUTOR</small>
            <div className="bubble">
              Let’s find 31 together. Explain your search in your own words.
              It’s okay to share an unfinished attempt.
            </div>
            {s.history.map((h, j) => (
              <React.Fragment key={j}>
                <div className="mine">{h.input || "(Empty reply)"}</div>
                <div className="bubble">{h.reply}</div>
              </React.Fragment>
            ))}
            {busy && "Thinking…"}
            {error && <p role="alert">{error}</p>}
            {done && (
              <>
                <h2>{s.label}</h2>
                {s.reason}
                <p>
                  <b>Next step</b> · {s.next}
                </p>
                <button onClick={() => select("Replay")}>
                  Replay search ▷
                </button>
              </>
            )}
          </div>
          {pending !== null ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(pending, e.target.keyInput.value);
              }}
            >
              <label>
                Local Gemini key · held in server memory
                <input required type="password" name="keyInput" />
              </label>
              <button>Save and retry</button>
              <button type="button" onClick={() => P(null)}>
                Cancel
              </button>
            </form>
          ) : (
            !done && (
              <>
                <form
                  className="compose"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(text);
                  }}
                >
                  <textarea
                    aria-label="Your response"
                    placeholder="Type your response here…"
                    value={text}
                    disabled={busy}
                    onChange={(e) => X(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        send(text);
                      }
                    }}
                  />
                  <button disabled={busy} aria-label="Send response">
                    ➤
                  </button>
                </form>
                <div className="actions">
                  <button disabled={busy} onClick={() => send("Show solution")}>
                    Show Solution
                  </button>
                  <button
                    disabled={busy || s.turn >= 2}
                    onClick={() => send("I need a hint")}
                  >
                    Need a Hint?
                  </button>
                </div>
                <footer>
                  Each submission uses a turn. Showing the solution ends this
                  run.
                </footer>
              </>
            )
          )}
        </article>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
