# plantavibras.com · v1

The first working version of the new site, built from `../plantavibras.com-mockups/`. It is static: no build step, so any host that serves files over HTTPS can serve it. The live site is unchanged.

## Pages
- `index.html`: home (globe, app, performance, globe, events, team, signup)
- `app.html`: the app, with a screenshot reel and the real app in a phone frame
- `implantacions.html`: the globe and the full event archive
- `performance.html`: "Troba la teva freqüència"
- `privacy.html`: the app's privacy policy (English, the same file as `plantavibrasapp/public/privacy.html`)
- `globus/`: a build of the performance web app (the globe). `app-demo/`: a web build of the app (it always plays the softer monaural beat).

## Change things without touching code
- **Settings** (Play link, signup, where the globe comes from): `assets/config.js`
- **Events**: `data/events.json`. An event with a future `date` becomes the "next" one, with a countdown. Everything else goes to the archive, newest number first. `"wood": true` adds the "● bosc" button.
- **Team**: `data/team.json` (order, names, roles, tags, video, poster, optional `bio`).
- Images go in `assets/img/`, team videos in `assets/vids/`.

## Try it locally
```bash
cd ~/max/plantavibras.com-v1 && python3 -m http.server 8080
```
Then open http://127.0.0.1:8080/. It needs http: opening the files directly won't load the data or the demos.

## Rebuild the globe and the app demo after an app change
```bash
cd ~/max/plantavibrasapp
PERF_BASE=./ npm run perf:build && rm -rf ../plantavibras.com-v1/globus && mv performance/dist ../plantavibras.com-v1/globus
npx vite build --base ./ --outDir ../plantavibras.com-v1/app-demo --emptyOutDir
```
The app asks for its logo at `/logo-mark.svg`, which is why `logo-mark.svg` and the icons also sit at the site root.

## Still to do
- `playUrl` in `assets/config.js` once the Play listing is public.
- `groupEmail` in `assets/config.js` to send signups to the Google Group. Until then they go to the Google Form.
- Spanish, Italian and English versions. Only Catalan for now, so the language switch is hidden.
- New terms of use. The old `terminos.html` isn't linked, because of its joke data clauses (see the audit).
- A Catalan privacy policy.
- In the app: a "globe only" mode without the volume notice first, for visitors from the site.
- Dates and places of events #01–#10, to show them and, later, put them on the globe.
