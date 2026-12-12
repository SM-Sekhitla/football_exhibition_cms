# Seven-team league

Deploy the updated backend and frontend together. No database migration is required.

## Configure the programme

1. Add the seven teams in **Admin → Teams → Add Team** using only their names, or approve registrations with verified payments as usual. Name-only teams need no players, logo or POP. Existing squads and logos are retained.
2. As an admin or super admin, open **Fixtures & results**.
3. In **Set up the seven-team league**, confirm the date. It initially shows **19 December 2026**, as in the supplied plan; change it before publishing if necessary.
4. Match each of the seven names to its official team. Each team must be selected exactly once.
5. If fixtures already exist, explicitly choose to archive them. The backup preserves the previous fixtures, results, team list and settings; it is available only to authorised staff through **Download previous competition backup**. No team registrations are removed.
6. Select **Create league schedule** and confirm. This atomically sets the league format, seven-team capacity and event date, and publishes 24 fixtures.

The 21 league fixtures exactly follow the last supplied timetable: 11:00, then 20-minute intervals, with the last kickoff at 15:00. Every team plays six games and has exactly one back-to-back appearance. League games are one continuous 15-minute period plus 5 minutes for changeover. The afternoon break is 15:30–18:00.

Both semi-finals start at 18:00. The final starts at 18:40 on Field A. Each knockout has two 10-minute halves and a 5-minute half-time; the final ends at approximately 19:05. Finalists have 15 minutes between the end of their semi-final and the final.

## Results and qualification

Use the match editor to enter results and set matches to **Full Time**. Only completed league results count in the league table. Points: win 3, draw 1, loss 0. Tiebreakers: goal difference, goals scored, then head-to-head points among the tied teams.

After all 21 league results are complete, select **Assign top four to semi-finals**. The pairings are 1st vs 4th and 2nd vs 3rd. Residual ties require an organiser's playoff or lottery; enter the confirmed order and a note before assigning teams. Only teams still tied after the sporting criteria can be reordered. The decision is recorded and reflected in the public standings.

For a drawn knockout, retain the actual match score and select the **Knockout tiebreak winner**. Once both semi-finals are complete, select **Assign semi-final winners to final**.

Upstream results cannot change while downstream participants remain assigned. To correct them, first clear both participants in the affected upcoming knockout fixtures; if the knockout already has results, deliberately reset it to Upcoming before clearing it. Clear the final before resetting semi-finals. Re-enter qualification after correcting the source results.

The public Tournament page becomes the League centre, with one standings table and the semi-final/final bracket. The previous tournament rules PDF is hidden in league mode because it has not been revised for this new format; the current league rules are shown directly on the page.

## Move kick-off times

In **Fixtures & results**, select **Adjust fixture times** for bulk updates, or **Adjust time** on an upcoming match card. Choose **Later** or **Earlier**, then **5 minutes**, **30 minutes**, or **1 hour**. Bulk scope can cover all upcoming matches, league matches only, or knockout matches only. The match list's status filter does not change the bulk scope.

Review the before/after dates and times, then select **Update kick-offs**. Only upcoming matches change; live, completed and cancelled matches stay unchanged. Crossing midnight updates the match date. Changes save together using the existing revision and fixture-conflict checks. Check the planned afternoon break and recovery gaps when moving only part of the programme.

Fields display as **Field A** and **Field B**. Older saved Field 1/Pitch 1 and Field 2/Pitch 2 labels display as A/B automatically. The public Fixtures and Results tabs include a field filter.
