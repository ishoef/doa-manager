# DOA Administration

Course management app for Ad-Dirasah Online Academy (DOA): courses and batches, students, fees and scholarships, payment receipts, certificates, and income and expense accounts.

- Staff sign in to use it; the data is kept on the academy's online server, and Google Drive keeps backups.
- It can be installed on a phone or computer. This repository holds only the app, with no student data.

## How the files are laid out

There is no build step: GitHub Pages serves the files as they are.

- `index.html`: the page itself and the list of scripts, loaded in order.
- `css/app.css` and `fonts/`: the look and the fonts.
- `vendor/`: html2canvas and jsPDF, used for receipts, cards and PDFs.
- `js/assets.js`: logos and pictures used in receipts, certificates and cards.
- `js/app/`: the app, one file per part (fees, receipts, certificates and so on).
  The files share one global scope and run in the order of their numbers.
- `sw.js`: the offline cache. Add any new file to `FILES` and change `CACHE` on every change.

## Tests

    npm install
    npm test

The tests open the app in a simulated browser and check fees, scholarships, discounts,
refunds, receipt and student numbers, attendance, results and certificate rules.
