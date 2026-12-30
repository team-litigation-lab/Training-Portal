# Training programs: what every program must do

Every LSH training program (Foundational, EA / PA, Case Management, PD Claims, Medsum & Demand, Lien Negotiator, Closing Specialist, and
every program built after them) is its own Cloudflare Worker. Its records are kept in the **shared course KV**, which the
Portal reads as `COURSE_KV`. When a trainer revokes a trainee on the Portal, the revocation has to reach every
program's scorecards. This file is the contract that makes that work. **A new program follows all of it before it goes live.**

## What the Portal does

| On the Portal | In every program |
|---|---|
| **Users → Revoke** (the whole account) | Their records in every program are filed (Drive, or downloaded) and then **deleted**: `<prefix>trainee:<id>` and every `<prefix><kind>:<id>` (`functions/_purge.js` `findCourseRecords`). With no record left, they are on no sheet. |
| **Program Access → Revoke / Suspend** (one program) | Their record id goes on that program's block list, `<prefix>access:blocked` (`functions/_ft-block.js` `programBlock`). |
| **Program Access → Grant / Approve / Restore / Mark Passed** | The Portal's entry comes off that list again (`programUnblock`): they are back on every sheet. |
| 🧹 buttons (Users, Program Access) and the background sweep | The same, for anyone revoked before. |

## A new program: the checklist

1. **Keys.** Keep the trainee at `<prefix>trainee:<id>`, where `<id>` is their name and batch slugged as `name--batch`
   (`candidateIds` in every course's `worker.js`). Keep everything else of theirs at `<prefix><kind>:<id>`, so the last
   `:`-part of a key is always the trainee id. A record kept per item (an upload per activity, a backup per save) is
   **sub-keyed**: `<prefix><kind>:<id>:<suffix>` (the id right after the kind, as CM's and PD's `actup:<id>:<activity>`), or
   `<prefix><kind>:<anything>:<id>` (the id last, as `checkin:<date>:<id>`). Revoke (`_purge.js` `keyOfTrainee`) takes every key
   where one of those parts is exactly the trainee's id, whatever its kind; any other shape is left behind. A course that
   moves a trainee's record to another id writes `<prefix>trainee-alias:<new id>` = `<kept id>` (or `<prefix>merged:<id>` =
   `{into}`): the Portal's graded results follow both.
2. **Portal: the program list.** Add the program to `functions/_programs.js` (`topic`, `id`, `label`, `prefix`). That
   alone makes Revoke and Program Access reach it. Also add it to `functions/api/launch.js` (its URL),
   `programs.html`, `functions/api/program-progress.js` and `functions/_attendance.js` as for the others.
3. **The program's Worker honors `access:blocked`.** Copy the block below (it is the same in every course).
4. **The program's page shows the refusal.** On a `403` with `code: "access-offboarded"`, show an "Access revoked"
   screen, not an error (see Lien Negotiator's `index.html` `api()` and `viewPending()`).
5. **The program's Worker checks a ticket's audience and takes it once.** A Portal ticket (`/api/launch`, `makeTicket`)
   carries `p`, the topic key of the program it was made for (or the tool id). `readPortalTicket` refuses a ticket whose `p`
   is set and is not this program's own topic key (`code: "audience"`; a ticket with no `p` is still taken, so nobody is
   locked out whichever side deploys first), and `/api/auth/portal` passes every
   ticket, trainee, admin and system, through `useTicketOnce` (a KV nonce kept 10 minutes, longer than a ticket lives). A
   ticket the program signs for a tool (`/api/auth/tool-ticket`) carries `p: "tool"` / the tool id, never a program's key.
   The trainee's whole registered name comes as `full` (display only; the id stays first + last + batch), and their Portal
   account id as `u` (it stays the same when the name or batch is corrected). `SSO_REQUIRE_AUDIENCE=1` on the program refuses
   a ticket with no `p` as well: **set it on every program once the Portal and all programs are deployed.**
6. Check it: put `{"ids": {"<a test trainee id>": {"why": "offboarded"}}}` at `<prefix>access:blocked`. The test trainee
   should be gone from the program's admin lists and `/api/storage/list`, and the trainee's own sign-in should be refused.

## Staff editions

A staff edition is a self-paced copy of a course for LSH staff, with nothing a trainer runs. The first is Foundational
(`STAFF FOUNDATIONAL`, `ftstaff:`, a site of its own: the staffcle repo). Every other one is the course's **own site**: the
topic is `STAFF <the course's topic>`, `launch.js` sends it to the course's address, and the course's `worker.js` (`editionEnv`)
keeps those records under `<prefix>staff:` while `js/lsh-staff.js` takes out what a trainer runs. No new Worker, secret or
repository is needed. The LSH Academy Index shows one **Staff CLE** card (admins, staff granted a course, and accounts ticked Staff); it opens the Staff CLE Index, the same
page at `programs.html?index=staff`, whose cards are `STAFF_GROUPS` in `programs.html`. Publish the course first, then its line here: an older course refuses the ticket. Immigration Law keeps records for staff only (`ilstaff:`, its own `worker/staff.js`); a trainee's progress there stays in the browser. Simulator and call results a course sends as FT, CM, PD or EA go to the staff record of someone who has one (`courseHome` in `call-results.js`). It follows the checklist above, except:

- **The four free tracks** (`STAFF WEBSITE MANAGEMENT`, `STAFF SOCIAL MEDIA MANAGEMENT`, `STAFF AI PROFICIENCY TRAINING`,
  `STAFF CLIENT INTERVIEW PREP`; `webstaff:`, `socialstaff:`, `aistaff:`, `clientstaff:`) are tools for trainees and programs for
  staff. Their sites hold no secret, so `/api/verify-ticket` checks their staff tickets too (`STAFF_TRACKS` there; not
  `ticket-login.js`). A practice is written and handed in, with no trainer's score: a day is done when its practices are in and its
  Knowledge Check is passed (80). Client Matching is done when every slide was opened and one Mock Interview passed (3.5 of 5).
- `staff: true` in `functions/_programs.js`. `/api/topics` adds its topic to the database, shows it only to admins and to people
  granted it, and refuses a request for it: an admin grants it in Program Access.
- **The Staff checkbox.** An admin ticks 🧑‍💼 Staff on a person in Master Control → Users → Edit (saved by the admin-only
  `/api/update-user` as `isStaff`, into `users.is_staff`; no trainee endpoint writes it). The account stays a `Trainee`, so its
  tickets are unchanged. A ticked account sees and opens the topics in `STAFF_OPEN_TOPICS` (`functions/_utils.js`: today only
  `STAFF FOUNDATIONAL`) without a grant (`/api/topics` sends them as Approved, `/api/launch` lets them through); every other staff
  edition still needs a grant, and an access row an admin made (Suspended, say) still wins. The Users and Program Access lists
  show a **Staff** tag. The column is added on the live D1 the first time an admin opens the account list or saves an account
  (`ensureStaffColumn` in `functions/_utils.js`: `ALTER TABLE users ADD COLUMN is_staff INTEGER DEFAULT 0`); until then every
  account reads as not Staff.
- **The LSH Staff sign-in.** A ticked account can also sign in at `/staff-login.html` for the Portal's read-only staff view (the
  trainers' watching panels: grades, Trainee Monitoring, attendance, who's online; README "👁 LSH Staff sign-in"). That session
  carries `staffView` and is still a `Trainee` account, so a program sees the same trainee ticket either way: nothing in a course
  changes for it.
- **The completion report** (`/staff-report.html`, admins; README "🎓 Staff CLE completion report") reads its records: `dayProgress[n].done` / `doneAt` / `modules`, and `progress:<id>.practice["<…>-check"].best`. Keep those names.
- It is not in `functions/_attendance.js`: staff learn at their own pace, so no attendance is taken.
- The simulators and phone lines report its results as the original course's (`FT`). `ftHome` (`functions/api/call-results.js`)
  sends them to the staff edition for anyone with a record there.

## The Worker code (copy into `worker.js`)

`kv` below is the program's own KV view (its `kvOf(env)`, which adds its prefix; EA / PA uses `env.LSH_KV` directly).

**a. After `listAll`** (every roster, Batch Sheet, ranking and scorecard is built from `listAll`):

```js
/* ---------- 🚫 trainees whose access the LSH Training Portal closed ----------
   access:blocked = {ids: {"<trainee id>": {why: "offboarded", name, batch, at, by: "portal", reason, portalUser}}}, written by the
   Portal (functions/_ft-block.js programBlock / programUnblock). A trainee on it leaves every list here (listAll drops every key of
   theirs), isn't signed in from a Portal ticket, and a session they already hold reads only their own record, shown not approved. */
const BLOCK_KEY = "access:blocked";
const BLOCK_MSG = "Your access to this program has been revoked. Contact your trainer if you believe this is a mistake.";
let BLOCKED = { at: 0, ids: {} };
async function blockedIds(env, fresh) {
  const kv = kvOf(env);
  if (!kv) return {};
  if (fresh || Date.now() - BLOCKED.at > 60000) {
    let v = null; try { v = JSON.parse((await kv.get(BLOCK_KEY)) || "null"); } catch (e) { v = null; }
    BLOCKED = { at: Date.now(), ids: (v && v.ids && typeof v.ids === "object") ? v.ids : {} };
  }
  return BLOCKED.ids;
}
const keyTrainee = (k) => String(k).slice(String(k).lastIndexOf(":") + 1);
async function withoutBlocked(env, keys) {
  const b = await blockedIds(env);
  return Object.keys(b).length ? keys.filter((k) => k === BLOCK_KEY || !b[keyTrainee(k)]) : keys;
}
```

and make `listAll` end with `return withoutBlocked(env, keys);`.

**b. In `traineeSession`**, just before it returns the token:

```js
        if ((await blockedIds(env, true))[chosen]) return json({ error: BLOCK_MSG, code: "access-offboarded" }, 403);
```

**c. In `/api/auth/portal`**, right after `const res = await traineeSession(...)`:

```js
        if (res.status !== 200) return res;   // 🚫 (blocked: access-offboarded)
```

**d. Right after `if (!tok) return json({ error: "Sign-in required" }, 401);`:**

```js
      if (tok.role === "t" && (await blockedIds(env))[tok.id]) {
        const b = await request.clone().json().catch(() => ({}));
        if (path === "/api/storage/get" && b.key === `trainee:${tok.id}`) {
          const rec = JSON.parse((await kvOf(env).get(b.key)) || "null");
          return json({ value: rec ? JSON.stringify(Object.assign({}, rec, { approved: false, rejected: true })) : null });
        }
        return json({ error: BLOCK_MSG, code: "access-offboarded" }, 403);
      }
```

Standard Foundational Training has its own, larger version of this (`blockedIds`, `js/ft-roster.js`); it reads the same list.
