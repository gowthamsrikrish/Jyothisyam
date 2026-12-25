# JyotishSutra — Offline Vedic Astrology (Jyotish) Workbench for Android & Web

**JyotishSutra** (`com.jyotishsutra.app`) is an original, clean-room Vedic astrology workbench built with **Capacitor + React + TypeScript + Tailwind CSS**, powered by a pure-TypeScript sidereal astronomical engine (`astronomy-engine`, MIT). It works **100% offline** with no accounts, no ads, and no telemetry.

---

## Live Website & Download Android APK

> **100% Offline PWA · Android 7.0+ (API 24+) · ~4.8 MB · Zero Accounts / Ads**

- **Live Website (GitHub Pages):** [Open JyotishSutra Web App](https://gowthamsrikrish.github.io/Jyothisyam/)
- **Latest Release (recommended):** [Download from GitHub Releases](https://github.com/gowthamsrikrish/Jyothisyam/releases/latest)
- **Direct APK (v4.2):** [Download `JyotishSutra-v4.2-debug.apk`](https://github.com/gowthamsrikrish/Jyothisyam/raw/main/releases/JyotishSutra-v4.2-debug.apk)

### Enable GitHub Pages (one-time setup)
1. Push `main` to GitHub.
2. Open repo **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The [deploy-pages.yml](.github/workflows/deploy-pages.yml) workflow automatically runs `typecheck`, `test`, `vite build`, and deploys to **`https://gowthamsrikrish.github.io/Jyothisyam/`** on every push to `main`.

### Install on Android
1. Tap the download link above on your Android phone.
2. Open the downloaded **`JyotishSutra-v4.2-debug.apk`**.
3. If prompted, enable **Allow from this source** for your browser/Files app.
4. Tap **Install** *(if Play Protect shows an unrecognized developer notice, tap **More details → Install anyway**)*.

---

## Key Features Included

### Dual Mode & Interactive Telugu Agraharam Sky (v4.0)
- **Simple Mode (`గృహస్థ` — Default for Everyone):** Zero-jargon experience with 5 clean tabs — **My Life** (Moon Rashi, Birth Star & lucky name sounds, plain-language Sade Sati + 90y timeline, Guru Bala, Rahu-Ketu focus, Current Life Chapter, and gentle remedies), **Panchang**, **Muhurtham (all 8 AP/TS events)**, **Match (Ponthana)**, and **Guide**.
- **Pandit Mode (`జ్యోతిష` — Astrologer Workbench):** One-tap toggle in the header/settings unlocking all **15 classical Jyotish modules** (`Workbench D1/D9/D7`, `Insights`, `23 Vargas`, `15 Dashas`, `Shadbala/Ashtakavarga`, `Yogas`, `Jaimini`, `Gochar`, `Chakras`, `Varshaphal`, **`Shraddha & Tithi / Masikams / Pitru Paksha`**, `Tools`, etc.).
- **Expanded Muhurthams & Telugu Vratams (v4.2):** **12 Good-Deed Muhurthams** (adding *Borewell Digging*, *Vehicle Pooja*, *Satyanarayana Vratam*, *General Puja*) + integrated yearly **Vratams Calendar** (*Varalakshmi*, *Anantha Padmanabhaswamy*, *Kedareshwara*, *Anaghastami*, *Satyanarayana*, *Karthika Somavaram*, *Mangala Gowri*, *Nagula Chavithi*, *Subrahmanya Shashti*, *Ratha Saptami*, *Vaikuntha Ekadashi*, *Ekadashi*, *Pradosham*, *Sankatahara Chaturthi*).
- **Interactive Animated Telugu Agraharam + Live Sky Banner:** Pure offline vector scene inspired by MayaBazaar folk warmth — tiled terracotta roofs, Dravidian temple gopuram, glowing brass deepam, lotus pond, white Muggu, swaying toranam, **real-time Moon phase** from sidereal Tithi, **Nakshatra constellations**, and **5 sky moods** (`Auto`, `Dawn`, `Noon`, `Dusk`, `Night`) with clickable landmarks & floating glassmorphic mobile dock.

### Core Charts & Birth Details
- **North Indian (Diamond) & South Indian (Fixed-sign grid)** crisp SVG charts
- **3 Label Scripts**: **English**, **Devanagari (`हिन्दी/संस्कृत`)**, and **Telugu (`తెలుగు`)**
- **Warm Parchment & Temple Saffron** light theme + **Cosmic Indigo** dark mode
- **Smart Offline + Online City Atlas**: **2,900+ offline cities** (all 33 Telangana districts, all 26 Andhra Pradesh districts, major pilgrimage & Indian towns, fuzzy spelling & alias matching like *Mahbubnagar/Mahabubnagar/Palamuru/Vizag*) + optional **OpenStreetMap online lookup**, **GPS**, and **nearby city fallback**
- **Birth-Time Rectification bar**: Live step `−1h`, `−10m`, `−1m`, `−10s`, `+10s`, `+1m`, `+10m`, `+1h` with Reset/Save
- **Now (Prashna)** one-tap live chart
- **JHora `.jhd` file import** + full **JSON backup/restore**

### Divisional Charts (Vargas)
- **Shodashavarga (16 classical)** + D5, D6, D8, D11, D72, D81 (Navanavamsha), D108 (Ashtottaramsha) — **23 charts up to D108**
- Study layout (with deities, scaled degrees & Vargottama indicators) and Grid layout
- Selectable D2 Hora (Parashara / Kashinath) and D3 Drekkana (Parashara / Jagannatha) methods

### Dashas (15 Complete Systems)
- **Vimshottari** (120 yrs, MD/AD/PD), **Yogini** (36 yrs), **Ashtottari** (108 yrs), **Chara Dasha** (Jaimini K.N. Rao), **Kalachakra Dasha**
- **v3.0 Additions**: Narayana, Sthira, Chakra, Shasti Hayani, Dwadashottari, Shodashottari, Chaturashiti Sama, Dwisaptati Sama, Nirayana Shoola, Mandook
- Side-by-side **Dasha Comparison** mode

### Four Classical Chakras, Tajaka Varshaphal & Mundane Mode (v3.0)
- **Chakras**: Interactive **Sarvato Bhadra (9×9, 28 Nakshatras incl. Abhijit + Vedha lines)**, **Kota Chakra** (fort zones + Swami/Pala), **Sanghatta Chakra**, and **Kurma Chakra** (9 directions)
- **Tajaka Annual Chart (Varshaphal)**: Exact Solar Return D1/D9, Muntha, Varsheshwara, Panchadhikari, 8 Sahams & Patyayini Dasha
- **Mundane & Eclipses**: Global Solar & Lunar Eclipses, 12 Sidereal Solar Ingresses (Sankrantis), and Ardra Pravesha

### Panchang, Insights, Gochar, Compatibility & Tools
- **Panchang Hub:** Daily Amanta/Purnimanta Panchang (with exact end times, Durmuhurtam, Varjyam, Amrit Kalam, Tarabala/Chandrabala), **Monthly Calendar & Pan-Indian/Telugu Festivals**, **Telugu (AP/TS) Muhurtham Finder** (8 events: Wedding for Bride & Groom with Guru/Ravi Bala, Griha Pravesham, Land/Property, Car/Vehicle, Deliveries with calm medical-first guidance, Namakaranam with 4 Akshara syllables, Annaprashana & Business Opening — exact Lagna windows with Ashtama Shuddhi, Shunya Masas, Guru/Shukra Moudhyami & step-by-step checklists + WhatsApp share), **Choghadiya** (8 Day + 8 Night), **24 Unequal Horas**, and **Live Hindu Ghati / Pal Clock**
- **Insights**: Functional Roles (Yogakaraka/Maraka/Badhaka), Parashari Drishti, Nakshatra Deep Profile & Baby Syllables, calm EN/HI/TE Remedies
- **Gochar (Transits)**: Live/custom transit overlay, Vedha checks, **Double Transit (Saturn+Jupiter)**, **Sade Sati & Dhaiya** (with 90-year timeline), BAV/SAV scores
- **Compatibility**: **1-on-1 Match** (Ashtakoota 36-point Guna Milan, Dashakoota 10 Poruthams with serpentine Rajju & 12-pair Vedha, Mangal Dosha cancellations) + **Match Finder** ranked leaderboard across all saved charts
- **Tools**: Life Events log, **Life Timeline Graph (ages 0–80)**, **Share Summary & Offline AI-Ready JSON Context**, **Chaldean Name Numerology**, **Chart Library Research Mode** (Yoga & Planet-in-House queries + CSV export), 15×15 Ram Shalaka Prashna, Longitude Converter, **Offline A4 PDF Report** (`jsPDF`), **High-Res PNG Chart Export**

---

## Development & Verification

```bash
npm install
npm run dev          # Start local dev server
npm run typecheck    # TypeScript strict check
npm test             # Run Vitest calculation test suite (52/52 passing: 32 core + 20 golden reference)
npm run build        # Build production web bundle into dist/
```

> **v4.3 Accuracy & Golden Reference Dataset:** Added a curated 16-case version-controlled reference dataset ([goldenCharts.json](src/engine/__tests__/goldenCharts.json) & [golden.test.ts](src/engine/__tests__/golden.test.ts)) covering India (incl. 1947-08-15 Independence chart & Kanyakumari), Southern Hemisphere, Western Hemisphere & DST transitions, leap day, near-midnight/near-sunrise births, high-latitude Reykjavik (64.15°N), and polar Tromsø solstices (69.65°N) — establishing an `astronomy-engine` VSOP87/ELP2000 baseline ready for external Swiss Ephemeris / JHora cross-checks alongside v4.3 polar/high-latitude accuracy work.

---

## Building the Android APK (`android/`)

The Capacitor Android project is already scaffolded in `./android/` and synced with `dist/`.

### Option A — Android Studio (Easiest)
1. Install **Android Studio** (includes JDK & Android SDK).
2. Run `npm run cap:sync` after any web change.
3. Open `./android/` in Android Studio (`npx cap open android`).
4. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Option B — One-Command Build via Oracle Linux WSL (Configured)
JDK 21 and the Android SDK (`platforms;android-36`, `build-tools;35.0.0`, `build-tools;36.0.0`) are configured in `OracleLinux_8_7` WSL (`/etc/profile.d/android.sh`). To rebuild after any change:
```bash
npm run build:apk
```
This runs `npm run cap:sync` on Windows, then runs [build_apk_wsl.sh](scripts/build_apk_wsl.sh) inside Oracle Linux WSL (staging into Linux FS for lock-free builds) and outputs the verified APK to:
`releases/JyotishSutra-v3.4-debug.apk`.

### Option C — Native Windows Command Line (Gradle)
If JDK 21+ and Android SDK (`ANDROID_HOME`) are installed on Windows, run:
```bash
npm run cap:sync
cd android
.\gradlew.bat assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Clean-Room & Disclaimer
JyotishSutra is an original clean-room implementation built purely from open astronomical algorithms (`astronomy-engine`) and public-domain classical Jyotish literature. It contains no reverse-engineered code, binaries, branding, or proprietary data from any third-party software. Astrological outputs are intended for study, education, and cultural guidance.
