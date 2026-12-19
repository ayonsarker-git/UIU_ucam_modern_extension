# UCAM Modern — Unofficial UIU Portal UI

A clean, responsive **Material Design 3** dashboard overlay for the United International University (UIU) UCAM student portal (`ucam.uiu.ac.bd`).

> **Disclaimer:** This is an independent, student-built unofficial project and is not affiliated with or endorsed by United International University. All native UCAM functionality remains intact via the built-in **Classic UCAM** toggle.

## Features
- **3 Theme Modes:** Light, Dark, and pure pitch-black **OLED** mode.
- **Responsive Layout:** Adapts across Desktop (sidebar), Tablet (navigation rail), and Mobile (bottom nav).
- **Live Data Parsing:** Automatically displays CGPA, credits, current balance, announcements, class routine (with *Today* filter), attendance progress bars, advisor info, and live-synced course history.
- **Quick Search (`Ctrl + K`):** Jump directly to Pre-Advising, Billing, Item-wise Marks, Routine, or COE services.
- **Privacy Mask:** One-click blur for student ID, CGPA, balance, phone, and personal details when sharing your screen.
- **Safe Native Mode:** Sensitive ASP.NET forms (Pre-Advising, Course Requests, Online Payments) open natively with a floating **Modern Dashboard** return button.
## Screenshots

| OLED Mode Dashboard | Light Mode Dashboard |
| :---: | :---: |
| ![OLED Dashboard](screenshots/dashboard-oled.png) | ![Light Dashboard](screenshots/dashboard-light.png) |

| Registration Modules | Finance & Billing |
| :---: | :---: |
| ![Registration](screenshots/registration.png) | ![Finance](screenshots/finance.png) |

## Installation

### Option 1: Microsoft Edge Add-ons (Recommended — 1-Click Install)
1. Open the [UCAM Modern Edge Add-ons page](#) *(link coming soon after store approval)*.
2. Click **Get** → **Add extension**.
3. Log in to [ucam.uiu.ac.bd](https://ucam.uiu.ac.bd) and refresh the Home page.

### Option 2: Manual Install (Chrome, Edge, Brave)
1. Download the latest `ucam-modern-v1.0.0.zip` from the [Releases](https://github.com/ayonsarker-git/UIU_ucam_modern_extension.git/releases) page.
2. Extract the `.zip` file to a permanent folder (e.g., inside `Documents`).
3. Open `chrome://extensions` (or `edge://extensions`) in your browser.
4. Enable **Developer mode** (top-right corner).
5. Click **Load unpacked** and select the extracted folder.
6. Log in to `ucam.uiu.ac.bd` — the modern dashboard loads automatically.

## Privacy & Security
- **100% Local Execution:** Runs entirely inside your browser on `https://ucam.uiu.ac.bd/*`.
- **Zero Data Collection:** Does not collect, store, or transmit credentials, cookies, grades, or personal data to any external server.
- **Open Source:** Every line of code is inspectable in this repository. Read the full [Privacy Policy](PRIVACY.md).

## License
Released under the [MIT License](LICENSE). Built by **Ayon Sharker**.