# Fuel Counter — Official Website & Legal Pages

Official landing page, legal compliance documents (Privacy Policy, Terms of Service), and Google AdMob verification (`app-ads.txt`) for the **Fuel Counter** Android mobile application.

- **Live Website:** [https://fuel.nvos.com.ua/](https://fuel.nvos.com.ua/)
- **Google Play:** [Fuel Counter on Google Play](https://play.google.com/store/apps/details?id=com.nvos.fuelcounter)
- **Privacy Policy:** [https://fuel.nvos.com.ua/privacy-policy.html](https://fuel.nvos.com.ua/privacy-policy.html)
- **Terms of Service:** [https://fuel.nvos.com.ua/terms.html](https://fuel.nvos.com.ua/terms.html)
- **AdMob app-ads.txt:** [https://fuel.nvos.com.ua/app-ads.txt](https://fuel.nvos.com.ua/app-ads.txt)

---

## Google Play Console & AdMob Configuration

- **Website URL:**
  ```text
  https://fuel.nvos.com.ua/
  ```
  *(In Play Console: Store presence ➔ Store settings ➔ Store listing contact details ➔ Website)*

- **Privacy Policy URL:**
  ```text
  https://fuel.nvos.com.ua/privacy-policy.html
  ```
  *(In Play Console: Policy and programs ➔ App content ➔ Privacy policy)*

- **AdMob App-Ads.txt Verification:**
  ```text
  https://fuel.nvos.com.ua/app-ads.txt
  ```
  *(Google AdMob automatically crawls the app-ads.txt file using the developer website specified in the store listing)*

---

## Deployment

The website is deployed automatically via **GitHub Pages** from the root of the `main` branch:
[https://github.com/mechanoid7/fuel-counter-site](https://github.com/mechanoid7/fuel-counter-site)

To publish updates:
```bash
git add .
git commit -m "update site content and legal policies"
git push origin main
```

---

## Translations of the landing page

`index.html` is translated in the browser (`assets/i18n.js`); the legal pages stay English only.

- The English text in the HTML is the source of truth: every text node and `alt` / `aria-label` / `title` / meta description is looked up **by its exact English text** in `assets/i18n/<lang>.js` (`uk`, `de`, `es`, `fr`, `it`, `pl`, `pt`, `tr`, `hi`, `ro`, `nl`, `ja`, `cs`, `sv`, `hu`, `sk`, `fi`, `da`, `nb`). A string without a translation stays English.
- Language order: `?lang=xx` ➔ the choice saved by the header selector (`localStorage` `fc_lang`) ➔ browser languages ➔ English.
- Screenshots are swapped per language: `assets/screenshots/<lang>/<NN_name>.png` (copied from the app repo's `resources/screenshots/<play-lang>/phone/`; `en` uses `en-GB`). Images carry `data-shot="<NN_name>"`.
- **After editing any English text in `index.html`, update the same key in every `assets/i18n/*.js` file**, otherwise that string silently stays English in other languages. Open the page with `?lang=de` and check `fcI18n.missing` in the console to list untranslated strings.
