# sebaspasker.github.io

My portfolio: a pixel art version of me works through a night in Alicante and explains my projects. Eight languages, six themes and two ways of explaining things.

Live at <https://sebaspasker.github.io/>.

## Run it

Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

There is no build step and there are no dependencies. All the art is drawn in code on canvas.

## Where things are

| File | What it holds |
|---|---|
| `index.html` | All the content, in English |
| `js/words/` | One file per language, same keys. Keys ending in `.s` are the simple explanations |
| `js/prefs.js` | Saved theme, language and reading mode, applied before the first paint |
| `js/themes.js` | The six themes and the function that recolours every scene |
| `js/main.js` | Settings, diagrams, navigation and galleries |
| `js/rig.js` | The character: head, outfits and poses |
| `js/kit.js` | Drawing helpers, light and the scene runner |
| `js/scenes-city.js` | Opening and closing scenes |
| `js/scenes-work.js`, `js/scenes-lab.js` | One working diorama per project, and the road between them |
| `js/scenes-life.js` | Desk, tool bench, jiu-jitsu, mountain and night desk |
| `imgs/` | Real screenshots, company logos and the social card |

To change a text, edit it in `index.html` and in every file of `js/words/`, under the same key.

## Accessibility

The page works without JavaScript, can be used with a keyboard, can stop its animations in the settings and respects the system's reduced motion setting.

## Licence

Code under the [MIT licence](LICENSE). Fonts: [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) and [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next), both under the SIL Open Font License. Company logos belong to their owners.
