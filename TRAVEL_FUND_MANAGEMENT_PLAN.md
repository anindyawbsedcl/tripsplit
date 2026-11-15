# Travel Fund Management Web App — Product & Implementation Plan

## 1. Product vision

Build a responsive web app that helps friends, families, and small groups plan trips, record shared expenses, track who paid, split costs fairly, and settle balances with minimal effort.

The product should feel lightweight and friendly rather than like an accounting system. The central promise is:

> Plan the trip, track the money, settle fairly, and keep the memories.

The reference design presents the product as **TripSplit**. That name can be retained as a working product name or changed later.

## 2. Goals and non-goals

### Goals

- Create and manage multiple trips.
- Add trip members and identify the trip administrator.
- Record expenses with title, category, amount, payer, and participants.
- Support equal, custom, and item-based splits.
- Calculate each member’s net balance automatically.
- Show simple settlement instructions that minimize the number of payments.
- Provide a dashboard with totals, recent expenses, and category analytics.
- Work well on desktop, tablet, and mobile browser sizes.
- Keep the first release simple enough to validate with real travel groups.

### Non-goals for the first release

- Banking or payment-provider transfers.
- Automatic bank statement imports.
- Foreign-exchange settlement across multiple currencies in one trip.
- Full accounting, invoices, tax reports, or business expense workflows.
- Native mobile applications.
- Public social feeds or trip booking.

## 3. Users and permissions

### Trip admin

The person who creates the trip. The admin can edit trip details, invite or remove members, correct expenses, and close or reopen settlement.

### Trip member

A participant who can view the trip, add expenses, edit their own expenses, and see settlement results. The exact permission for editing other members’ expenses should be configurable later.

### Guest or invite recipient

An invited person who can join a trip after authentication or through a secure invite link. A guest should not see trips they do not belong to.

## 4. Information architecture

The desktop layout should follow the screenshot’s left navigation pattern. On small screens it should become a bottom navigation bar.

Primary navigation:

1. **Trips** — all trips and trip creation.
2. **Members** — members for the active trip.
3. **Expenses** — expense list, filters, and add expense.
4. **Settlement** — balances and payment instructions.
5. **Reports** — charts and summaries.
6. **Settings** — trip settings, profile, notifications, and data controls.

The active trip should remain visible in the page header, with an easy trip switcher.

## 5. Core user journeys

### Journey A: Create a trip

1. User opens **Trips**.
2. User selects **Create Trip**.
3. User enters trip name, destination, start date, end date, currency, and optional cover image.
4. User becomes the trip admin.
5. App opens the trip overview with an onboarding checklist:
   - Add members.
   - Add the first expense.
   - Review settlement.

### Journey B: Add members

1. Admin opens the **Members** tab.
2. Admin selects **Add Member**.
3. Admin enters name and optional email, phone, avatar, or invite method.
4. App creates the member and shows their participation status.
5. Invited members can accept from a secure link.

For the first MVP, manual member creation should be supported even if invitations are not yet configured.

### Journey C: Add an expense

1. User selects **Add Expense** from the trip header, overview, or expenses tab.
2. User enters expense title and total amount.
3. User selects a category: Food, Transport, Stay, Sightseeing, Shopping, or Other.
4. User selects who paid.
5. User selects split type:
   - Equal — divide equally among selected participants.
   - Custom — enter each participant’s share.
   - By item — assign line items to participants.
6. User optionally adds date, note, receipt image, and location.
7. App validates that shares equal the total amount.
8. App saves the expense and recalculates balances.

### Journey D: Review settlement

1. User opens the **Settlement** tab.
2. App shows each member’s net position:
   - Receives money.
   - Pays money.
   - Settled.
3. App generates suggested transfers that settle the group with as few payments as practical.
4. User can mark a transfer as paid, undo it, or simplify/recalculate the plan.
5. When all balances are resolved, show the success state from the reference design.

### Journey E: Review reports

1. User opens **Reports**.
2. App shows total spend, spending by category, spend over time, and spend per member.
3. User can filter by date range, category, payer, and member.
4. User can export a CSV in a later MVP phase.

## 6. Screens and UI requirements

### 6.1 Landing page

Use the visual direction from the screenshot:

- Travel imagery with a clean, optimistic hero.
- Headline focused on planning and fairness.
- Primary CTA: **Create your first trip**.
- Secondary CTA: **Join a trip**.
- Three-step explanation: Create trip → Add expenses → Settle fairly.
- Responsive design that does not rely on a large hero image on narrow screens.

### 6.2 Authentication

- Sign up, sign in, sign out, and password reset.
- Optional social login can be added after the core flow.
- Invite links must require authentication before sensitive trip data is shown.

### 6.3 Trips list

Match the screenshot’s card-based trip list:

- Cover image or generated destination gradient.
- Trip name and destination.
- Date range.
- Number of members.
- Total spent.
- Settlement status.
- Overflow menu for edit, archive, or delete.
- Clear **+** action for creating a trip.

Empty state should explain the value and provide a prominent create action.

### 6.4 Trip overview

Desktop layout:

- Large cover/banner area with trip name, destination, dates, member avatars, and edit action.
- Tab bar: Overview, Members, Expenses, Settlement, Reports.
- Summary cards:
  - Total expense.
  - Total payments.
  - Unsettled amount.
- Recent expenses list.
- Expense-by-category donut chart.
- Quick actions for adding members and expenses.

Mobile layout:

- Compact header with trip name and menu.
- Horizontal tabs or segmented navigation.
- Summary cards stacked in one column.
- Floating or sticky **Add Expense** action.

### 6.5 Members screen

- Member list with avatar, name, role, paid amount, owed amount, and net balance.
- Admin indicator.
- Add member button.
- Remove or edit actions with confirmation.
- Invite status when invitations are enabled.

### 6.6 Expenses screen

- Expense list grouped by date.
- Each row shows title, category icon, payer, participants, date, and amount.
- Search and filters.
- Edit and delete actions subject to permissions.
- Empty state with a sample explanation.

### 6.7 Add/edit expense screen

Required fields:

- Expense title.
- Category.
- Total amount.
- Currency display.
- Paid by.
- Participants.
- Split type.

Optional fields:

- Expense date.
- Note.
- Receipt upload.
- Location.
- Tags.

Validation:

- Amount must be positive and use valid decimal precision.
- At least one participant is required.
- Custom and item shares must total exactly the expense amount.
- Payer must be a trip member.
- Changes must show a clear unsaved state before navigation.

### 6.8 Settlement screen

- Settlement summary card.
- Member balance list.
- Suggested transfer list such as “Arpan pays Anindya ₹300”.
- Status for pending, paid, and cancelled transfers.
- **Simplify** action to recalculate transfers.
- **Mark as settled** action only when the user confirms.
- Celebration/success state when every transfer is complete.

### 6.9 Reports screen

- Total spend.
- Category breakdown.
- Spend trend by date.
- Spend by member.
- Largest expenses.
- Filters and export action.

## 7. Functional requirements

### Trip management

- Create, view, edit, archive, and delete trips.
- Store trip timezone and default currency.
- Support an optional destination and cover image.
- Keep archived trips read-only by default.

### Member management

- Add, edit, and remove members.
- Prevent removal if the member has financial activity unless expenses are reassigned or the trip is explicitly edited.
- Identify admin and member roles.
- Track invite acceptance when invites are enabled.

### Expense management

- Create, edit, view, and delete expenses.
- Record who paid and who shares the cost.
- Support equal, custom, and item-based splits.
- Preserve an audit trail for edits and deletions in a later phase.
- Store receipt metadata and image URL when receipt upload is enabled.

### Settlement calculation

For every trip:

1. Sum each member’s payments.
2. Sum each member’s assigned shares.
3. Calculate net balance:

   `net balance = amount paid - amount owed`

4. Members with positive balances should receive money.
5. Members with negative balances should pay money.
6. Match payers to receivers until all balances are within the currency’s smallest unit.

The algorithm should use integer minor units, such as paise or cents, to avoid floating-point errors. Settlement results must be deterministic so the same data produces the same suggestions.

Example:

- Arpan paid ₹1,000 and owes ₹700 → receives ₹300.
- Anindya paid ₹500 and owes ₹600 → pays ₹100.
- Adity paid ₹0 and owes ₹200 → pays ₹200.

Suggested transfers:

- Anindya pays Arpan ₹100.
- Adity pays Arpan ₹200.

### Data integrity rules

- Expense shares must equal the expense total.
- Every expense must belong to exactly one trip.
- Every payer and participant must belong to the same trip.
- A settlement cannot be finalized while expenses are invalid.
- Deleting or changing an expense must trigger balance recalculation.
- All monetary values must include currency context.

## 8. Recommended technical architecture

### Frontend

- Next.js with TypeScript.
- App Router for page and layout structure.
- Tailwind CSS for responsive styling.
- A component library or shared design primitives for buttons, cards, dialogs, tabs, forms, and tables.
- React Hook Form with schema validation for expense and trip forms.
- Recharts or an equivalent chart library for reports.

### Backend

- Next.js server actions or API routes for the initial application.
- PostgreSQL as the primary relational database.
- Prisma ORM for typed database access and migrations.
- Authentication using a proven auth library with email/password and invite support.
- Object storage for receipt images and trip cover images.

### Deployment

- Web app deployed to a managed Next.js host.
- Managed PostgreSQL database.
- Environment variables for database, auth, storage, and email providers.
- Automated build, lint, type-check, and migration checks in CI.

## 9. Initial data model

### User

- `id`
- `name`
- `email`
- `avatarUrl`
- `createdAt`
- `updatedAt`

### Trip

- `id`
- `name`
- `destination`
- `startDate`
- `endDate`
- `currency`
- `coverImageUrl`
- `createdById`
- `status` — active or archived
- `createdAt`
- `updatedAt`

### TripMember

- `id`
- `tripId`
- `userId` nullable for manually created members
- `displayName`
- `email` nullable
- `avatarUrl` nullable
- `role` — admin or member
- `inviteStatus`
- `createdAt`

### Expense

- `id`
- `tripId`
- `title`
- `category`
- `amountMinor`
- `currency`
- `paidByMemberId`
- `expenseDate`
- `note`
- `receiptUrl`
- `createdByUserId`
- `createdAt`
- `updatedAt`

### ExpenseShare

- `id`
- `expenseId`
- `memberId`
- `amountMinor`
- `shareType` — equal, custom, or item

### ExpenseItem

- `id`
- `expenseId`
- `description`
- `amountMinor`
- `quantity` optional

If item-based splitting becomes complex, items can initially be represented as expense shares with a clear UI and expanded into a separate table later.

### SettlementTransfer

- `id`
- `tripId`
- `fromMemberId`
- `toMemberId`
- `amountMinor`
- `currency`
- `status` — suggested, paid, cancelled
- `paidAt` nullable
- `createdAt`
- `updatedAt`

## 10. Design system direction

The screenshot suggests a bright, approachable travel product:

- Primary color: deep blue for navigation and trust.
- Accent color: teal/green for successful settlements and positive balances.
- Supporting colors: orange, red, purple, and blue for expense categories.
- Backgrounds: warm white and very light blue-gray.
- Cards: rounded corners, subtle borders, restrained shadows.
- Typography: strong, friendly display heading with highly readable body text.
- Icons: consistent outlined icons with category-specific colors.
- Imagery: mountains, beaches, or destination photography with a soft overlay for text contrast.

Accessibility requirements:

- Meet WCAG 2.2 AA contrast targets.
- Do not rely on color alone to communicate paid/owed status.
- Provide labels for every form control.
- Support keyboard navigation and visible focus states.
- Ensure charts have text summaries or accessible data tables.
- Use confirmation dialogs for destructive actions.

## 11. Security and privacy

- Enforce trip membership on every server-side read and write.
- Never trust a client-provided member or trip ID without authorization checks.
- Validate all monetary values and split totals on the server.
- Use signed URLs for private receipts.
- Do not expose email addresses to non-members.
- Rate-limit invite and authentication endpoints.
- Keep secrets only in environment variables.
- Provide account deletion and trip deletion behavior that is explicit and documented.

## 12. Error, loading, and empty states

Every main screen should define:

- Loading skeleton.
- Empty state.
- Validation error state.
- Network/server error state with retry.
- Permission-denied state.
- Success feedback after mutations.

Important user-facing messages:

- “Add at least one member before creating an expense.”
- “Your split totals ₹X, but the expense is ₹Y.”
- “This member has expenses and cannot be removed yet.”
- “Settlement is up to date.”
- “We could not save this expense. Your data is still here.”

## 13. MVP delivery phases

### Phase 0 — Foundation

- Initialize the TypeScript web project.
- Configure styling, linting, formatting, environment variables, and testing.
- Create the application shell, navigation, responsive layout, and design tokens.
- Add authentication scaffolding.

### Phase 1 — Trips and members

- Create the database schema and migrations.
- Implement trip creation and trips list.
- Implement trip overview header and tabs.
- Add manual member management.
- Add authorization for trip access.

### Phase 2 — Expenses

- Implement expense list and filters.
- Implement equal and custom split flows.
- Add expense edit/delete.
- Add validation and server-side recalculation.
- Add recent expense dashboard card.

### Phase 3 — Settlement

- Implement balance calculation service.
- Implement deterministic suggested transfers.
- Add settlement UI and mark-as-paid states.
- Add recalculation after every expense mutation.
- Add settled success state.

### Phase 4 — Reports and visual polish

- Add category donut chart and summary metrics.
- Add spending trend and member breakdown.
- Add responsive polish based on screenshot direction.
- Add cover image support and improved empty states.

### Phase 5 — Collaboration and hardening

- Add invite links and email invitations.
- Add receipt uploads.
- Add audit log for financial changes.
- Add CSV export.
- Add end-to-end tests and production monitoring.

## 14. Testing strategy

### Unit tests

- Equal split rounding.
- Custom split validation.
- Item-based split totals.
- Balance calculation.
- Settlement minimization.
- Currency minor-unit handling.

### Integration tests

- Create trip and add members.
- Add expense and verify database shares.
- Edit expense and verify recalculated balances.
- Authorization for members and non-members.
- Mark settlement transfers as paid.

### End-to-end tests

- New user creates a trip.
- User adds members.
- User records several expenses.
- User reviews and completes settlement.
- Responsive navigation works on desktop and mobile viewport sizes.

### Manual QA checklist

- Test with one member, two members, and many members.
- Test zero, decimal, and large currency amounts.
- Test uneven custom shares.
- Test deleting an expense after settlement suggestions exist.
- Test time zones around trip dates.
- Test slow network and failed saves.
- Test keyboard-only and screen-reader-friendly interaction.

## 15. Analytics and success metrics

Track product events without collecting unnecessary financial details:

- Trip created.
- Member added.
- Expense created.
- Expense split type selected.
- Settlement viewed.
- Transfer marked paid.
- Trip settled.

Initial success metrics:

- Percentage of created trips that add at least one expense.
- Time from trip creation to first expense.
- Percentage of active trips reaching settlement.
- Number of expenses corrected or deleted due to confusion.
- Successful completion rate of the add-expense form.

## 16. Definition of done for the MVP

The MVP is ready when:

- A signed-in user can create a trip and add members.
- A member can create an expense using equal or custom splitting.
- The app correctly recalculates each member’s balance after every change.
- The settlement screen produces understandable suggested transfers.
- Users can mark transfers as paid and see the trip’s settled state.
- All trip data is protected by server-side authorization.
- Core flows work on mobile and desktop layouts.
- Unit, integration, and critical end-to-end tests pass.
- The app has usable loading, error, empty, and success states.

## 17. Recommended first implementation order

1. Create the application shell and responsive navigation.
2. Implement the database schema and authentication boundary.
3. Build Trips list and Create Trip.
4. Build Members management.
5. Build Add Expense with equal splitting.
6. Add custom splitting and validation.
7. Implement the balance and settlement service.
8. Build Settlement UI and paid states.
9. Add dashboard metrics and category chart.
10. Add polish, accessibility, tests, and deployment configuration.

This sequence delivers a usable travel fund tracker early while keeping the financial rules centralized and testable before adding optional features such as receipts, invitations, exports, and richer reports.
