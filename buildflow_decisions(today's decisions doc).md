# BuildFlow IL — Full Decisions & Build Plan
*Updated after demo review session #4*
**IMPORTANT: ₪400/month Team plan postponed to Version 2. First launch includes only ₪150/month Solo plan.**

---

## Section 1: UX / Navigation

**#7 — Back navigation**
Standard mobile behavior: back arrow (←) in the header. No extra arrows needed. ✅ Agreed.

**#22 — Bottom navigation bar — 4 tabs:** *(Updated: removed Summary tab)*
🏠 עבודות → 📄 הצעות → ✅ הושלם → ⚙️ הגדרות
Plus 💬 Support button accessible from Settings screen.

**#5 — Summary dashboard tab**
~~REMOVED~~ — Summary tab removed from bottom navigation per feedback.

**#8 — Completed jobs screen**
Separate bottom nav tab: "הושלם" (Completed) showing:
- All completed/paid jobs
- Filter by date range *(at bottom of screen)*
- Default sort: newest to oldest by month and date
- Full data visible
- **NEW:** Option to delete a completed job

---

## Section 2: Onboarding & Authentication

**#18 — Registration method**
Google Sign-In only (no phone/email login). ✅ Agreed.
- Remove manual login/registration form
- Keep only Google Sign-In button

**#19 — Free trial messaging**
Show "30 days free, no credit card needed" on the login/register screen before signup. ✅ Agreed.

**#20 — Profile screen**
Show:
- Contractor name, phone, license number (editable)
- Days remaining in free trial
- Upgrade options: ₪150/month (solo) or ₪400/month (with team)
- **NEW:** ₪400/month plan must clearly show: how many workers allowed, how many users allowed

**#21 — Paywall after trial ends**
- If contractor is logged in after 30 days → every button tap leads to subscription screen
- If contractor is logged out after 30 days → login leads directly to subscription screen ("Subscribe Now" screen)
- Must pay before using any feature
- Build a clean subscription screen with the two plan options
- **NEW:** After payment: show renewal date and handle expiration with same flow

**#23 — Logout behavior** *(NEW)*
After logout → user should land on MAIN LOGIN PAGE, not settings page.

---

## Section 3: User Guide

**#1 — Onboarding popup**
Show a simple popup on first login that explains:
- What the app does
- Key features overview
- How simple it is to use
- **NEW:** Add "Skip" button so user can dismiss and not see it every login
Clean, friendly, dismissible. ✅

---

## Section 4: Dashboard (Home Screen)

**Home screen** shows the monthly dashboard with ← → navigation between months.

**#24 — Dashboard labels** *(NEW)*
- Change "גבוי" label to "שולם" (Paid)
- Show percentage under the progress bar

**#25 — New job bug fix** *(NEW)*
- Bug: when adding a new job it does NOT appear in the main dashboard
- Fix: new jobs must appear immediately in the dashboard
- New jobs without dates default to today's date

**#34 — Job date range display** *(NEW)*
- Jobs appear in ALL months they span (not just end date month)
- Example: Job from April 10 to May 20 appears in both April AND May dashboards
- Logic: Job shows if its date range overlaps with the displayed month

---

## Section 5: Job Detail Screen

**#9 — Job editing & deletion**
- Every field in job detail is editable (tap to edit inline)
- Add delete button on the job
- "Work type" field supports multiple work items per project (not just one)

**#26 — Tab order** *(NEW)*
Change tab order to:
1. פרטים (Info)
2. חומרים (Materials)
3. פועלים (Workers)
4. כסף (Money)

**#27 — Quote button placement** *(NEW)*
- Quote button: show ONLY under Money tab
- Remove quote button from Info/Materials/Workers tabs

**#28 — Info tab fields** *(NEW)*
- Add client phone fields (2-3 phone numbers)
- Add email field
- Remove WhatsApp button from Info tab

---

## Section 6: Money Screen

**#11 — Top of money screen**
Show at the top:
- Work name (pulled from job details)
- Itemized breakdown of each work item and its amount
- Then the total

**#12 — Workers cost**
Add "עלות פועלים" (Workers cost) line — auto-calculated from workers screen salaries.

**#13 — Editable fields**
All amounts in money screen are editable. Changes auto-update the quote.

**#10 — Payment buttons**
Add quick payment buttons: +₪20, +₪50, +₪100, +₪500, +₪1,000, +₪2,000, +₪5,000

**#29 — Work items validation** *(NEW)*
- Work items total must equal the total job amount field
- Add option to delete a work item

---

## Section 7: Workers Screen

**#14 — Worker salary**
Add salary field per worker per project.
Total workers cost flows automatically into the Money screen.

**#30 — Delete worker** *(NEW)*
Add delete option for each worker.

---

## Section 8: Materials Screen

**#15 — Currency display**
Fix: show ₪ symbol clearly next to all amounts.

**#31 — Delete material** *(NEW)*
Add delete option for each material.

---

## Section 9: Quote Screen

**#3 — Remote signature flow**
Full agreed flow:
1. Contractor builds quote in app
2. Taps "שלח לחתימה" (Send for Signature)
3. App sends WhatsApp message to client with a unique link: `buildflow.co.il/sign/abc123`
4. Client taps link → opens in phone browser (no app needed)
5. Client sees full quote, signs with finger
6. Client taps "אני מאשר ✅"
7. Contractor's app automatically updates → quote shows ✅ חתום

*For demo: simulate step 7 with a "Simulate signature received" button.*
*For real build: Supabase stores signature, webhook updates contractor app in real time.*

**#4 — Payment terms**
Replace fixed text with editable text field — contractor fills in their own terms.

**#32 — Quote buttons** *(Updated)*
Final button layout (4 buttons only):
1. 🖨️ הדפס (purple) — Print quote
2. 💾 PDF (purple) — Save as PDF via print dialog
3. שלח לחתימה בוואצאפ (green) — Send for signature via WhatsApp
4. ✕ (red) — Close

- Removed duplicate "💬 שלח" WhatsApp button (was confusing - signature button does the same thing)

---

## Section 10: Quotes Tab

**#33 — Quotes list** *(NEW)*
- Add filter at TOP by date *(Updated: moved from bottom to top)*
- Default sort: newest to oldest by month and date
- Add option to delete a quote

**#35 — Delete quote behavior** *(NEW)*
- Contractor can delete quotes that clients never signed/answered
- When deleting a quote → also delete the associated job
- Show confirmation popup before deleting: "למחוק את ההצעה והעבודה?"

---

## Section 11: Notifications

**#16 — Notification tap**
Tapping a notification navigates directly to the relevant job. ✅

---

## Section 12: Settings Screen

**#2 — Settings fields**
All fields open and are fully editable:
- Contractor name
- Phone
- **Email** *(NEW)*
- License number
- Business address
- Logo upload
- **Manage Devices** *(NEW)* — see connected devices, logout remotely

---

## Section 13: Database Limits & Subscription Tiers *(NEW)*

**#36 — Storage per quote**
- Text fields (client, address, items, notes): ~2-5 KB
- Signature image: ~50-100 KB
- Photos: ~200-500 KB each (compressed before upload)
- **Total per quote: ~100-500 KB** (without photos) or **1-3 MB** (with photos)

**#37 — Free Trial Limits (30 days)**
| Feature | Limit |
|---------|-------|
| Jobs | 10 |
| Quotes | 10 |
| Workers | 5 |
| Photos per job | 3 |
| Devices | 1 (block on 2nd device + show upgrade message) |

**#38 — Subscription Tiers**

| Feature | 150 NIS/month (Solo) | 400 NIS/month (Team) |
|---------|---------------------|----------------------|
| Jobs | 50/month | Unlimited |
| Quotes | 50/month | Unlimited |
| Workers per job | 5 | 20 |
| Team users | 1 (contractor only) | 5 users |
| Devices | 3 (block on 4th) | 6 (block on 7th) |
| Photos per job | 10 | 30 |
| Storage total | 500 MB | 5 GB |

**#39 — Storage protection**
- Compress photos to max 500KB before upload
- Warn user at 80% of storage limit
- Archive/compress quotes older than 2 years

**#40 — Storage limit paywall** *(NEW)*
When user reaches storage limit → same flow as trial expiration (#21):
- Immediately show upgrade button
- If logged out and logs back in → redirect to upgrade screen
- If logged in → every button tap redirects to upgrade screen
- Must upgrade before using any feature
- Show message: "נגמר לך המקום! שדרג כדי להמשיך" (You're out of space! Upgrade to continue)

---

## Section 14: Complete Upgrade/Paywall Flow *(NEW)*

**#41 — Paywall triggers**
User is blocked and redirected to upgrade screen in these cases:

| Trigger | Message (Hebrew) |
|---------|------------------|
| Trial expired (30 days) | "תקופת הניסיון הסתיימה! שדרג כדי להמשיך" |
| Storage limit reached | "נגמר לך המקום! שדרג כדי להמשיך" |
| Jobs limit reached | "הגעת למגבלת העבודות! שדרג כדי להמשיך" |
| Quotes limit reached | "הגעת למגבלת ההצעות! שדרג כדי להמשיך" |
| Subscription expired | "המנוי שלך פג! חדש את המנוי כדי להמשיך" |

**#42 — Paywall behavior (same for ALL triggers)**

**If user is logged IN when blocked:**
1. Every button tap → redirect to upgrade screen
2. Show blocking message with upgrade button
3. Cannot use ANY feature until upgraded
4. Can still access Settings to see profile/subscription status

**If user is logged OUT and logs back IN:**
1. After Google Sign-In → redirect immediately to upgrade screen
2. Cannot access app until subscribed/upgraded
3. Show "Subscribe Now" screen with both plans

**#43 — Upgrade screen content**
```
┌─────────────────────────────────────┐
│         שדרג את החשבון שלך          │
│     [Blocking message here]         │
│                                     │
│  ┌─────────────────────────────┐   │
│  │   בסיסי - ₪150/חודש        │   │
│  │   • 50 עבודות בחודש         │   │
│  │   • 50 הצעות מחיר           │   │
│  │   • 3 מכשירים (חסימה ב-4)   │   │
│  │   • 500MB אחסון             │   │
│  │   [בחר תוכנית]              │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │   צוות - ₪400/חודש    ⭐    │   │
│  │   • עבודות ללא הגבלה        │   │
│  │   • הצעות ללא הגבלה         │   │
│  │   • 5 משתמשים               │   │
│  │   • 6 מכשירים (חסימה ב-7)   │   │
│  │   • 5GB אחסון               │   │
│  │   [בחר תוכנית]              │   │
│  └─────────────────────────────┘   │
│                                     │
│         [התנתק]                    │
└─────────────────────────────────────┘
```

**Free Trial comparison (shown on upgrade screen):**
```
┌─────────────────────────────────────┐
│  תקופת ניסיון (30 יום) - חינם      │
│  • 10 עבודות                        │
│  • 10 הצעות מחיר                    │
│  • מכשיר אחד בלבד (חסימה ב-2)       │
│  • אחסון מוגבל                      │
└─────────────────────────────────────┘
```

**#44 — After successful payment**
1. Show confirmation: "התשלום התקבל! תודה שבחרת ב-BuildFlow"
2. Show renewal date: "המנוי שלך מתחדש ב: [DATE]"
3. Redirect to home screen (עבודות)
4. All features unlocked according to plan

**#45 — Subscription renewal flow**
- Auto-renew ON (default): Charge automatically on renewal date
- Auto-renew OFF: 7 days before expiration → show warning notification
- If payment fails: Same paywall flow as subscription expired
- User can toggle auto-renew in Settings

**#47 — Device limit enforcement** *(NEW)*
- Track active devices per user in database
- Device limits per plan:
  | Plan | Devices | Block on |
  |------|---------|----------|
  | Free Trial | 1 | 2nd device |
  | Solo (150 NIS) | 3 | 4th device |
  | Team (400 NIS) | 6 | 7th device |
- When user tries to login beyond limit:
  - Block login
  - Show message: "הגעת למגבלת המכשירים. התנתק ממכשיר אחר כדי להמשיך"
  - For free trial also show: "שדרג כדי להתחבר מיותר מכשירים" (Upgrade to connect from more devices)
- Add "ניהול מכשירים" (Manage Devices) in Settings showing:
  - List of connected devices (name, last active date)
  - Option to logout each device remotely
  - Current device marked with ⭐

**#48 — Downgrade flow (Team → Solo)** *(NEW)*
- User can downgrade anytime from Settings
- If user has more data than Solo allows (e.g., 80 jobs when Solo = 50):
  - Keep ALL existing data
  - Cannot add NEW jobs/quotes until under limit
  - Show message: "יש לך יותר עבודות מהמותר בתוכנית. מחק עבודות ישנות או שדרג חזרה"

**#49 — Cancellation & data retention** *(NEW)*
- When subscription expires → READ-ONLY mode:
  - Can VIEW all data (jobs, quotes, photos)
  - Cannot ADD or EDIT anything
  - Show banner: "המנוי פג. חדש כדי לערוך ולהוסיף"
- Data retention periods:
  | User type | Data kept for |
  |-----------|---------------|
  | Free trial (never paid) | 30 days |
  | Paid user (expired) | 1 year |
- After retention period → data archived/deleted
- Send warning email 7 days before deletion

**#50 — Grace period** *(NEW)*
- After subscription expires: 3-day grace period
- During grace period: full access (no blocking)
- Show warning banner: "המנוי שלך פג. נשארו X ימים לחדש"
- After 3 days → read-only mode + paywall

**#51 — Team plan - adding users** *(NEW)*
- Contractor shares login credentials with team members
- All team members have SAME permissions as owner (full access)
- Device limit applies to all logins combined (6 devices total for team)
- Future improvement: separate logins with permission levels

**#52 — Payment method** *(NEW)*
- Israeli payment provider: Tranzilla or PayPlus
- Accept: Credit cards (Visa, Mastercard, Isracard)
- Recurring billing for subscriptions
- Secure payment page (PCI compliant)

**#53 — Mid-month upgrade (prorated)** *(NEW)*
- User upgrades Solo → Team on day 15:
  - Charge difference for remaining days: (400-150) × (15/30) = ₪125
  - Next month: full Team price (₪400)
- User downgrades Team → Solo:
  - No refund for current month
  - Next month: Solo price (₪150)

**#46 — Warning notifications (before blocking)**

| Warning | When | Message |
|---------|------|---------|
| Trial ending | 7 days left | "נשארו לך 7 ימים בתקופת הניסיון" |
| Trial ending | 1 day left | "מחר מסתיימת תקופת הניסיון!" |
| Storage 80% | At 80% | "נשאר לך מעט מקום אחסון" |
| Storage 95% | At 95% | "המקום כמעט נגמר! שדרג עכשיו" |
| Jobs 80% | 40/50 jobs | "השתמשת ב-80% מהעבודות החודשיות" |
| Subscription | 7 days before | "המנוי שלך מתחדש בעוד 7 ימים" |

---

## Section 15: Admin Dashboard (for Lilach — app owner)

**#18 — Owner admin panel**
Separate web dashboard (not in the app) showing:
- All registered contractors and their info
- Subscription status per user (free trial / active / expired)
- Days remaining per user
- Monthly revenue from subscriptions
- User activity stats
- Ability to manually extend or cancel subscriptions

*Built as a web app connected to the same Supabase database.*

---

## Build Order (Claude Code)

1. React Native app scaffold + Supabase connection
2. Google Sign-In (only) + free trial logic
3. Home screen + monthly dashboard
4. Job management (add, edit, delete, multiple work types)
5. Money screen (full breakdown, worker costs, editable)
6. Workers screen with salaries + delete option
7. Materials screen + delete option
8. Quote builder + remote signature link flow
9. Completed jobs screen + filters + delete option
10. ~~Summary dashboard tab~~ *(REMOVED)*
11. Notifications (working, tap to navigate)
12. Settings (fully editable profile)
13. Paywall screen (subscription after trial)
14. Admin web dashboard

---

## Change Log

**Demo Review #2 Changes:**
- Removed Summary tab from navigation
- Google Sign-In only (removed manual login)
- Added "Skip" to onboarding popup
- Changed tab order in Job Detail (Info → Materials → Workers → Money)
- Quote button only in Money tab
- Added phone fields (2-3) and email to Info tab
- Removed WhatsApp button from Info tab
- Work items total must equal total job amount
- Added delete options for: workers, materials, work items, quotes, completed jobs
- Changed dashboard "גבוי" to "שולם" with percentage
- Fixed new job not appearing bug
- Quotes tab: filter at TOP by date, sort newest first
- Quote buttons: green "שלח לחתימה בוואצאפ", PDF print, PDF save
- Logout goes to main login page
- ₪400 plan: clarify workers/users limits
- After payment: show renewal date

**Demo Review #3 Changes:**
- Jobs now appear in ALL months they span (April-May job shows in both months)
- New jobs default to today's date if no dates specified
- Removed duplicate "💬 שלח" WhatsApp button from quote screen (was confusing)
- Quote screen now has 4 clean buttons: Print, PDF, Send for Signature, Close

**Demo Review #4 Changes:**
- Added Email field to Settings screen
- Delete quote also deletes the associated job (with confirmation)
- Added Database Limits section (#36-39)
- Free trial limits: 10 jobs, 10 quotes, 5 workers, 1 device
- Solo plan (150 NIS): 50 jobs/month, 3 devices, 500 MB storage
- Device limit: block new device login, user must manually logout from other device
- Added "Manage Devices" screen in Settings
- Team plan (400 NIS): Unlimited jobs, 5 users, 6 devices, 5 GB storage
- Photo compression to 500KB max before upload
- Storage warnings at 80% capacity
- Storage limit paywall: same flow as trial expiration (redirect to upgrade)
- Added complete Upgrade/Paywall Flow section (#41-46)
- All paywall triggers: trial expired, storage limit, jobs limit, quotes limit, subscription expired
- Unified paywall behavior for all triggers
- Upgrade screen UI with both plans
- Warning notifications before blocking (7 days, 80%, 95%)
- Subscription renewal flow with auto-renew toggle
- Downgrade flow (#48): keep existing data, can't add new until under limit
- Cancellation (#49): read-only mode (view but not edit)
- Data retention: 30 days (free trial), 1 year (paid users)
- Grace period (#50): 3 days full access after expiration
- Team plan (#51): share credentials, same permissions as owner
- Payment (#52): Israeli provider (Tranzilla/PayPlus)
- Mid-month upgrade (#53): prorated billing

---

## Section 16: Business & Legal *(NEW)*

**#54 — Terms of Service & Privacy Policy**
- Required for Google Play submission
- NOT needed for demo phase
- Claude will write both documents before Google Play submission
- Contents needed:
  - Terms of Service: usage rules, payment terms, cancellation policy, liability limits
  - Privacy Policy: what data collected, how stored (Supabase), user rights (GDPR-style)
- No lawyer needed - use standard templates adapted for Israeli market

**#55 — Support**
- WhatsApp support: 24/7 availability
- Response time: as fast as possible
- Support number shown in Settings screen
- Future: add in-app chat or ticket system

---

## Section 17: Features for Later Versions *(NEW)*

**#56 — NOT in first build (future roadmap)**

| Feature | Description | Priority |
|---------|-------------|----------|
| Misgeret (permits) | Auto-fill government permit forms for 2022 law compliance | Medium |
| Subcontractor portal | Invite subcontractors to view their tasks | Low |
| Cash flow forecasting | Show "בעוד 7 ימים צפוי להיכנס ₪15,000" predictions | Medium |
| Reports for tax | Export monthly/yearly reports to Excel/PDF for accountant | High |
| iOS version | iPhone app - Android first | After Android success |
| Russian language | Add Russian UI | After Hebrew stable |
| Arabic language | Add Arabic UI | After Hebrew stable |

---

## Section 18: Technical Decisions *(NEW)*

**#57 — Offline mode**
- NO offline support in first version
- If no internet → show error message: "אין חיבור לאינטרנט. נסה שוב"
- Future: save locally and sync when connected

**#58 — WhatsApp integration**
- Demo: use deep links (wa.me/...) - opens WhatsApp with pre-filled message
- Production: same approach (no WhatsApp Business API needed)
- User taps button → WhatsApp opens with quote link ready to send

**#59 — Push notifications (real app)**
- Job ending soon (3 days before) ✅
- Job overdue ✅
- Quote signed by client ✅
- NOT included: payment reminders, marketing notifications

**#60 — Data export before deletion**
- Before data deleted (30 days for trial, 1 year for paid):
  - Send email warning 7 days before deletion
  - Allow user to download all data (JSON or PDF)
  - Export includes: jobs, quotes, client info, photos
- Button in Settings: "הורד את כל המידע שלי"

---

## Section 19: Launch Plan *(NEW)*

**#61 — Platform**
- Android only (Google Play)
- NO iOS in first version
- Cost: $25 Google Play developer fee

**#62 — Languages**
- Hebrew only (עברית) in first version
- RTL (right-to-left) layout
- Russian/Arabic: future versions based on demand

**#63 — Beta testing**
- Before Google Play launch:
  - Share demo link for feedback
  - Build APK for real device testing (5-10 contractors)
  - Collect feedback and fix bugs
- Beta testers: find via Facebook groups, WhatsApp groups of contractors

---

## Change Log (continued)

**Demo Review #5 Changes:**
- Added Terms of Service & Privacy Policy section (for later, not demo)
- Support: 24/7 WhatsApp availability
- Misgeret permits: NOT in first build (too complex)
- Subcontractor portal: NOT in first build
- Cash flow forecasting: later version
- Tax reports export: later version
- Offline mode: NO - show error if no internet
- Push notifications: job ending, job overdue, quote signed
- Data export: yes, before deletion
- Platform: Android only (Google Play)
- Languages: Hebrew only first
- Beta testing: demo + APK for 5-10 contractors

---

## Bug Fixes (April 21, 2026)

**Navigation & UI:**
1. ✅ Fixed TC-024/025: Month navigation arrows corrected for RTL (left arrow now goes forward, right goes back)
2. ✅ Fixed back button position: Moved to physical left side (top-left) for RTL layout
3. ✅ Fixed TC-098: Changed work item delete button from ✕ to 🗑 icon for consistency

**Functionality:**
4. ✅ Fixed Money tab quotes bug: Quotes now work with workAmounts assigned per work item, not just explicit quoteItems
5. ✅ Fixed TC-213: Logo now appears in quote preview (fixed editProfile initialization bug)

**Demo Simulations:**
6. ✅ Added simulation buttons for trigger tests:
   - TC-232: Storage limit reached (100%)
   - TC-233: Jobs limit reached
   - TC-234: Quotes limit reached
   - TC-235: Subscription expired

**Version 1 Scope:**
7. ✅ Removed ₪400/month Team plan from first version (postponed to Version 2)
   - Only ₪150/month Solo plan available at launch
   - Team features (multiple users, higher limits) deferred to V2

---

*Timeline: ~4 weeks at 2-3 hours/day with Claude Code*
