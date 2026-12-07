# The Best Chapter of Our Lives — SRKR CSE‑A, Batch 2023–2027

A cartoon class website: an animated intro, a draggable classroom with every student on a bench, a morning
attendance with voices, a deck of cards, a name hunt, a photo puzzle, a signature wall and a goodbye screen.
Built with Next.js (App Router), React and plain CSS. No backend, nothing to configure.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live

```
src/
  app/
    page.tsx            Picks which screen to show (and hosts the music + menu). Start reading here.
    layout.tsx          Page shell, metadata, font preloads.
    globals.css         Imports the files in src/styles (order matters, see below).
  components/
    landing/            Home: Landing (intro → classroom), IntroScene, Classroom, RollCallHud, TitleFly, SirAvatar
    people/             Our People (the deck of cards)
    hunt/               Name Hunt
    puzzle/             Photo Puzzle (swap + slide modes)
    signature/          Signature Wall (+ the doodles and pen data)
    love/               Love Notes: one person per screen, photo and a warm line zigzagging (messages in data/loveNotes.ts)
    gallery/            Memories: an endless wall of pictures, videos and sticky notes (Gallery, MemoryFrame, GalleryLightbox)
    goodbye/            Goodbye (+ the story drawings and the night scene)
    Navigation.tsx      The Explore button and its menu
    StudentReveal.tsx   The profile card
    AudioController.tsx The looping song (fades out for the attendance)
    SectionProvider.tsx, SectionToggle.tsx   The A | B section: `useSection()` gives every screen its data
    Icon.tsx, Confetti.tsx   Small shared pieces
  hooks/
    useCameraPan.ts     Drag / wheel / arrow-key / follow camera for the classroom canvas
    useWorldPan.ts      The endless drag / wheel / arrow-key camera of the memories wall
    useRollCall.ts      The attendance state machine (clock → bell → Sir calls every roll number)
    useIntroTimeline.ts, useTitleFlight.ts   The intro's clock and the "CSE — A" title flying into the classroom
  data/
    sections/           a.ts and b.ts (everything one section needs), build.ts (benches, roll list, hunt words…), types.ts
    students.ts         Section A's profiles with photos (name, roll number, gender, photo)
    names.ts            Section A's signature names (desk tags, name hunt, signatures)
    gallery.ts          The shape of a picture / video on the memories wall
  lib/                  Pure helpers: sfx (sounds), speech (voices), huntBoard, puzzle, goodbyeLayout, utils, theme
  styles/               One stylesheet per feature + bundled fonts
public/
  members/, members-b/  Student photos (webp) of sections A and B    fonts/   Bundled fonts (works offline)
  gallery/a, gallery/b  Memories: photos p1.webp… and videos v1.mp4… (with v1-poster.webp)
  song/                 The looping soundtrack
```

## Good to know

- **Adding a screen:** create `components/<name>/<Name>.tsx`, add its id to `types/experience.ts`, add a button in
  `Navigation.tsx` (`destinations`) and render it in `app/page.tsx`.
- **Styles:** `src/styles/*.css` are imported in a fixed order by `globals.css`; later files may override earlier ones
  (`shared.css` first, then each feature). Keep new rules in the feature's own file.
- **Fonts:** every font is a file in `public/fonts` declared in `styles/fonts.css`, so the site looks the same offline.
- **Students:** section A: add a person in `data/students.ts` (photo in `public/members`); section B: see below. Only people with a photo sit in the classroom (the others are absent in class but still in Our People).
- **Saved on the visitor's device only:** voice on/off, Name Hunt best time, Photo Puzzle best times, "attendance already
  done this visit". There is no server; nothing is shared between visitors.

## Adding group pictures and videos

Put the file in `public/gallery/a/` (or `b/`): photos as `p1.webp`, `p2.webp`…, videos as H.264 `v1.mp4`… with a still `v1-poster.webp`
(iPhone `.MOV`/`.HEIC` files must be converted first, and videos should be compressed). Then add a line for it in
`src/data/sections/a.ts` (or `b.ts`), with `size: [width, height]` so the frame has the picture's exact shape.

## Sections (A and B)

The A | B switch (next to Explore) rebuilds the whole website from one section's data: `src/data/sections/a.ts` and `b.ts`
(people, roll numbers, short names, gallery). Screens never import people directly; they call `useSection()`.
To add a CSE-B photo, save it as `public/members-b/<roll number>.webp` and add its last two characters to `PHOTO_TAILS` in `b.ts`
(until then a cartoon letter portrait is shown). Share `/?section=b` to open section B directly.

## Offline and install (PWA)

- `npm run build` first runs `scripts/make-pwa.mjs`, which writes `public/sw.js` (the offline worker) with a fresh version and the list of every file in `public/`.
- The first time someone opens the site with internet, the worker keeps a copy of the page, its code, fonts, photos, videos and the song (about 50 MB, downloaded quietly in the background). After that the site opens and plays fully offline, and updates arrive the next time it is opened online.
- Visitors can install it: Android and desktop Chrome/Edge show an **Install App** button in the Explore menu; on iPhone the same button shows the Share → Add to Home Screen steps. Nothing is offered inside the installed app.
- The worker only runs on the production build (not `npm run dev`) and needs `https` (or localhost). The app name, colours and icons are in `src/app/manifest.ts` and `public/icons/`.

## Love Notes

`src/data/loveNotes.ts`: `loveLines` are the kind "best for the future" lines everyone gets; `personalNotes` (by roll number) are the closer friends' own, more loving notes, and `nicknames` are the pet names shown under a name.

## Android app (Capacitor)

The same website, built as plain static files and packed inside an Android app (every photo, video and the song are in the app, so it needs no internet).
`node scripts/build-app.mjs --release` builds the site, copies it into `android/` and makes a signed `app-release.apk` (use `--apk` for a debug one).
Needs Android Studio's SDK and its bundled Java; the signing key is in `android/keystore.properties` (not in git, keep a backup, updates must be signed with the same key).
Changes to the website only reach the app when a new apk is built and shared. Inside the app the phone's back button returns to the classroom first.
