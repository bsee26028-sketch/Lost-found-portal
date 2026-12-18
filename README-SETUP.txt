# FindIt Pro — Classroom Demo & Static Hosting Package

## Open the website
- Open `index.html` in Chrome or Edge.
- It works without Node.js, npm, a backend server, or Supabase.

## Working features
- Home page and item listings
- Search by item, description, category, and location
- Filters for Lost / Found, category, and status
- Submit a Lost or Found report
- My Reports page for reports submitted in this browser
- Item detail view
- Claim / identification request form
- Admin demo: resolve/reopen listings, delete listings, view requests
- Export listings to CSV
- Data saved in this browser with localStorage

## Important limitations — please read before presenting
This is a functional **single-browser classroom demo**. It is not yet a multi-user production service:
- Reports and requests are stored only in the current browser/device.
- There is no real student login, password, shared database, email notification, or protected administrator account.
- The Admin page is a demonstration and is not password-protected.
- Do not enter real private contact details or sensitive personal information.
For a real campus-wide system, connect the supplied original Supabase/backend project, configure authentication, access policies, and server-side validation before collecting real user data.

## Publish it free with Netlify Drop
1. On a computer, open https://app.netlify.com/drop
2. Sign in / create a Netlify account.
3. Extract this ZIP.
4. Drag the **FindIt-Pro folder** (the folder containing `index.html`) onto the Netlify Drop upload area.
5. Netlify gives you a public URL such as `https://your-site-name.netlify.app`.
6. Open that URL on your phone and test the site.
7. You can change the site name in Netlify site settings if the name is available.

## Google Search
- After the site is publicly hosted, update `robots.txt` and `sitemap.xml`: replace `YOUR-SITE-NAME` with the exact Netlify site hostname.
- Open Google Search Console: https://search.google.com/search-console
- Add the public URL prefix, verify ownership using one of Google's offered methods, then submit `https://YOUR-SITE-NAME.netlify.app/sitemap.xml`.
- Request indexing for the homepage.
- Google indexing and ranking are not instant or guaranteed. A new site may take days or longer to appear.
- Searching only the name `FindIt` may be competitive; use the full phrase `FindIt Campus Lost and Found` initially.

## Original full-stack project
The Claude-generated React/Node/Supabase project is not included in this lightweight deploy folder. It is a separate build requiring Supabase credentials and backend deployment. This ZIP focuses on a smooth, immediately runnable classroom demonstration and static hosting.
