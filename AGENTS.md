# Rules for any AI working on barAngel Wonder AI

## Project
- Web app: plain HTML, CSS and JavaScript in the repository root.
- Backend: Flask (`app.py`), served on Vercel through `api/index.py`.
- Data and sign-in: Supabase. Live site: https://barangel-wonder.vercel.app
- `main` is the live website.

## Read first
- `docs/WONDER-CANONICAL-BUILD-PROMPT.md` and `docs/WONDER-MASTER-ARCHITECTURE-RECOVERY.md` hold the product vision. Follow them.
- Where they disagree with the code or the live site, tell the owner before acting.

## Every task
1. Do ONE step from WONDER-AI-PLAN.md, nothing else.
2. Start a new branch from the latest `main`. Never push to `main`.
3. Read the files you will change before editing them.
4. Run `python -m unittest discover -s tests` and `node --check` on changed .js files.
5. Open a pull request. Say what changed, what you tested, and what you did not test.
6. Stop. The owner checks the preview and merges.

## Never
- Never write a key, token or password into any file, commit or chat.
- Never delete a feature, page or test to make an error go away.
- Never say something works unless you ran it.
- Do not add new CSS or JS files when an existing one can be edited.
- Vercel has no lasting memory or background threads: do not keep jobs or user data in Python variables.
