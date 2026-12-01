# Site-wide customer account navigation

The public layout verifies the central Identity session and reads only the current account's name and avatar. Signed-in visitors see the same profile control on public and MyIEHT pages. Guests keep Login. The dropdown contains Dashboard, Account, Players, Registrations, Invoices & receipts, and Sign out. The Account page stays at `/myieht/account`, displays the existing Identity profile and uses central Identity security controls for password, MFA and signout.

MyIEHT no longer renders its separate brand/name/account strip or tab navigation. Page headings, local actions, player cards and registration permissions remain unchanged.

Public requests with a session cookie refresh through Supabase SSR and are private/no-store. Expired or unavailable authentication does not redirect public browsing; protected MyIEHT routes still require verified authentication and MFA. Returning to the browser tab refreshes the profile. Menu state closes on navigation, outside clicks, focus leaving and Escape; Escape restores trigger focus.

Verification uses real React components/CSS at 320/390/1440px with synthetic auth/actions. Header tests cover guests, photos, initials, broken photos, keyboard traversal, destinations, active state, signout submission, route dismissal and focus/visibility refresh. Account tests cover password/MFA/security controls. This does not claim a live authenticated production session or provider mutation test.

No database migration is required or deployed for these changes. An earlier optional profile-editing migration could not be applied through the database tool; profile/photo editing remains outside this navigation release. Existing profile images are displayed with initials as fallback.
