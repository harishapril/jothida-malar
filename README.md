# Jothida Malar · ஜோதிட மலர்

An offline Tamil and English Vedic astrology app for Android: birth chart (Rasi and Navamsa, South Indian style), panchang, Vimshottari dasa, bhukti and antaram with predictions, life-area predictions, yogas and doshas, transits (Guru, Sani and Rahu-Ketu peyarchi, Ezharai Sani), timing windows for marriage, children, career, property, foreign travel and education, year-by-year predictions for the whole life, remedies, 10-porutham marriage matching, and a downloadable PDF or HTML report.

## Windows PC
* **Installer:** run `JothidaMalar-Setup-1.0.0.exe`. It installs for the current user only (no administrator rights needed), adds Desktop and Start-menu shortcuts, and appears in *Apps & features*, where you can uninstall it.
* **Portable (no install):** extract `JothidaMalar-Portable-1.0.0.zip` anywhere, such as a pen drive, and double-click `Start-JothidaMalar.bat`.

Both open the app in its own window using Microsoft Edge (built into Windows 10 and 11) or Google Chrome. If neither is found, the default browser is used. Rebuild the installer with `npm run windows` (needs NSIS's `makensis`).

## Three ways to put it on your phone

### 1. Fastest (no APK): open the single HTML file
1. Copy `JothidaMalar.html` to your phone (WhatsApp it to yourself, Google Drive, or a USB cable).
2. Open it in **Chrome**.
3. Chrome menu (⋮) → **Add to Home screen**.

It works fully offline. Saved horoscopes stay in that browser on that phone.

### 2. Get a real APK built for free on GitHub (no software to install)
1. Create a free account at github.com and click **New repository**. Name it e.g. `jothida-malar` and leave it **Private**.
2. Click **uploading an existing file**. Unzip `jothida-malar-project.zip` on a computer and drag **everything inside the folder** into the page. Click **Commit changes**.
3. If the `.github` folder did not upload (some computers hide folders that start with a dot), click **Add file → Create new file**, type the name `.github/workflows/build-apk.yml`, paste the contents of that file from the zip, and commit.
4. Open the **Actions** tab. The "Build Android APK" job starts by itself and takes about 5–8 minutes. If it does not start, click it and choose **Run workflow**.
5. When it shows a green tick, open the run and download **JothidaMalar-apk** at the bottom. Unzip it to get `app-debug.apk`.
6. Copy `app-debug.apk` to the phone, tap it, and allow **Install unknown apps** when Android asks.

### 3. Android Studio (for developers)
```
npm install
npm run android      # builds the web app and creates or updates the android/ project
npx cap open android # then Build → Build APK(s)
```
This needs Node 20+, JDK 21 and Android Studio.

## Using the app
* On first start, choose the **app language** (menus) and the **prediction language** (the language of the person you are reading for). The prediction language can be switched on every horoscope with one tap.
* **New Jathagam:** enter the name, gender, date of birth and place of birth. Type 3 letters of the place: suggestions appear automatically as "Place, District, State". About 220 towns are built in and work offline; with internet any village is suggested too. You can also type latitude and longitude yourself.
* Tick **I know the time of birth** to enter the time. Without it, the app uses the Moon sign as the lagna (Chandra Lagna) and warns that dasa dates are approximate.
* Tabs: Summary · Charts · Dasa Bhukti · Predictions · Yogas · Transits · Life · Remedies.
* **Life → PDF report** creates a full report of about 40–50 pages for the whole life, in the chosen prediction language, ready to share on WhatsApp.

## How the calculations are done
* Planet positions come from the `astronomy-engine` ephemeris (VSOP87 and ELP). Sidereal positions use the **Lahiri (Chitrapaksha)** ayanamsa, and Rahu and Ketu are mean nodes. Results were checked against Swiss Ephemeris on 60 random charts: planets agree within 10 arcseconds and the lagna within 0.2 arcseconds.
* Historical Indian time zones (Madras time, IST, the wartime +6:30 offset, and others) come from the phone's built-in time-zone database.
* Vimshottari dasa uses 365.25-day years. Panchang gives tithi, nakshatra, yogam, karanam and the weekday counted from sunrise (Tamil practice), plus the Tamil year and month.
* The predictions are rule-based. They follow classical Parashari and Tamil principles: dignity, house placement, lordship, functional benefic and malefic nature, aspects, yogas and doshas, Gochara from the Moon, and Ezharai, Ashtama and Kantaka Sani.

## Please note
Astrology describes tendencies and timing, not certainties, and no method is 100% accurate. Present the predictions as guidance, and refer health, legal and money matters to qualified professionals.

## Project layout
```
src/engine/   astro.js (positions, lagna, panchang, dasa) · predict.js (all predictions) · porutham.js · time.js · consts.js
src/data/     names.js · content.js (prediction texts) · traits.js · places.js — all bilingual [English, Tamil]
src/ui/       app.js · views.js · charts.js · report.js · i18n.js · styles.css
tests/        Swiss-Ephemeris comparison, porutham tests, prediction smoke test (npm test)
windows/      Start-JothidaMalar.bat (portable launcher) · installer.nsi (NSIS installer) · icon
build.mjs     builds www/ (for Android) and dist/JothidaMalar.html (single file)
```

## Online palm reading (optional)
The palmistry screen always offers an offline guided reading. To also offer the online AI reading, deploy the small relay in `worker/` (see `worker/README.md`) and put its address in `src/config.js`. After changing palm options in `src/data/palm.js`, run `npm run worker` to regenerate `worker/palm-worker.js`.
