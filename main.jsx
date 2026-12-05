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
const initialPred = { low: 0, high: 8, mid: null, phase: "mid", msg: "" };
const quickPrompts = [
  "Help me find mid",
  "Why does the array need to be sorted?",
  "Where do low and high start?",
];
function App() {
  const [s, set] = useState(blank),
    [tab, T] = useState("Problem"),
    [rows, R] = useState([{}]),
    [i, I] = useState(0),
    [notes, N] = useState(""),
    [text, X] = useState(""),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [pending, P] = useState(null),
    [pred, setPred] = useState(initialPred),
    [challengeAns, setChallengeAns] = useState(""),
    [challengeFeedback, setChallengeFeedback] = useState("");
  const log = useRef();
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [s, busy, error, challengeFeedback]);
  const done = !!s.label,
    play = tab === "Replay",
    dry = tab === "Dry run";
  const row = play
    ? Object.fromEntries(
        ["low", "high", "mid"].map((k, j) => [k, String(replay[i][j])]),
      )
    : dry
      ? rows[i] || {}
      : {
          low: String(pred.low),
          high: String(pred.high),
          mid: pred.mid !== null ? String(pred.mid) : "",
        };
  const traceText = rows
    .filter((r) => Object.values(r).some((v) => v && v.trim()))
    .map(
      (r, idx) =>
        `Step ${idx + 1}: ` +
        Object.entries(r)
          .filter(([, v]) => v && v.trim())
          .map(([k, v]) => `${k}=${v}`)
          .join(", "),
    )
    .join("\n");
  function select(t) {
    T(t);
    I(0);
  }
  function answerMid(j) {
    if (pred.phase !== "mid") return;
    if (j < pred.low || j > pred.high) {
      setPred({
        ...pred,
        msg: `Index ${j} is outside the active range ${pred.low}–${pred.high}.`,
      });
      return;
    }
    const expected = Math.floor((pred.low + pred.high) / 2);
    if (j !== expected) {
      setPred({
        ...pred,
        msg: `Not quite — find the middle of ${pred.low} and ${pred.high} (round down).`,
      });
      return;
    }
    if (values[j] === 31) {
      setPred({
        ...pred,
        mid: j,
        phase: "done",
        msg: `Index ${j} holds 31 — target found!`,
      });
      return;
    }
    setPred({ ...pred, mid: j, phase: "half", msg: "" });
  }
  function chooseHalf(side) {
    if (pred.phase !== "half" || pred.mid === null) return;
    const val = values[pred.mid];
    const need = val < 31 ? "right" : "left";
    if (side !== need) {
      setPred({
        ...pred,
        msg:
          val < 31
            ? `${val} is smaller than 31, so 31 cannot be in the left half.`
            : `${val} is larger than 31, so 31 cannot be in the right half.`,
      });
      return;
    }
    const nextLow = need === "right" ? pred.mid + 1 : pred.low;
    const nextHigh = need === "left" ? pred.mid - 1 : pred.high;
    setPred({
      low: nextLow,
      high: nextHigh,
      mid: null,
      phase: "mid",
      msg: "",
    });
  }
  function pickCell(j, v) {
    if (play) {
      const step = replay.findIndex((r) => r[2] === j);
      if (step !== -1) I(step);
      return;
    }
    if (dry) {
      R((prev) => {
        const next = prev.length ? prev : [{}];
        return next.map((r, idx) =>
          idx === i ? { ...r, mid: String(j), value: String(v) } : r,
        );
      });
      return;
    }
    answerMid(j);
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
            setPred(initialPred);
            setChallengeAns("");
            setChallengeFeedback("");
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
              <button
                type="button"
                key={v}
                aria-label={`Index ${j}, value ${v}`}
                title={
                  play
                    ? "Jump to check for this index"
                    : dry
                      ? "Click to set mid and value"
                      : "Click to pick midpoint"
                }
                onClick={() => pickCell(j, v)}
                className={
                  +row.mid === j && row.mid !== ""
                    ? "mid"
                    : (row.low && j < +row.low) || (row.high && j > +row.high)
                      ? "dim"
                      : ""
                }
              >
                <small className="markers">
                  {["low", "mid", "high"]
                    .filter((k) => row[k] === String(j))
                    .map((k) => (
                      <span key={k} className={`tag tag-${k}`}>
                        {k}
                      </span>
                    ))}
                </small>
                <strong>{v}</strong>
                <span className="idx">{j}</span>
              </button>
            ))}
          </div>
          {!dry && !play && (
            <div className="predict">
              {pred.phase === "mid" && (
                <>
                  <p>
                    <b>Predict the next step:</b>{" "}
                    {pred.low === 0 && pred.high === 8
                      ? "Which index would you check first?"
                      : `Range is ${pred.low}–${pred.high}. Which index would you check next?`}
                  </p>
                  <small>Click a cell in the array above to pick mid.</small>
                </>
              )}
              {pred.phase === "half" && (
                <>
                  <p>
                    Index <b>{pred.mid}</b> holds <b>{values[pred.mid]}</b>.
                    Keep the left half or the right half?
                  </p>
                  <div className="predict-actions">
                    <button type="button" onClick={() => chooseHalf("left")}>
                      Keep the left half
                    </button>
                    <button type="button" onClick={() => chooseHalf("right")}>
                      Keep the right half
                    </button>
                  </div>
                </>
              )}
              {pred.phase === "done" && (
                <div className="predict-actions">
                  <span>{pred.msg}</span>
                  <button
                    type="button"
                    onClick={() => setPred(initialPred)}
                  >
                    Reset prediction
                  </button>
                </div>
              )}
              {pred.phase !== "done" && pred.msg && (
                <small className="predict-msg">{pred.msg}</small>
              )}
            </div>
          )}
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
                disabled={busy || done || !traceText}
                onClick={() => send(traceText)}
              >
                Send my dry run to the tutor
              </button>{" "}
              <button
                disabled={done || !traceText}
                onClick={() => X(traceText)}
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
            {s.history.length === 0 && !done && (
              <div className="chips">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={busy}
                    onClick={() => send(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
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
                <div className="challenge">
                  <small>NEXT CHALLENGE · TARGET 20 (NOT IN ARRAY)</small>
                  <p>
                    Suppose we search this same array for <b>20</b>, which is
                    missing. What does <code>low &gt; high</code> tell you?
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const ans = challengeAns.trim();
                      if (!ans) return;
                      const ok =
                        /not (in|found|present)|missing|absent|doesn.?t exist|does not exist|isn.?t (in|there)|empty|no more|exhausted|stop/i.test(
                          ans,
                        );
                      setChallengeFeedback(
                        ok
                          ? "Exactly right! When low > high, the remaining range is empty — 20 is not in the array, so binary search stops."
                          : "Think about the range [low, high]: if low passes high, how many elements are left to check, and what does that mean for 20?",
                      );
                    }}
                  >
                    <input
                      type="text"
                      aria-label="Explain what low > high tells you"
                      placeholder="Explain what low > high means…"
                      value={challengeAns}
                      onChange={(e) => setChallengeAns(e.target.value)}
                    />{" "}
                    <button type="submit">Check</button>
                  </form>
                  {challengeFeedback && <p>{challengeFeedback}</p>}
                </div>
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
