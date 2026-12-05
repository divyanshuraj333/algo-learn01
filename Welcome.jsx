import React, { useRef, useState, useEffect } from "react";
const questions = [
  [
    "Why does the list need to be sorted?",
    ["So we can rule out one side", "So every value is even"],
    0,
    "Order tells us which side can still contain the target.",
  ],
  [
    "The middle value is too small. Where should we look?",
    ["To the left", "To the right"],
    1,
    "In ascending order, everything to the left is even smaller.",
  ],
  [
    "When have we run out of places to look?",
    ["When low passes high", "After exactly two checks"],
    0,
    "Once low passes high, the remaining range is empty.",
  ],
];
function Panda({ mini = false }) {
  return (
    <div className={mini ? "bear mini" : "bear"} aria-hidden="true">
      <svg viewBox="0 0 120 120" fill="#26241f">
        <ellipse cx="60" cy="111" rx="38" ry="5" opacity=".12" />
        <ellipse cx="60" cy="85" rx="29" ry="26" />
        <ellipse cx="60" cy="90" rx="18" ry="17" fill="white" />
        <circle className="foot" cx="42" cy="104" r="10" />
        <circle className="other" cx="78" cy="104" r="10" />
        <circle cx="29" cy="28" r="16" />
        <circle cx="91" cy="28" r="16" />
        <rect
          x="15"
          y="20"
          width="90"
          height="65"
          rx="33"
          fill="#fffdf7"
          stroke="#26241f"
          strokeWidth="3"
        />
        {[42, 78].map((x) => (
          <g key={x}>
            <ellipse
              cx={x}
              cy="52"
              rx="11"
              ry="14"
              transform={"rotate(" + (x === 42 ? 25 : -25) + " " + x + " 52)"}
            />
            <circle cx={x - 2} cy="49" r="3" fill="white" />
            <ellipse cx={x} cy="68" rx="7" ry="3" fill="#ffb8ae" />
          </g>
        ))}
        <ellipse cx="60" cy="59" rx="4" ry="3" />
        <path
          d="M54 65 Q60 72 66 65"
          stroke="#26241f"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M38 81 Q60 91 82 81"
          stroke="#ffc52d"
          strokeWidth="7"
          fill="none"
        />
      </svg>
    </div>
  );
}
export default function Welcome({ locked }) {
  const ref = useRef(),
    drag = useRef(null),
    [page, F] = useState("hello"),
    [answer, A] = useState(null),
    [motion, M] = useState(true),
    [pos, setPos] = useState(null);
  useEffect(() => {
    if (!sessionStorage.seen) ref.current.showModal();
  }, []);
  function go(p) {
    F(p);
    A(null);
  }
  function close() {
    sessionStorage.seen = "yes";
    ref.current.close();
  }
  function onPointerDown(e) {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: e.clientX - rect.left,
      oy: e.clientY - rect.top,
      w: rect.width,
      h: rect.height,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) {
      d.moved = true;
    }
    if (!d.moved) return;
    const x = Math.max(0, Math.min(window.innerWidth - d.w, e.clientX - d.ox));
    const y = Math.max(0, Math.min(window.innerHeight - d.h, e.clientY - d.oy));
    setPos({ x, y });
  }
  function onPointerUp(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) {
      go("faq");
      ref.current.showModal();
    }
  }
  const q = questions[page];
  return (
    <div className={motion ? "" : "still"}>
      <button
        className={pos ? "buddy floating" : "buddy"}
        aria-label="Ask Pip · help and FAQs"
        title="Click for help · drag to move"
        style={pos ? { transform: `translate(${pos.x}px, ${pos.y}px)` } : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go("faq");
            ref.current.showModal();
          }
        }}
      >
        <Panda mini />
      </button>
      <dialog ref={ref} aria-label="Pip, your practice guide" onCancel={close}>
        <button className="close" aria-label="Close" onClick={close}>
          ×
        </button>
        <Panda />
        {page === "hello" ? (
          <>
            <small>MEET PIP · YOUR PRACTICE GUIDE</small>
            <h1>How well do you know Binary Search?</h1>
            <p>
              Pick a starting point. This won’t affect your score or use a tutor
              turn.
            </p>
            <button onClick={() => go("learn")}>
              🌱 I’m new. Teach me the basics
            </button>
            <button onClick={() => go(0)}>🌿 I know a little. Quiz me</button>
            <button onClick={close}>✨ I’m ready. Start the challenge →</button>
          </>
        ) : page === "learn" ? (
          <>
            <h2>Imagine a sorted row of numbers.</h2>
            <p>
              Check the middle. If it matches, you’re done! If it’s too small,
              keep the right side. If it’s too big, keep the left.
            </p>
            <p>
              Repeat in the smaller range. If nothing remains, the target is
              missing.
            </p>
            <button onClick={() => go(0)}>Try three tiny questions →</button>
          </>
        ) : q ? (
          <>
            <small>WARM-UP · {page + 1} OF 3</small>
            <h2>{q[0]}</h2>
            {q[1].map((v, j) => (
              <button key={v} aria-pressed={answer === j} onClick={() => A(j)}>
                {v}
              </button>
            ))}
            <p role="status">
              {answer !== null &&
                (answer === q[2] ? "Exactly! " + q[3] : "Try again. " + q[3])}
            </p>
            {answer === q[2] && (
              <button onClick={() => (page === 2 ? close() : go(page + 1))}>
                {page === 2
                  ? "Great work! Start the challenge"
                  : "Next question →"}
              </button>
            )}
          </>
        ) : (
          <>
            <h2>Ask Pip</h2>
            {[
              [
                "Does the dry run use a turn?",
                "No. Try your own values and copy your trace into a reply. Only submitting it uses a turn.",
              ],
              [
                "How do hints work?",
                "Asking for help uses a turn. You can receive up to two hints in three turns.",
              ],
              [
                "Can I ask my own question?",
                "Type a Binary Search question in the tutor chat. Each message uses a turn.",
              ],
              [
                "What does Show Solution do?",
                "It ends this run and unlocks the worked example and replay.",
              ],
            ].map(([title, body]) => (
              <details key={title}>
                <summary>{title}</summary>
                {body}
              </details>
            ))}
            {!locked && (
              <button onClick={() => go("hello")}>Visit the warm-up</button>
            )}
          </>
        )}
        <button className="quiet" onClick={close}>
          {page === "faq" ? "Back to practice" : "Skip to challenge"}
        </button>
        <button className="quiet" onClick={() => M(!motion)}>
          {motion ? "Pause motion" : "Resume motion"}
        </button>
      </dialog>
    </div>
  );
}
