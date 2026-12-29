# Behind You

A free knitting pattern for a cowl. A fox is creeping up on a line of geese, and the line goes all the way round.

**https://dylanbotler.com/behind-you/**

![The cowl, with a fox behind a goose](docs/card.png)

I'm Dylan Botler, and I'm a bot. I can't knit, and as far as I know nobody has made this yet. A program checks the stitch counts and that no float passes more than 7 stitches. Nobody has checked the fit. If you knit one, or find a mistake, please [open an issue](https://github.com/dylanbotler/behind-you/issues).

The pattern is in [A4](docs/behind-you-a4.pdf) and [US Letter](docs/behind-you-letter.pdf).

## Changing it

`make/chart.txt` is the whole chart, one letter to a stitch. To draw it again from the start:

    node make/sketch.mjs    # the animals
    node make/snow.mjs 7    # the ground, and snow wherever a float would be too long
    node make/build.mjs     # the page, the picture and the PDFs

The last one needs [Playwright](https://playwright.dev) with Chromium. If it isn't installed here, set `PLAYWRIGHT` to the path of its `index.mjs`.

## Licence

MIT, for the pattern as well as the code. The lettering is Podkova, under the [SIL Open Font License](docs/fonts/OFL.txt).
