# Jaiswal Trading website

A four-page bilingual (English / Hindi) website for Jaiswal Trading, a furniture showroom at Chintaura Chauraha, Tanda, Ambedkar Nagar, Uttar Pradesh. It is built with plain HTML, CSS and JavaScript, so there is nothing to install or build.

Live site: _add the GitHub Pages link here after publishing_

## Pages

| File | What it is |
|---|---|
| `index.html` | Home: categories, why choose us, craft clips, showroom curtain, three reviews |
| `furniture.html` | Furniture and brands, with a category filter and photo galleries |
| `founder.html` | Our legacy: Mr. Ritesh Jaiswal and the business behind the showroom |
| `contact.html` | Call, WhatsApp, directions and all seven customer reviews |

## Running it on your own computer

Download or clone the project, then double-click `index.html`. Keep the folders (`css`, `js`, `assets`) next to the HTML files, or the styling and images will not load.

The fonts come from Google Fonts, so you need an internet connection to see them as designed.

## How the project is organised

```
index.html, furniture.html, founder.html, contact.html
css/style.css     all the styling, with the colours and fonts as variables at the top
js/i18n.js        every piece of text on the site, in English and Hindi
js/script.js      behaviour: language switch, menu, filter, lightbox, video buttons
assets/           logo, photos and short videos
```

## Changing things

- **A sentence:** find its `data-i18n="key"` in the HTML, then edit that key in `js/i18n.js` (both the `en` and `hi` lines).
- **Phone number:** search for `9936323854` in the HTML files.
- **A photo:** replace the file in `assets/`, keeping the same name.
- **Colours and fonts:** edit the variables in the first block of `css/style.css`.

## Things worth knowing

- The language choice is remembered in the browser and also carried in the address (`?lang=hi`), so it survives moving between pages.
- There is no form. The "callback" is a tap-to-call button plus WhatsApp, so nothing pretends to be sent.
- All prices on the site are starting prices.
- Videos are muted, load only when you scroll to them, and stay still for visitors who have reduced motion turned on.
