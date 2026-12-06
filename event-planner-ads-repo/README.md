# event-planner-ads

Remotion template: 1080x1920, 30fps, 12s ads for event planners promoting a free trial.
Ad copy lives in `src/data/monthAds.json` (30 ads, Day 1–30).

## Render on GitHub (no local install)
1. Push this repo to GitHub.
2. Actions tab → **Render ads** → **Run workflow** (set from/to days, e.g. 1 and 1 for a test).
3. When it finishes, open the run and download the **ad-videos** artifact (zip of `ad-XX.mp4`).

## Render locally (Node 18+)
    npm install
    npm run dev                          # Studio preview
    node scripts/render-all.mjs 1 1      # one day -> out/ad-01.mp4
    npm run render:all                   # all 30 -> out/ad-01.mp4 ... ad-30.mp4
