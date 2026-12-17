# Prototype verification — 16 December 2026

## Automated checks performed

- All 13 application JavaScript files and `sw.js`: Node.js syntax checks passed.
- `gamification.js` SHA-256 equals the original integrated ZIP: `386cca9bed0d6547a9456ef9fd6e226800e2ab6b028365c3d2d52765ef66e578`. Rules were not changed.
- Chromium DOM interaction test: passed all cases below without uncaught page errors.

| Test | Result |
|---|---|
| Fresh session opens sign-in | PASS |
| Admin login and Analytics page | PASS |
| Quick Guide Egypt selection and reconstructed page with saved selection | PASS |
| Arabic heading translation and RTL; restore English/LTR | PASS |
| Instructor creates fictional lesson, adds/removes question and submits | PASS |
| Admin approves it; reconstructed page retains publication | PASS |
| Learner sees publication, takes quiz, progress reflects saved result | PASS — existing provisional rewards |
| Learner denied Admin Analytics route | PASS — client-side demonstration |
| Mock scenario, selected answer, feedback and saved checkpoint | PASS |
| Learner Progress layout at 390px viewport without horizontal page overflow | PASS |
| Instructor class report reflects learner result; assign a lesson | PASS |
| Instructor revises published lesson; status changes to Draft | PASS |
| Unpublished revision no longer appears in learner library | PASS |

## Test environment limitation

The container blocks direct file and localhost URL navigation in Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`). Tests therefore loaded the actual HTML, JS and CSS inline, with a simulated localStorage object. Reconstructing the document with the saved object verifies persistence logic, not browser-native storage or service-worker installation. No claim is made that direct file opening or offline service-worker caching was tested here. Real Chrome/Edge reloads, mobile devices and complete accessibility/performance testing are still required. The test harness uses isolated fictional data and does not ship its stored state in the ZIP.

## Manual acceptance test for the team

1. Extract the whole ZIP. Open `index.html` or use VS Code Live Server; keep the same browser/origin throughout.
2. Sign in as Instructor, create a fictional lesson, save a draft, submit for review.
3. Admin requests changes with a note. Instructor edits, resubmits. Admin approves. Refresh and verify the Published tab and Analytics counts.
4. Learner checks the library: published item appears; drafts and returned items do not. Complete quiz and check Progress after refresh.
5. Start simulator, select an action, confirm, save and exit. Return and resume. Confirm feedback and score update after completion.
6. Instructor creates class and assigns a published lesson; Learner joins with invite code and opens Assignments. Instructor reviews report.
7. Admin creates a demo account, filters list, changes its status/role, then checks audit. Verify that suspended accounts cannot sign in. Avoid deleting the main demo accounts.
8. Change language/theme, resize viewport, check Quick Guide region and saved selection. For offline, load over localhost once, then use DevTools offline simulation and reload after service worker is installed. Alternatively disconnect network and open the extracted local file.
9. Check final team documents and Role 9 rules against TRACEABILITY.md before grading/demo.
