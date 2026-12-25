# Ilijaš

Website of the Ilijaš estate: 13 homes near Ilijaš, Bosnia and Herzegovina. English at `/`, Arabic (right to left) at `/ar/`.

Online: https://ilijas-homes.netlify.app

| Folder | What it is |
|---|---|
| `site/` | The finished website. Plain files, no server code. This is the folder that goes online. |
| `build/` | The code that writes the pages in `site/`: texts, layout, styles and scripts. |

## See it on your computer

    python -m http.server 8000 --directory site

Then open http://localhost:8000.

## Change something

Texts are in `build/content.py`, styles in `build/css`, scripts in `build/js`. `build/build.py` then writes the pages again.
It also reads files from the 3D project, which is not in this repository, so the pages are rebuilt on the PC that has the 3D project.

Make each change on its own branch and open a pull request into `main`.
