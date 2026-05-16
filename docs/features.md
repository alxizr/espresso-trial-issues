# Features

## Auth

- Email/password via Supabase
- Protected routes; no flash redirect while session loads
- 401 from the API clears session and sends you back to login
- After login, return to the page you tried to open (including query/hash)

## Issues

- Create and edit in a side sheet (one form component for both)
- Resolve from row actions; delete with a confirm dialog
- Table shows issue id and row number
- Zod on the client, DTO validation on the server
- Severity picked with labeled buttons (works in dark mode)

## List, search, filters

- Debounced search on title and description
- Multi-select status and severity filters
- Server-side sort, pagination, and filtering
- Filter state in the URL so you can bookmark or share a view
- Junk query params are stripped before the API call

## Dashboard

- Counts by status, by severity, and total
- Auto-refresh on an interval plus a manual refresh button
- Counts update after creates/edits/imports

## CSV import

- Upload from the issues page
- File goes to Supabase Storage; processing runs in a BullMQ job on Redis
- UI polls job status: processed / total / failed rows and per-row errors
- Only one active import at a time
- One bad row doesn't kill the whole file

## UX

- Dark mode
- Toasts for success and failure
- Loading, error, and retry states on main data fetches
- Disabled states while requests are in flight
