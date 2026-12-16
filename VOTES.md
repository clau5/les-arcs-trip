# Les Arcs trip — votes

Voting happens in Telegram. This file documents the payload format and the option ids,
so a background job can read votes and confirm each person's picks in plain words.

## How a vote is cast

1. On https://clau5.github.io/les-arcs-trip/ a person picks one flight, one transfer and one stay.
2. **Vote in Telegram** opens the bot with a deep-link payload:

   ```
   https://t.me/dotdotbotagent?start=v_<flightId>_<transferId>_<stayId>
   ```

   Telegram delivers this to the bot as the message `/start v_<flightId>_<transferId>_<stayId>`.

3. The background job records the vote in `votes.json` in this repo. The page reads `votes.json`
   and shows the counts.

Examples: `v_f1_t2_s3`, `v_f3_t1_own`.

## Payload format

```
^v_([A-Za-z0-9]+)_(t[0-9]+)_(s[0-9]+|own)$
```

- Always starts with `v_`, then three parts separated by `_`: flight, transfer, stay.
- Every id uses only letters and digits (`[A-Za-z0-9]`). The whole payload is at most ~12 characters, well under Telegram's 64-character limit.
- Flight ids: `f1`, `f2`, `f3`. Transfer ids: `t1`, `t2`, `t3`. Stay ids: `s1`, `s2`, `s3`, `own`.
- `own` means the person added their own listing on the page. The link is not in the payload
  (it would not fit Telegram's character set and length limit), so the person is asked to paste
  their listing link in the group.
- If a payload does not match the pattern or uses an unknown id, do not record it.

## Id → name mapping

### Flights (round trip, per person, bags extra)

| id | Meaning |
|----|---------|
| `f1` | Vueling to Geneva: Wed 6 Jan BCN 06:40 → GVA 08:15, Sun 10 Jan GVA 09:10 → BCN 10:40, €122 — “Vueling BCN–GVA 6–10 Jan (€122)” |
| `f2` | easyJet to Geneva: Wed 6 Jan BCN 10:30 → GVA 12:15, Sun 10 Jan GVA 20:40 → BCN 22:05, €173 — “easyJet BCN–GVA 6–10 Jan (€173)” |
| `f3` | Vueling to Lyon: Wed 6 Jan BCN 07:15 → LYS 08:40, Sun 10 Jan LYS 09:20 → BCN 10:40, €78 — “Vueling BCN–LYS 6–10 Jan (€78)” |

### Transfers (airport → Les Arcs, return, per person)

| id | Meaning |
|----|---------|
| `t1` | Shared shuttle from Geneva Airport, ~3h30, ~€95, Alpine Fleet — “Geneva shared shuttle (~€95)” |
| `t2` | Private van from Lyon Airport split 4 ways, ~2h35, ~€160, Montivo — “Lyon private van (~€160)” |
| `t3` | Private transfer from Geneva Airport, ~2h45, ~€110, Montivo — “Geneva private transfer (~€110)” |

### Accommodation (weekly rentals, Sat–Sat)

| id | Meaning |
|----|---------|
| `s1` | Plan Devin 2, Arc 1600, €750/week, sleeps 6 (8 max) — “Plan Devin 2, Arc 1600 (€750/wk)” |
| `s2` | Belles-Challes apartment, Arc 1800, €960/week + €95 cleaning, sleeps 6–8 — “Belles-Challes, Arc 1800 (€960/wk)” |
| `s3` | Source de Marie 455, Arc 1950, €2,890/week for 2–9 Jan, sleeps 8 — “Source de Marie 455, Arc 1950 (€2,890/wk)” |
| `own` | A listing the person added themselves — “Own listing” (link pasted in the group) |

## votes.json

```json
{
  "votes": [
    {
      "tg_id": 123456789,
      "name": "Alex Nam",
      "username": "alexnam",
      "flight": "f1",
      "transfer": "t1",
      "stay": "s1",
      "ts": "2026-12-16T20:00:00Z"
    }
  ]
}
```

- `tg_id`: Telegram user id (number). One vote per `tg_id`; a new vote from the same user replaces their earlier entry (the page also keeps only the latest per `tg_id`).
- `name`: display name from Telegram. The page shows the first word as the voter's first name.
- `username`: Telegram username without `@`, or `null`.
- `flight`, `transfer`, `stay`: ids from the tables above.
- `ts`: ISO 8601 timestamp of the vote.

The page shows “Updates within ~5 min of voting.”
