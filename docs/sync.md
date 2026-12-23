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
3. **Writers ship second (D07b), switched off.** `src/lib/userData.ts` has the writers (`saveComparison`, `removeComparison`, `saveWorkflowChoices`, `removeWorkflowChoices`, `setStackTool`, `setWatchedTool`), built on the pure changes in `collections.ts`. They stay behind `COLLECTION_WRITES` (false), which U08 turns on with the buttons that call them, after the owner has tried those buttons signed in on U08's preview.
   - **Guests** keep the lists in this browser under `atv_guest_collections_v1`, in the same stored form. When storage is blocked they last only while the page is open, and the result says so (`kept: false`).
   - **Signed in**, a change is one transaction that reads the latest document and sends only the list it touched. The browser copy is written only after the account accepts, and a failed save rejects, so a page never says "saved" for it.
   - **Full lists** refuse a new item (`outcome: 'full'`); nothing is dropped to make room.
   - **On sign-in**, the browser's lists are merged into the account's (`mergeCollections`): the account's come first. What doesn't fit is counted and announced (`onCollectionsDropped`), then the guest key is removed, so the next person on a shared browser never receives it.
   - **Deleting the account** removes the document, the guest key and this browser's copy.
4. **The rules allow the new fields before any page writes them.** The rules in this repository already list them. The rules deploy workflow runs only when its three repository variables are set (`GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`, `FIREBASE_PROJECT_ID`); until then the owner publishes `firestore.rules` from the Firebase console.

## What is never synced

The stack's private details (U08b): the plan chosen, seats, what the visitor really pays and when the plan started. They live only in this browser under `atv_stack_private_v1:<uid|guest>`, are removed on sign-out and account deletion, and move from the guest key to the account's key on sign-in. The rules have no field for them.

## Gate before writes are switched on

- [x] The owner has published the rules from `main` (Firebase console, Firestore, Rules), or the deploy workflow has run. Done 23 Dec 2026.
- [ ] Fresh guest, existing guest, legacy account, an existing account without the new fields, a round trip, an interrupted save, two accounts on one device, storage full and account deletion have been checked with synthetic data.
- [ ] The owner has signed in on a real browser and saved, reloaded and deleted a comparison, a workflow and a stack. This happens on U08a's preview, which switches `COLLECTION_WRITES` on with the buttons; U08a merges only after that.

## Rollback

- **Code:** set `COLLECTION_WRITES` back to false, or revert the writer PR. Readers keep the stored lists untouched, so nothing is lost.
- **Rules:** keep the new fields in the rules after a code rollback. Removing them would make every later save of a document that holds them fail.
- **Data:** a visitor who wants the lists gone deletes their data from the dashboard ("Delete my data and account"), which deletes the whole document.
