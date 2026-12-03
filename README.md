# Somnath Kumar · Portfolio

![Somnath Kumar](public/images/portrait.jpg)

React + Vite portfolio for an AI/ML student. Pure white canvas, one ink colour, two signal accents, and live graphics that come straight from the projects.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

## Editing content

All text lives in `src/data/`, and the components just render it.

| File | What it holds |
| --- | --- |
| `profile.js` | name, bio, stats, email, phone, GitHub/LinkedIn, résumé path, nav sections |
| `projects.js` | featured experiments (Manimax, Drone Detection) + "lab notebook" repos |
| `skills.js` | feature-importance weights (0–1) per skill, marquee words |
| `timeline.js` | milestones plotted on the loss curve, off-policy activities |

### Adding your photo

Drop an image at **`public/images/portrait.jpg`** (portrait ratio ~ 3:4). It replaces the generated placeholder automatically. It shows in greyscale and turns to colour on hover.

### Résumé

`public/Somnath_Kumar_CV.pdf` is linked from the hero and the contact section. Replace the file to update it.

## What's on the page

- **Hero:** the name's letters widen toward the cursor (variable `wdth` axis); a Fourier-epicycle machine redraws an "SK" monogram from 140 DFT terms; Manim-style shapes float with parallax.
- **Experiments:** each featured project has a live, interactive visual:
  - Manimax → drag amplitude/frequency sliders on an animated sine scene
  - Drone Detection → a scrolling spectrogram with a Random-Forest-style `P(drone)` meter; press *Fly drone*
- **Skills:** a feature-importance bar chart with category tabs.
- **Training log:** milestones as epochs on a descending loss curve that draws itself as you scroll.
- **Contact:** a string you can "pluck" with the cursor.
- Crosshair cursor with live coordinates, a boot-up loader, Lenis smooth scroll, and `prefers-reduced-motion` support throughout.

Fonts: Anybody (display), Schibsted Grotesk (body), Martian Mono (labels), Newsreader italic (accents).
