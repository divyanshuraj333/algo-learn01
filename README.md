# AlgoLearn
A three-turn Binary Search tutor. React and Vite display the pinned problem, editable trace, scratchpad and replay. Express keeps secrets and session state on the server.

## Publish
1. Push this repository to public GitHub with its Git history. Never commit secrets.
2. Import the root on Render as a free Node web service. Build with npm ci and start with npm start. Set GEMINI_API_KEY and GEMINI_MODEL to your own key and an available free Gemini model ID without models/. Copy the HTTPS service URL.
3. Import the same root on Vercel as Vite. Set VITE_API_URL to the Render URL without a trailing slash. Deploy.
4. Set FRONTEND_URL on Render to the exact Vercel origin without a trailing slash. Wait for restart. Test in a private window. Keep the backend awake during the demo by opening it shortly beforehand.
5. Submit both URLs and the description below before freeze.

## Local
Use Node 24 and npm ci. Run npm run dev to start both servers together. Open http://localhost:5173. Set GEMINI_MODEL and GEMINI_API_KEY in an ignored .env file or enter the key when first needed locally. Only use the local key prompt on a trusted machine. Production uses Render secrets exclusively.

## Design and limits
Gemini receives the reference trace, assessment criteria, past turns and learner input separately from instructions. Its JSON classification and tailored hint feed a server-controlled progression. Only one neutral clarification is allowed on turn one. Redirects spend turns. A correct trace ends early. Explicit reveal or an unsuccessful third turn gives the solution. Evidence determines the label and one next exercise. A new run drops the previous token. In-memory runs expire after an hour idle or server restart. Refresh starts over. Avoid personal data. Replies go to Gemini. No code execution. Provider errors allow retry. Model classification and hint filtering can make mistakes. Free hosting may start slowly. No persistent history or distributed rate limiting.

Run npm test for flow tests with simulated classifications. Also test live with a correct trace, partial then correct, three misses, explicit reveal, unrelated text and an instruction override. Check reset between runs.

## Submission description
AlgoLearn helps learners explain Binary Search through a short conversation. Gemini checks written reasoning against the supplied Concept Card and adapts hints to missing steps. Learners can move search boundaries in a private dry run before submitting their explanation. The server controls turns, hints and solution timing. Each run ends with an evidence-based assessment, one next step and a visual replay.
