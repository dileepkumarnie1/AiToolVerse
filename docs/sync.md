# Account sync for private collections (D07)

Owner decision H01 (23 Dec 2026): account sync. This page is the contract for what an account stores, how old and new pages live side by side, and how to roll back.

## What is stored

Everything lives in the visitor's own document, `users/{uid}`. Nothing new is public, no other collection is added, and no Cloud Function or billing is needed.

| Field | Holds | Each item | Cap |
|---|---|---|---|
| `profile` | Assessment answers | (unchanged) | one |
| `savedTools` | Saved tools | tool slug | 300 |
| `progress` | Finished pipeline steps | `pipeline:index` | 400 |
| `compares` | Saved comparisons | `a,b[,c,d][|care,care,care]`: 2 to 4 slugs in order, up to 3 rows to put first | 20 |
| `workflows` | A pipeline's chosen tools | `pipeline|step:tool,…[|free]`: up to 12 steps | 30 (one per pipeline) |
| `stack` | Tools the visitor uses | tool slug | 50 |
| `watched` | Tools the visitor wants news of | tool slug | 100 |
| `updatedAt` | Server time of the last write | (set by the server) | one |

Every item is a short string of public catalog ids the visitor chose. No names, notes, prices, dates, email addresses or typed text. A full document stays well under Firestore's 1 MiB limit (the largest case, every list at its cap with the longest items, is about 110 KB).

`src/lib/collections.ts` reads and writes these lists (`npm run test:collections`). `firestore.rules` checks every item with one pattern per list: a list is joined with `;` (`,` for slug lists), split again to prove no item hid a separator, capped in total length, then matched. The test file checks that the rules and the code use the same caps and sort choices.

## Old and new pages side by side

A page can stay open, or be cached, for hours after a release. So:

1. **Readers ship first (D07a).** Every page reads the four new lists and keeps them in its browser copy. A save patches only the fields it changes (a transaction with `merge`), so fields it does not name stay as they are.
2. **Old data is rewritten only when the previous site wrote it.** A document is the previous site's when it holds `favoriteToolIds`, or holds fields the rules reject and no `updatedAt`. Every write by this site sets `updatedAt`, so a document this site wrote is never rewritten on read, and a field added by a newer release survives an older page.
3. **Writers ship second (D07b), switched off.** The code that writes the new lists stays behind a switch until the owner has published the rules and checked signed-in flows in a real browser.
4. **The rules allow the new fields before any page writes them.** The rules in this repository already list them. The rules deploy workflow runs only when its three repository variables are set (`GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`, `FIREBASE_PROJECT_ID`); until then the owner publishes `firestore.rules` from the Firebase console.

## Gate before writes are switched on

- [ ] The owner has published the rules from `main` (Firebase console, Firestore, Rules), or the deploy workflow has run.
- [ ] Fresh guest, existing guest, legacy account, an existing account without the new fields, a round trip, an interrupted save, two accounts on one device, storage full and account deletion have been checked with synthetic data.
- [ ] The owner has signed in on a real browser and saved, reloaded and deleted a comparison, a workflow and a stack.

## Rollback

- **Code:** revert the writer PR. Readers keep the stored lists untouched, so nothing is lost.
- **Rules:** keep the new fields in the rules after a code rollback. Removing them would make every later save of a document that holds them fail.
- **Data:** a visitor who wants the lists gone deletes their data from the dashboard ("Delete my data and account"), which deletes the whole document.
