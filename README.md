# CS1377 Final Project: Gamification and Learning
Also accessible via https://cs1377-final-project-study.vercel.app/

This artifact contains the web study app we built and analysis of its results. Participants took a short lesson on the Great Emu War (1932) and were randomly assigned to one of four conditions:

- Control: the study flow with the lesson only - no game features
- Leaderboard: points for correct answers and a leaderboard against simulated competitors
- Quests: participants choose goals (easy, medium, hard difficulty ones) and track progress toward them
- Timed: a time limit on each lesson and 10 seconds per quiz question, with speed bonus points awarded

Every participant follows the same flow: consent form -> background questions -> pre-quiz (7 questions) -> three lesson sections each with a practice quiz -> final quiz (same 7 questions) -> end survey. Game features only appear during the lessons - the quizzes and survey are the same in every condition.

## Structure
- `src/` - the React + TypeScript web app
  - `screens/` - one component per study screen
  - `components/` - shared UI pieces
  - `content/` - lesson text, quiz questions, quest goals and survey items
  - `game/` - the four conditions
  - `study/` - study flow, random assignment, and saving progress to Firestore
- `public/` - lesson images
- `scripts/` - admin scripts: `setup.ts` creates the condition assignment schedule, `export.ts` exports Firestore data to CSV
- `firestore.rules` - database security rules
- `.env.example` - template for the Firebase config
- `graphs/` - analysis
  - `graphs.py` - makes the figures
  - `tests.py` - runs the ANOVA, Kruskal-Wallis and paired t-tests
  - incudes the generated figures used in our writeup
- `data/participants.csv` - exported (anonymous) participant data used in the analysis

## Requirements
- Node.js 20.19+ or 22.12+ (includes npm)
- Python 3 with matplotlib, numpy, pandas and scipy (for the analysis only)
- A Firebase project with Firestore and anonymous sign-in enabled (to run the study with a database)

## Running the website locally
```
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` with your Firebase web config, then open http://localhost:5173. Visiting `/dev` lets you preview every screen.

Before collecting data, run the setup script once with a Firebase service account key:
```
GOOGLE_APPLICATION_CREDENTIALS=path/to/key.json npm run setup
```

To export the collected data to `data/`:
```
GOOGLE_APPLICATION_CREDENTIALS=path/to/key.json npm run export
```

## Running the analysis
```
pip install matplotlib numpy pandas scipy
python graphs/graphs.py
python graphs/tests.py
```

`graphs.py` saves the figures in `graphs/`, and `tests.py` prints the statistical test results.