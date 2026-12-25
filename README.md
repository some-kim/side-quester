# SideQuest — Money Challenge

Mobile-first Expo / React Native / TypeScript starter for the same web and native iOS application. The design is a prototype, not a financial service.

## Run the demo

1. Install Node.js (a supported LTS) and npm; install an SDK-compatible Expo Go app or use the iOS Simulator on macOS.
2. In this folder run `npm ci`.
3. Run `npm run web` for web, or `npm start` and scan the QR code to open on a device if compatible. With Xcode and a simulator, use `npm run ios`.
4. Without a Supabase configuration, the app is an interactive **fictional demo** dated February 26, 2027. Demo earnings and check-ins persist only on the same device/browser. No other person sees them. Do not enter real confidential information in the demo.
5. `npm run build:web` exports a static web build to `dist/`.

## Connect actual friend groups

1. Create a new Supabase project under your account.
2. In the SQL Editor, run the entire `supabase/schema.sql` once, followed by `supabase/social.sql`. Review the tables, member-scoped row-level security, and RPC functions. This schema targets a fresh project.
3. Copy `.env.example` to `.env.local`. Set the project URL and its **publishable or anon key**. Never put a service-role key or other secret in EXPO_PUBLIC variables; their values are bundled publicly.
4. In Authentication settings, enable email/password signup and turn **Confirm email off** for a small friend group. Supabase's built-in mailer only delivers to members of your Supabase organization, so friends would never receive a confirmation email. Turn it back on once you connect your own SMTP provider. There is no password reset in the app yet; pick passwords you will keep.
5. Restart Expo. Choose Connect account, create an account and sign in.
6. Create your challenge with its name and start/end dates. Choose a format, optionally set rules and a prize description. The group page shows a 16-character invite code; send it privately to friends.
7. Friends must run the same configured app (for web, deploy its export to your preferred static host) and sign in with their individual accounts. They enter the invite code and display name. The app reads shared records and refreshes on an interval; the database enforces group membership.
8. Verify on TWO separate accounts: create/join a group, log a transaction, validate rankings, submit a check-in, remove your own entry, and ensure a nonmember cannot read or write the group. Do this with test data before entering real amounts. The live Supabase path, including comments, awards, upload permissions and custom formats, was not deployed/tested against a real project here.

## Competition defaults

- 2027 Money Challenge, Jan 1 – Dec 31; dates configurable at creation.
- Score = gross eligible side income less associated expenses, in exact integer cents; before personal taxes.
- Only entries dated during the challenge and on or before today's Eastern date can be submitted.
- Check-ins occur in consecutive 14-day periods from the start; date boundaries use America/New_York.
- Prize board: $800, $150, $50. No transfers, custody, paid entry or automatic payouts.
- Investment cap and exclusions are group honor-system rules, not independently verified.
- Proof may be self-attested or attached privately; redact any receipts and never upload bank statements or payment credentials.
- Quarterly votes and review dates are tracked; push notifications and final reveal presentation are not yet implemented.
- All group members can view the group’s logged amounts, categories, dates, and descriptions. Use generic descriptions without sensitive details. Share invite codes carefully.

## Native distribution

The project uses Expo Router and shared UI for web/iOS. For App Store/TestFlight distribution, use an Expo and Apple Developer account, choose your final unique iOS bundle identifier (the included one is a placeholder), configure EAS, and run `npx eas-cli@latest build --platform ios`. Follow the EAS prompts for signing. Test the signed build on an iPhone before submitting it. No Apple signing credentials are included and no app has been submitted.

## Implementation

- `App.tsx` responsive dashboard, navigation, activity log, check-ins, auth and invite flow.
- `challenge.ts` scoring, date validation, competition defaults and fictional fixtures.
- `backend.ts` Supabase client and data queries.
- `supabase/schema.sql` PostgreSQL tables, policies and atomic create/join RPCs.
- `src/app/` Expo Router.
- `tests/challenge.test.mjs` unit tests for scoring and date boundaries.

## Checks

`npm run typecheck`, `npm run lint`, `npm test`, and `npm run build:web`.

Prototype limitations: no bank integrations, payments, background push notifications, moderation, password recovery/deletion workflows, or App Store review. Live backend integration requires your Supabase project and end-to-end verification.

## Version 2 — Social competition

- Five selectable scoring formats: annual net-income race, first to $1,000, five profitable income categories, 90-day Business-category sprint, and biweekly check-in consistency. The $100-to-$1,000, team, and percentage-growth formats are explicitly planned (need capitalization, team, and baseline rules).
- Profile milestones, earned badges and cumulative net-income charts.
- Group entry comments and calendar-quarter voting for most creative side hustle, best teammate and most resourceful. Members can view tallies and voting records; one vote per member/category/quarter, no self-votes.
- Rank-change alerts while the app is open. These are local in-app alerts, not push notifications or background delivery.
- Live owner-private receipt attachments with Supabase Storage policies (JPG/PNG/PDF, max 5 MB). Group members see an attachment indicator, not the underlying file. Demo attachments use a fictional placeholder and never upload a real file.
- Custom rules and optional prize descriptions at group creation; payouts are not handled by the app. The pilot’s $200 dropout agreement is shown in the demo but is not imposed on new live groups by default. Demo score-format switching does not alter the example transactions.

**Database setup:** after running `supabase/schema.sql` on a fresh Supabase project, run `supabase/social.sql` before building the configured app. The social migration uses a private proof bucket. Test membership isolation, upload permissions, comments, votes, and real multi-account flows before launch. The demo uses device-local sample data and has no real database connection.

## Host the web app for your friends (Vercel)

1. In Vercel, import this GitHub repository into a personal account. `vercel.json` sets the build command and output folder.
2. Add the environment variables `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, then deploy. If you add them later, redeploy: they are baked in at build time.
3. Send friends the link. On iPhone: Safari > Share > Add to Home Screen.

Free Supabase projects can pause after about 7 days of low activity. Watch for the warning email, and restore the project from the dashboard or use a paid plan.

## Our 2027 rules (paste into "Custom competition rules")

```text
1. No 9-5 income.
2. Earned money only. No gifts, gambling, or inheritance.
3. $1,000 cap on your own money if investing.
4. Keep proof. Save statements or receipts; anyone can ask to see them.
5. Check in every two weeks by sharing your totals.
6. No illegal actions or risking your life.
7. Quarterly bonus prizes (like "best month").
8. Final reveal party where everyone presents what they did.
9. Dropouts forfeit the $200 they put in at the beginning.
```

Prizes: `1st $800, 2nd $150, 3rd $50`
