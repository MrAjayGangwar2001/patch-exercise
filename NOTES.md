
## Summary of changes
Fixed 6 bugs across backend, frontend, and SQL layers:
1. SQL operator precedence bug in the native task search query (and mirrored
   in `db/queries/search_tasks.sql` and the Oracle package) — `AND`/`OR`
   mixing meant archived tasks could leak into results and the status
   filter was sometimes ignored. Fixed by parenthesizing the OR clause.
2. Frontend didn't reset to page 1 when the search term or status filter
   changed, causing "No tasks found" on higher pages after filtering.
3. `useTasks` had no debounce, no stale-response guard, and never cleared
   `loading` on fetch errors — fixed with a 300ms debounce and a cancelled
   flag to ignore out-of-order responses.
4. Backend threw an unhandled 500 for an invalid `status` param — now
   returns a 400 with a clear message.
5. Negative/zero `page` values could throw an `IndexOutOfBoundsException` —
   added bounds validation.
6. Removed an artificial `Thread.sleep` tied to query length that had no
   real purpose and made the frontend race condition easy to trigger.

## What I chose not to change
The backend loads all matching rows into memory before paginating in Java
instead of pushing LIMIT/OFFSET to the database. This is a real
scalability concern as the table grows, but fixing it changes the
query/pagination contract more than felt right for a focused patch.

## Biggest remaining risk
The in-memory pagination above — query performance will degrade linearly
with table size since every request loads the full filtered result set
before slicing a page out of it.

## Tools/AI used
Used Claude to scan the codebase, identify the bugs above, and draft the
fixes. I ran the full app locally (backend + frontend) and manually
tested search, status filter, and pagination to confirm the fixes work
as expected — including checking that the page resets on filter changes
and that archived tasks no longer leak into search results.