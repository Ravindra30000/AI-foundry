# docs/ux/screens/ — Stitch-generated screens

One folder per screen, named by its UX Bible id. Put the Stitch export here:

```
SCR-01-landing/            index.html  screenshot.png  notes.md
SCR-04-signup/             ...
SCR-15-score-reveal/       ...
SCR-25-workspace/          ...
```

- `index.html` (or the exported React/code) = the visual + layout starting point.
- `screenshot.png` = so the agent (and you) can see the intended result.
- `notes.md` = which `SCR-nn` in `bibles/ux-bible.md` §5 it implements, and any deviations.

The `ui-screens` skill wires these to real data + tokens. The Stitch prompts that generated them live in `bibles/` companion `stitch-prompt-pack.md` if you want to regenerate.
