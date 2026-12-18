FindIt Pro v2 — Campus Lost & Found Portal
==========================================
OPEN: double-click index.html (Chrome/Edge). No Node.js, npm or server needed.

LOGINS (demo)
  Admin   : username  admin          password  Admin@123      (change in js/app.js -> CFG)
  Client  : demo@student.edu         password  Student@123    (or use Sign Up to create more)

FEATURES
  Visitors : browse approved items, search/filter, report Lost/Found WITHOUT login (get a tracking ID),
             track a report with ID + contact, send claim / identification requests
  Clients  : sign up / log in, "My Account" with all own reports, status timeline, admin notes, claim status
  Admin    : login, overview stats, ALL reports with reporter name + contact, change status
             (Submitted > Under Review > Published > Matched > Resolved / Rejected) with note,
             approve/decline claims, view clients, delete, export CSV, reset demo data
  New reports stay private until the admin publishes them.

FILES
  index.html  css/style.css  js/app.js  favicon.svg  manifest.webmanifest  robots.txt  sitemap.xml

PUBLISH FREE: drag this folder to https://app.netlify.com/drop, then replace YOUR-SITE-NAME in robots.txt and sitemap.xml.

IMPORTANT LIMITS (be honest in your presentation)
  Data and logins are stored in each visitor's own browser (localStorage), so an admin on another device will NOT
  see reports submitted from a visitor's phone. Passwords are only lightly hashed and the admin password is visible
  in js/app.js. This is a classroom demo. For real multi-user use you need a backend (e.g. Supabase/Firebase with
  real authentication and database policies).
