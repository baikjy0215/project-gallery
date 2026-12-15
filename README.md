# Project gallery

[Open the gallery](https://baikjy0215.github.io/project-gallery/) · [Build and test runs](https://github.com/baikjy0215/project-gallery/actions/workflows/gallery.yml)

Try short, interactive previews of **Also Keen** and **Split Review**, then open either live demo to explore the full app.

The gallery uses synthetic examples. It has no sign-in, analytics, backend or external asset requests.

## Local development

Use Node 22.12+ or 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

For a type-checked production build and a local preview, run

```sh
npm run build
npm run preview
```

Vite writes static files to `dist/`. Relative asset URLs support a repository subpath on GitHub Pages. Serve the build over HTTP. Opening index.html directly from disk won't load its modules.

## Publishing

[The gallery workflow](.github/workflows/gallery.yml) builds and tests pull requests without deploying them. On `main`, it uploads only the tested `dist/` directory and deploys that artifact to GitHub Pages. Only the deployment job has permission to publish. The repository uses GitHub Actions as its Pages source.

## Add a project

Add one object to the array in [src/projects.ts](src/projects.ts). Use a unique title, a short summary, a public demo URL and pairs of headings and paragraphs for the expandable notes. The optional `more` link can point to a public repository or site. Omit `scene` and set `color` to a pale CSS color for a typographic cover without extra assets. The existing scenes are specific to the two products. A new interactive scene needs its own component.

## Motion

- [src/cove.ts](src/cove.ts) uses a generated coastal backdrop, displaced water geometry, a GLSL surface shader and a small sailboat model. The lighting and foam are stylized approximations.
- [src/papers.ts](src/papers.ts) builds the folder and tabs from extruded outlines and bends receipt meshes as they land. The card compares two service descriptions using a scripted example. The actual matching model runs in the linked Split Review app.
- [src/motion.ts](src/motion.ts) loads after the interface. Visible cards share a WebGL renderer. Each copies its last frame to a local canvas. The renderer caps resolution and backs off on slow frames. Hidden tabs and offscreen scenes stop drawing.
- Reduced-motion visitors start with still posters and can opt in. WebGL failure leaves the HTML controls and posters available. Interactions are local and reset on reload.

## Check a change

Run `npm run build` followed by `npm test` with Google Chrome installed. Playwright serves the production build under `/project-gallery/` and exercises the keyboard flow, motion controls and mobile fallback. GitHub Actions runs the same checks on pull requests and pushes to `main`.

For a visual review, use the following checks.

1. Try the gallery at 320, 390, 768, 1024 and 1440 CSS pixels. Check the demo links and the list layout.
2. Use Tab and Enter to accept the invitation, read the sample chat, inspect the flagged service and reset each preview. Open and close the build notes.
3. Pause and resume the scenes. Check the stills with reduced motion enabled and WebGL disabled.
4. Serve the production build in a subdirectory and check that the motion chunk, images and font load under that path.

## Assets

The sky and headland in `public/cove.webp` are original generated artwork. The other WebP files are still frames of the two scenes. The avatars and gallery mark are drawn in SVG. Inter is self-hosted through Fontsource. See [third-party notices](public/notices.txt) for bundled dependency licenses.

## Pointer interaction

Move the pointer near the sailboat to nudge it away. It drifts back as you leave. Hover over the folder to tilt it and raise the nearest tab. While an invoice is open for review its sorting timeline stays still. Passive pointer listeners preserve touch scrolling. Pausing motion disables pointer animation as well.
