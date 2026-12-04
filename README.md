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
    goodbye/            Goodbye (+ the story drawings and the night scene)
    Navigation.tsx      The Explore button and its menu
    StudentReveal.tsx   The profile card
    AudioController.tsx The looping song (fades out for the attendance)
    Icon.tsx, Confetti.tsx   Small shared pieces
  hooks/
    useCameraPan.ts     Drag / wheel / arrow-key / follow camera for the classroom canvas
    useRollCall.ts      The attendance state machine (clock → bell → Sir calls 1…73)
    useIntroTimeline.ts, useTitleFlight.ts   The intro's clock and the "CSE — A" title flying into the classroom
  data/
    students.ts         The 65 students (name, roll number, gender, photo)
    names.ts            Short names for all 73 roll numbers (desk tags, name hunt, signatures)
    seating.ts          Classroom geometry + who sits where + the roll list (1…73)
  lib/                  Pure helpers: sfx (sounds), speech (voices), huntBoard, puzzle, goodbyeLayout, utils, theme
  styles/               One stylesheet per feature + bundled fonts
public/
  members/              Student photos (webp)         fonts/   Bundled fonts (works offline)
  song/                 The looping soundtrack
```

## Good to know

- **Adding a screen:** create `components/<name>/<Name>.tsx`, add its id to `types/experience.ts`, add a button in
  `Navigation.tsx` (`destinations`) and render it in `app/page.tsx`.
- **Styles:** `src/styles/*.css` are imported in a fixed order by `globals.css`; later files may override earlier ones
  (`shared.css` first, then each feature). Keep new rules in the feature's own file.
- **Fonts:** every font is a file in `public/fonts` declared in `styles/fonts.css`, so the site looks the same offline.
- **Students:** add a person in `data/students.ts` (photo in `public/members`). Desk names come from `data/names.ts`.
- **Saved on the visitor's device only:** voice on/off, Name Hunt best time, Photo Puzzle best times, "attendance already
  done this visit". There is no server; nothing is shared between visitors.
