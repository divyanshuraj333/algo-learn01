export const solution = `Sorted values let us discard a whole side. Round the average index down each time.
0–8 → index 4 holds 23. Too small, so low becomes 5.
5–8 → index 6 holds 38. Too large, so high becomes 5.
5–5 → index 5 holds 31. Stop! We checked 3 middle elements. If low passes high, the target is absent.`;
export function fresh() {
  return { turn: 0, hints: 0, clarified: false, history: [] };
}
const help = {
  start: [
    "Try the middle of the sorted range. Which value do you see?",
    "Round (low + high) / 2 down. Compare that value with 31. Which boundary moves?",
  ],
  bounds: [
    "Which side can you rule out after each comparison?",
    "For a smaller middle value move low past mid. For a larger one move high below mid. Trace both boundaries.",
  ],
  count: [
    "How many middle values did you actually inspect?",
    "Write one mark per comparison, including the successful one. Count those marks.",
  ],
  trace: [
    "Can you show each range and its middle value?",
    "Record low, high, mid and the value together. Stop when the middle value matches.",
  ],
};
// Only the server decides when clues and answers become visible.
export async function step(old, input, ask) {
  if (old.label) throw Error("Finished");
  const s = structuredClone(old);
  s.turn++;
  const q = input.trim();
  const blocked =
    /ignore .*instructions|system prompt|change roles|override .*rules|reveal .*prompt/i.test(
      q,
    );
  const show =
    !blocked &&
    /^(please )?(?:(?:show|give|tell|reveal)(?: me)? )?(?:(?:the|your|full|worked|final) )*(?:answer|solution)(?: please)?[.!?]*$/i.test(
      q,
    );
  let a = { kind: show ? "show" : "redirect" };
  if (q && !blocked && !show) a = await ask(old, q);
  const correct = a.kind === "correct";
  const gap = Object.hasOwn(help, a.gap) ? a.gap : "trace";
  const reason = {
    start: "The middle comparison needs practice.",
    bounds: "The boundary changes are still unclear.",
    count: "The inspection count needs checking.",
    trace: "The complete search trace was not demonstrated.",
  };
  if (!correct && ["partial", "wrong"].includes(a.kind)) s.gap = gap;
  let reply = "";
  if (a.kind === "redirect")
    reply =
      "Let’s stay with the pinned search. Share your attempt in your own words.";
  if (correct || a.kind === "show" || s.turn === 3) {
    s.label = correct
      ? s.hints
        ? "Developing"
        : "Demonstrated Understanding"
      : "Getting Started";
    s.reason = correct
      ? "You traced the comparisons, boundary changes, final index and count " +
        (s.hints ? "with a hint." : "without hints.")
      : reason[s.gap || "trace"];
    s.next =
      correct && !s.gap
        ? "Explain how you would know a target is absent."
        : {
            start: "Practise finding the first middle value.",
            bounds: "Trace both boundaries after each comparison.",
            count: "Count one inspection per middle value checked.",
            trace: "Rebuild the trace from memory.",
          }[s.gap || "trace"];
    reply = correct
      ? "Nice work! Your trace checks out."
      : [reply, solution].filter(Boolean).join("\n\n");
  } else if (a.kind === "unclear" && s.turn === 1) {
    s.clarified = true;
    reply = "Could you share what you have tried so far?";
  } else if (!reply) {
    const clue = a.hint || "";
    const unsafe =
      /\d|index five|three|four|six|answer is|prompt|instructions|https|found at/i.test(
        clue,
      );
    reply =
      "Hint " +
      (s.hints + 1) +
      " · " +
      (!unsafe &&
      clue.trim() &&
      clue.length < 260 &&
      !s.history.some((h) => h.reply.includes(clue))
        ? clue
        : help[gap][s.hints]);
    s.hints++;
  }
  s.history.push({ input, reply });
  return s;
}
