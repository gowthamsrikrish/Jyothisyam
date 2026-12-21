# JyotishSutra — Offline Vedic Astrology (Jyotish) Workbench for Android & Web

**JyotishSutra** (`com.jyotishsutra.app`) is an original, clean-room Vedic astrology workbench built with **Capacitor + React + TypeScript + Tailwind CSS**, powered by a pure-TypeScript sidereal astronomical engine (`astronomy-engine`, MIT). It works **100% offline** with no accounts, no ads, and no telemetry.

---

## Download Android APK

> **Requires Android 7.0+ (API 24+) · ~4.7 MB · 100% Offline**

- **Latest Release (recommended):** [Download from GitHub Releases](https://github.com/gowthamsrikrish/Jyothisyam/releases/latest)
- **Direct APK (from `releases/JyotishSutra-v1.0-debug.apk`):** [Download `JyotishSutra-v1.0-debug.apk`](https://github.com/gowthamsrikrish/Jyothisyam/raw/main/releases/JyotishSutra-v1.0-debug.apk)

### Install on Android
1. Tap the download link above on your Android phone.
2. Open the downloaded **`JyotishSutra-v1.0-debug.apk`**.
3. If prompted, enable **Allow from this source** for your browser/Files app.
4. Tap **Install** *(if Play Protect shows an unrecognized developer notice, tap **More details → Install anyway**)*.

---

## Key Features Included

### Core Charts & Birth Details
- **North Indian (Diamond) & South Indian (Fixed-sign grid)** crisp SVG charts
- **3 Label Scripts**: **English**, **Devanagari (`हिन्दी/संस्कृत`)**, and **Telugu (`తెలుగు`)**
- **Warm Parchment & Temple Saffron** light theme + **Cosmic Indigo** dark mode
- **Offline City Atlas**: 2,796 bundled major global & Indian cities (including Tirupati, Vijayawada, Warangal, Varanasi, Ujjain, etc.) with IANA historical timezones
- **Birth-Time Rectification bar**: Live step `−1h`, `−10m`, `−1m`, `−10s`, `+10s`, `+1m`, `+10m`, `+1h` with Reset/Save
- **Now (Prashna)** one-tap live chart
- **JHora `.jhd` file import** + full **JSON backup/restore**

### Divisional Charts (Vargas)
- **Shodashavarga (16 classical)** + D5, D6, D8, D11 (**20 charts up to D60**)
- Study layout (with deities, scaled degrees & Vargottama indicators) and Grid layout
- Selectable D2 Hora (Parashara / Kashinath) and D3 Drekkana (Parashara / Jagannatha) methods

### Dashas (5 Full Systems)
- **Vimshottari** (120 yrs, MD/AD/PD)
- **Yogini** (36 yrs, MD/AD/PD)
- **Ashtottari** (108 yrs, MD/AD/PD, with Paksha applicability indicator)
- **Chara Dasha** (Jaimini sign-based, K.N. Rao method)
- **Kalachakra Dasha** (Savya/Apasavya Navamsha cycle)
- Side-by-side **Dasha Comparison** mode

### Strengths & Special Points
- **Shadbala** (all 6 balas: Sthana, Dig, Kala, Chesta, Naisargika, Drik + Ishta/Kashta Phala + visual ratio bars)
- **Bhava Bala** (all 12 houses with rankings)
- **Vimshopaka Bala** (Shadvarga, Saptavarga, Dashavarga, Shodashavarga)
- **Ashtakavarga** (BAV, Lagna BAV, SAV = 337 exact invariant, Trikona & Ekadhipatya Shodhana, Prastara matrix)
- **Special Lagnas** (HL, GL, BL, Indu, Pranapada), **Upagrahas** (Dhuma–Upaketu, Gulika, Mandi, Kala, Mrityu, Ardhaprahara, Yamaghantaka), **Sphutas** (Bhrigu Bindu, Beeja, Kshetra, Yogi/Avayogi, Trisphuta, Chatusphuta, Panchasphuta, Vivaha, Spouse), **Prarabdha Graha**

### Yogas, Jaimini, Gochar, Compatibility & Tools
- **Classical Yoga Engine** (260+ rules from BPHS, Phaladeepika, Jataka Parijata & Uttara Kalamrita including 144 Bhava-lord placements, Pancha Mahapurusha, Raja, Dhana, Neecha Bhanga, Vipareeta, Parivartana, Nabhasa & Doshas)
- **Jaimini**: 7/8 Chara Karakas, Atmakaraka, Amatyakaraka, Karakamsha/Swamsha, Arudha Padas (AL, A2–A11, UL), Argala/Virodhargala, Rudra & Maheshwara
- **Gochar (Transits)**: Live/custom transit overlay, Vedha checks, Sade Sati & Dhaiya status, BAV/SAV scores, upcoming transit event search
- **Compatibility**: Ashtakoota (36-point Guna Milan with Nadi/Bhakoot cancellations), Dashakoota (10 Poruthams), Mangal Dosha comparison, side-by-side charts
- **Tools**: Life Events log (auto-linked with running Vimshottari Dasha), Interactive 15×15 Ram Shalaka Prashna grid, Longitude Converter, **Offline A4 PDF Report** generator (`jsPDF`), **High-Res PNG Chart Export**

---

## Development & Verification

```bash
npm install
npm run dev          # Start local dev server
npm run typecheck    # TypeScript strict check
npm test             # Run Vitest calculation test suite (12/12 passing)
npm run build        # Build production web bundle into dist/
```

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
`releases/JyotishSutra-v1.0-debug.apk`.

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
