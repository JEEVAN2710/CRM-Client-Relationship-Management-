# Enterprise CRM Frontend System

React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion frontend for the Enterprise Customer Relationship Management (CRM) System. Inspired by Salesforce, HubSpot, and Microsoft Dynamics with a unique dark-mode visual identity.

---

## Technology Stack

| Component | Technology | Version |
| :--- | :--- | :--- |
| **Framework** | React | 18.3.x |
| **Language** | TypeScript | 5.4.x |
| **Build Tool** | Vite | 5.3.x |
| **Styling** | Tailwind CSS | 3.4.x |
| **Animations** | Framer Motion | 12.x |
| **Charts** | Recharts | 3.x |
| **Routing** | React Router DOM | 6.x |
| **HTTP Client** | Axios | 1.7.x |
| **Table** | TanStack Table | 8.x |
| **Form Management** | React Hook Form | 7.x |
| **Validation** | Zod | 3.x |
| **Notifications** | React Hot Toast | 2.4.x |
| **Icons** | Lucide React | 0.395.x |

---

## Directory Structure

```
crm-system/
└── crm-frontend/
    ├── package.json // Project dependencies and npm scripts
    ├── vite.config.ts // Vite bundler configuration
    ├── tsconfig.json // TypeScript compiler configuration
    ├── tailwind.config.js // Tailwind CSS theme and custom CRM colors
    ├── postcss.config.js // PostCSS configuration for Tailwind
    ├── index.html // Main HTML template
    ├── README.md // Project documentation
    └── src/
        ├── index.css // Global styles and CRM design system utilities
        ├── main.tsx // React application entry point
        ├── App.tsx // Root router and global providers
        ├── types/
        │   └── crm.types.ts // Shared CRM domain TypeScript interfaces
        ├── data/
        │   └── mockData.ts // Static mock data for UI prototyping
        ├── layouts/
        │   ├── DashboardLayout.tsx // 3-column shell (Sidebar + Main + Queue)
        │   ├── Sidebar.tsx // Collapsible navigation sidebar
        │   ├── Topbar.tsx // Sticky top bar with search and profile
        │   └── WorkQueuePanel.tsx // Fixed work queue panel (Today/Pinned/Recent)
        ├── pages/
        │   ├── DashboardPage.tsx // Main CRM dashboard with stats and charts
        │   ├── TasksPage.tsx // Task management interface
        │   ├── LeadsPage.tsx // Leads grid and filtering view
        │   ├── ContactsPage.tsx // Contacts card grid view
        │   ├── DealsPage.tsx // Kanban pipeline board for deals
        │   ├── ReportsPage.tsx // Reports overview cards
        │   ├── AnalyticsPage.tsx // Full analytical charts and KPIs
        │   └── SettingsPage.tsx // Application settings panel
        ├── services/
        │   └── api.ts // Axios instance with JWT interceptors
        ├── utils/
        │   └── storage.ts // LocalStorage wrapper for tokens and user data
        ├── components/
        │   └── ui/
        │       ├── Badge.tsx // Reusable status and role badges
        │       ├── Modal.tsx // Glassmorphic dialog modal component
        │       ├── SearchBar.tsx // Debounced search input component
        │       ├── FilterDropdown.tsx // Filter dropdown select component
        │       ├── Pagination.tsx // Server-side pagination controls
        │       ├── EmptyState.tsx // Zero-data fallback card
        │       ├── ErrorState.tsx // Error alert card with retry action
        │       ├── Button.tsx // Styled button with loading spinner
        │       ├── Input.tsx // Text input with inline validation error
        │       ├── PasswordInput.tsx // Password field with Show/Hide toggle
        │       └── Loader.tsx // Container loading spinner
        ├── routes/
        │   ├── ProtectedRoute.tsx // Route guard for authenticated pages
        │   └── PublicRoute.tsx // Route guard for public pages (login/register)
        └── features/
            ├── auth/
            │   ├── types/index.ts // Auth domain types
            │   ├── validation/authSchema.ts // Zod validation schemas for auth forms
            │   ├── api/authApi.ts // Authentication API endpoints
            │   ├── context/AuthContext.tsx // React Context for global auth state
            │   ├── hooks/useAuth.ts // Hook to consume AuthContext
            │   ├── pages/LoginPage.tsx // Login page component
            │   └── pages/RegisterPage.tsx // Registration page component
            ├── user/
            │   ├── types/user.types.ts // User management domain types
            │   ├── validation/userSchemas.ts // Zod validation schemas for user forms
            │   ├── api/userApi.ts // User management API endpoints
            │   ├── services/userService.ts // Abstraction layer for user API calls
            │   ├── hooks/useUsers.ts // Hooks for user data fetching and mutations
            │   ├── components/
            │   │   ├── UserBadge.tsx // Specific badge for user roles
            │   │   ├── UserFilterBar.tsx // Filter bar for the users list
            │   │   ├── UserDeleteModal.tsx // Confirmation modal for deleting users
            │   │   └── UserForm.tsx // Reusable form for creating/editing users
            │   └── pages/
            │       ├── UsersListPage.tsx // Data table view of all users
            │       ├── CreateUserPage.tsx // Page for creating a new user
            │       ├── EditUserPage.tsx // Page for editing an existing user
            │       └── UserDetailPage.tsx // Detailed view of a single user profile
            ├── customer/
            │   └── pages/
            │       └── CustomerDetailPage.tsx // Detailed view of a customer including related deals
            ├── contact/
            │   ├── hooks/useContacts.ts // Hook for managing contacts
            │   └── pages/
            │       └── ContactDetailPage.tsx // Detailed view of a contact including associated deals
            ├── lead/
            │   └── components/
            │       └── ConvertLeadDialog.tsx // Dialog for converting a lead, optionally creating a deal
            ├── deal/
            │   └── api/dealApi.ts // Deal management API endpoints
            └── dashboard/
                └── api/dashboardApi.ts // Dashboard metrics API endpoints
```

---

## Application Routing

| Route | Component | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `/` | Redirect → `/dashboard` | ✅ | Root redirect |
| `/login` | `LoginPage` | ❌ | JWT login form |
| `/register` | `RegisterPage` | ❌ | New account registration |
| `/dashboard` | `DashboardPage` | ✅ | Main CRM dashboard |
| `/tasks` | `TasksPage` | ✅ | Task management |
| `/leads` | `LeadsPage` | ✅ | Lead tracking |
| `/contacts` | `ContactsPage` | ✅ | Contact directory |
| `/deals` | `DealsPage` | ✅ | Deal pipeline |
| `/reports` | `ReportsPage` | ✅ | Sales reports |
| `/analytics` | `AnalyticsPage` | ✅ | Revenue analytics |
| `/settings` | `SettingsPage` | ✅ | App configuration |
| `/users` | `UsersListPage` | ✅ | User management |
| `/users/create` | `CreateUserPage` | ✅ | Create user form |
| `/users/:id` | `UserDetailPage` | ✅ | User detail view |
| `/users/:id/edit` | `EditUserPage` | ✅ | Edit user form |
| `*` | Redirect → `/dashboard` | — | Fallback redirect |

---

## Design System (`tailwind.config.js` + `index.css`)

### Custom Color Palette (`crm.*`)

| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| `crm-bg` | `#17191F` | Page background |
| `crm-surface` | `#1B1D24` | Topbar, panels |
| `crm-card` | `#20232B` | Card backgrounds |
| `crm-border` | `#303440` | Borders & dividers |
| `crm-primary` | `#5B7FFF` | Buttons, active states, links |
| `crm-primary-hover` | `#4A6AE8` | Button hover state |
| `crm-success` | `#22C55E` | Success badges & indicators |
| `crm-danger` | `#EF4444` | Error, delete actions |
| `crm-warning` | `#F59E0B` | Warning, pending states |
| `crm-text` | `#F5F5F5` | Primary text |
| `crm-muted` | `#A3A8B8` | Secondary / muted text |
| `crm-accent` | `#7C3AED` | Accent highlights |

### CSS Utility Classes

| Class | Purpose |
| :--- | :--- |
| `.crm-card` | Card shell with dark bg, border, and box shadow |
| `.crm-surface` | Surface panel background |
| `.crm-sidebar-item` | Sidebar nav link base style |
| `.crm-sidebar-item:hover` | Nav link hover (blue tint bg) |
| `.crm-sidebar-item.active` | Active nav link (blue text + tinted bg) |
| `.crm-stat-card` | Animated KPI stat card with gradient |

### Status Badge Color Mapping

| Status | Tailwind Classes |
| :--- | :--- |
| `todo` | `bg-slate-700 text-slate-300` |
| `in-progress` | `bg-blue-500/15 text-blue-400` |
| `review` | `bg-amber-500/15 text-amber-400` |
| `done` | `bg-emerald-500/15 text-emerald-400` |
| `low` priority | `bg-slate-700 text-slate-300` |
| `medium` priority | `bg-yellow-500/15 text-yellow-400` |
| `high` priority | `bg-orange-500/15 text-orange-400` |
| `urgent` priority | `bg-red-500/15 text-red-400` |

---

## Detailed Component & Function Reference

### 1. Types (`src/types/crm.types.ts`)

Defines all TypeScript interfaces for CRM domain entities used across pages and mock data.

#### Type Aliases
- **`TaskStatus`**: `'todo' | 'in-progress' | 'review' | 'done'`
- **`TaskPriority`**: `'low' | 'medium' | 'high' | 'urgent'`
- **`LeadStatus`**: `'new' | 'contacted' | 'qualified' | 'lost'`
- **`DealStage`**: `'prospecting' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost'`
- **`ActivityType`**: `'call' | 'meeting' | 'email' | 'task'`

#### Interfaces

| Interface | Key Fields |
| :--- | :--- |
| `CRMTask` | `id`, `title`, `description`, `status`, `priority`, `assignee`, `dueDate`, `tags[]`, `progress`, `createdAt` |
| `CRMLead` | `id`, `name`, `company`, `email`, `phone`, `status`, `source`, `value`, `assignee`, `createdAt` |
| `CRMContact` | `id`, `name`, `email`, `phone`, `company`, `role`, `avatar`, `lastContact`, `tags[]` |
| `CRMDeal` | `id`, `title`, `company`, `value`, `stage`, `probability`, `assignee`, `closeDate`, `createdAt` |
| `CRMMeeting` | `id`, `title`, `participants[]`, `date`, `time`, `duration`, `location`, `status` |
| `CRMCall` | `id`, `contact`, `company`, `duration`, `direction`, `outcome`, `date`, `notes` |
| `CRMCampaign` | `id`, `name`, `type`, `status`, `budget`, `spent`, `leads`, `conversions`, `startDate`, `endDate` |
| `NavItem` | `id`, `label`, `icon`, `path`, `badge?`, `group` |
| `StatCard` | `label`, `value`, `change`, `changeLabel`, `icon`, `color` |

---

### 2. Mock Data (`src/data/mockData.ts`)

Provides static seed data for all CRM entities (5 items each) and chart datasets. No backend calls are made in dashboard pages — all data is imported directly from this file.

#### Exported Collections (5 items each)

| Export | Type | Description |
| :--- | :--- | :--- |
| `mockTasks` | `CRMTask[]` | Tasks spanning all statuses & priorities |
| `mockLeads` | `CRMLead[]` | Leads from multiple countries & sources |
| `mockContacts` | `CRMContact[]` | Key business contacts with roles |
| `mockDeals` | `CRMDeal[]` | Deals across all 5 pipeline stages |
| `mockMeetings` | `CRMMeeting[]` | Scheduled & completed meetings |
| `mockCalls` | `CRMCall[]` | Inbound & outbound call log entries |
| `mockCampaigns` | `CRMCampaign[]` | Multi-channel marketing campaigns |

#### Chart Data Exports

| Export | Shape | Usage |
| :--- | :--- | :--- |
| `revenueChartData` | `{ month, revenue, target }[]` | 6-month Revenue vs Target AreaChart |
| `pipelineData` | `{ stage, value, deals }[]` | Pipeline stage BarChart |

---

### 3. Layout System (`src/layouts/`)

#### `DashboardLayout.tsx` — Application Shell
Wraps all authenticated CRM pages in a full-viewport (`100vh`) 3-column layout.
- Manages `collapsed` boolean state for the sidebar and passes it down to `<Sidebar />`.
- Renders: `<Sidebar />` → `<WorkQueuePanel />` → `<Topbar />` + `<Outlet />` (main content area).
- Main content area has `overflow-y-auto` and `p-6` padding.

#### `Sidebar.tsx` — Collapsible Navigation
Animated sidebar using Framer Motion width transition (`240px` expanded / `64px` collapsed).
- **Company logo**: Blue shield icon + "CRM Pro" text (hidden when collapsed).
- **Workspace switcher**: Dropdown-style workspace selector.
- **Navigation Groups**:
  - **Workspace**: Dashboard (LayoutDashboard), Work Queue (Inbox)
  - **Sales**: Leads (Target, badge: 5), Contacts (Users2), Deals (Handshake)
  - **Marketing**: Campaigns (Megaphone)
  - **Operations**: Tasks (CheckSquare, badge: 3), Meetings (CalendarClock), Calls (Phone)
  - **Insights**: Reports (BarChart3), Analytics (TrendingUp)
  - **System**: Settings (Settings2)
- **Bottom section**: Notification button, user avatar (initials), name, logout button.
- **Collapse toggle**: ChevronLeft/Right button; section group labels hidden when collapsed.
- **Active state**: Reads current path via `useLocation()` to highlight active nav item.
- **Micro-animations**: `whileHover={{ x: 2 }}` and `whileTap={{ scale: 0.98 }}` on nav items.

#### `Topbar.tsx` — Sticky Top Bar
Glassmorphic bar (`backdrop-blur-md`, `bg-crm-surface/80`) fixed at the top of the main content area.
- **Left**: Dynamic breadcrumb trail based on current route.
- **Center**: Global search input (read-only placeholder with Cmd+K hint).
- **Right**:
  - Settings gear icon.
  - Profile dropdown: Avatar initials, name, email, links to Profile / Settings / Logout. Animated with Framer Motion `opacity` + `y` translate.

#### `WorkQueuePanel.tsx` — Work Queue Sidebar
Fixed-width `280px` panel on the left of the main content showing contextual work items.
- **Work Items**: List of active Tasks and Meetings grouped by priority, due date, and assignee.
- Clicking an item highlights it with a tinted background.
- Scrollable content area with custom dark scrollbar.

---

### 4. Pages (`src/pages/`)

#### `DashboardPage.tsx` — Main CRM Dashboard
The primary landing page after login. All sections are animated with Framer Motion staggered entry (`opacity: 0 → 1`, `y: 20 → 0`).

- **Stats Row** (4 KPI cards):

  | Card | Value | Icon | Glow Color |
  | :--- | :--- | :--- | :--- |
  | Total Revenue | $532,000 (+18.4%) | TrendingUp | Blue |
  | Open Leads | 5 active (+12%) | Target | Purple |
  | Deals Won | 4 deals / $210,000 | Trophy | Green |
  | Active Tasks | 3 in-progress / 1 overdue | CheckSquare | Amber |

- **Charts Row**:
  - **Revenue vs Target** (`AreaChart`): 6-month area chart with `#5B7FFF` stroke and `rgba(91,127,255,0.15)` gradient fill. Tooltip + Legend.
  - **Pipeline Stages** (`BarChart`): Horizontal bar chart of deal pipeline stages from `pipelineData`. Tooltip.

- **Bottom Row**:
  - **Recent Deals** table: Title, Company, Value, Stage badge, Close date (from `mockDeals`).
  - **Upcoming Meetings** list: Time, Title, Participants initials avatar stack (from `mockMeetings`).

#### `TasksPage.tsx` — Task Management (TanStack Table)
Full-featured task table with server-side-style controls.

- **Header**: "Tasks" H1 title + "+ New Task" primary button.
- **Toolbar**: Global search input, Status filter dropdown, Priority filter dropdown, Column visibility toggle.
- **TanStack Table Columns**:

  | Column | Feature |
  | :--- | :--- |
  | Checkbox | Row selection |
  | Title | With description sub-text |
  | Status | Colored badge |
  | Priority | Colored badge |
  | Assignee | Initials avatar + name |
  | Due Date | Formatted; red if overdue |
  | Progress | Animated progress bar |
  | Actions | Edit (Pencil) + Delete (Trash) icon buttons |

- **Features**: Column sorting (all columns), global filter, pagination (5 rows/page), sticky header, hover row highlight.
- **Empty state**: Icon + message when no results match filters.

#### `LeadsPage.tsx` — Lead Management
Grid card view with filtering.

- **Header stats bar**: Total Leads, Qualified, Contacted, New counts.
- **Filter tabs**: All | New | Contacted | Qualified | Lost (pill tabs).
- **Search**: Filter by name or company.
- **Lead cards** (2-column grid): Name, Company, Email, Phone, Status badge, Source tag, Value (formatted USD), Assignee, Created date, View/Edit action buttons.
- **Empty state**: Shown when filtered list is empty.

#### `ContactsPage.tsx` — Contact Directory
Card grid of business contacts.

- **Header**: Total contact count.
- **Contact cards** (3-column on lg, 2-column on md):
  - Avatar circle with initials (hash-based color from CRM palette).
  - Name (bold), Role, Company.
  - Email and Phone with icon.
  - Tags list.
  - Last contact date.
  - Action buttons (Message, Edit).

#### `DealsPage.tsx` — Deal Pipeline (Kanban)
Visual Kanban board grouped by deal stage.

- **Pipeline summary bar**: Total pipeline value + deal count per stage.
- **5 stage columns**: Prospecting | Proposal | Negotiation | Closed Won | Closed Lost.
  - Each column has a colored top border accent.
- **Deal cards**: Title, Company, Value (large bold), Probability % badge, Assignee initials, Close date.
- Stage totals displayed in each column header.

#### `ReportsPage.tsx` — Reports Overview
Three report category cards with mini chart thumbnails.

- **Sales Performance**: Revenue metrics with mini line chart visual.
- **Lead Conversion**: Funnel analytics with conversion rate.
- **Campaign ROI**: Marketing spend vs return with mini bar chart.
- Each card has: Icon, Title, Description, "View Report" CTA button.

#### `AnalyticsPage.tsx` — Analytics Dashboard
Full-width analytical charts and KPI summary.

- **Revenue AreaChart**: Full-width 6-month chart from `revenueChartData`.
- **Pipeline BarChart**: Stage-wise deal value bar chart from `pipelineData`.
- **KPI Summary Row** (4 metrics):

  | KPI | Value |
  | :--- | :--- |
  | Avg Deal Size | $106,400 |
  | Win Rate | 44.4% |
  | Avg Sales Cycle | 32 days |
  | Lead Conversion Rate | 26% |

#### `SettingsPage.tsx` — Application Settings
Tabbed settings panel.

- **Left nav tabs**: General | Profile | Notifications | Security | Integrations | Billing.
- **General tab** (default):
  - Company Name text input.
  - Time Zone select.
  - Currency select.
  - Language select.
  - Dark/Light theme animated toggle switch.
  - "Save Changes" primary button.
- Other tabs display a "coming soon" placeholder panel.

---

### 5. Core Services & Utilities

#### `src/services/api.ts` — Axios Instance & Interceptors
- **`api`**: Reusable Axios instance with `baseURL: http://localhost:8080`.
- **Request Interceptor**: Reads token via `storage.getToken()` and appends `Authorization: Bearer <token>` to all outgoing requests.
- **Response Interceptor**: On HTTP `401 Unauthorized`, clears `localStorage` via `storage.clearStorage()` and redirects to `/login`.

#### `src/utils/storage.ts` — LocalStorage Helper
- **`getToken()` / `setToken(token)` / `removeToken()`**: Reads, stores, or removes JWT access token.
- **`getUser()` / `setUser(user)` / `removeUser()`**: Parses or persists logged-in user profile.
- **`clearStorage()`**: Clears both token and user from `localStorage`.

---

### 6. UI Components (`src/components/ui/`)

| Component | Description |
| :--- | :--- |
| `Badge.tsx` | Status pills (`Active` = Green, `Inactive` = Amber, `Deleted` = Red) and role tags (`ADMIN` = Purple, `MANAGER` = Blue, `SALES` = Amber, `SUPPORT` = Green) |
| `Modal.tsx` | Glassmorphic modal with backdrop blur, custom title, action buttons, escape key close, and loading spinner |
| `SearchBar.tsx` | Text search input with clear (`X`) button |
| `FilterDropdown.tsx` | Styled select dropdown for Role/Status filtering |
| `Pagination.tsx` | Server-side pagination bar: current range, page numbers, prev/next, rows-per-page (10/20/50/100) |
| `EmptyState.tsx` | Empty state card with icon and message |
| `ErrorState.tsx` | API failure card with retry callback |
| `Button.tsx` | Button component with loading spinner |
| `Input.tsx` | Input with inline validation error text |
| `PasswordInput.tsx` | Password field with Show/Hide toggle |
| `Loader.tsx` | Container-level loading spinner |

---

### 7. Route Guards (`src/routes/`)

#### `ProtectedRoute.tsx`
- Reads auth state from `AuthContext`.
- If not authenticated → redirects to `/login`.
- If authenticated → renders `<Outlet />` (child routes).

#### `PublicRoute.tsx`
- If already authenticated → redirects to `/dashboard`.
- If not authenticated → renders `<Outlet />` (login/register pages).

---

### 8. Phase 1 — Authentication Feature (`src/features/auth/`)

#### `authSchema.ts`
- **`loginSchema`**: Zod schema validating `email` (`@Email`) and `password` (`min 6 chars`).

#### `authApi.ts`
- **`loginApi(data)`**: `POST /api/auth/login` → returns `{ token, user }`.
- **`registerApi(data)`**: `POST /api/auth/register` → returns `{ token, user }`.

#### `AuthContext.tsx` — React Context
- **`AuthProvider`**: Wraps the entire application; reads token/user from `storage` on mount.
- **`login(token, user)`**: Saves credentials to storage and updates context state.
- **`logout()`**: Clears storage and sets state to unauthenticated.
- **`isAuthenticated`**: Boolean derived from presence of a valid token in context.

#### `useAuth.ts`
- **`useAuth()`**: Consumes `AuthContext`; throws if used outside `<AuthProvider />`.

#### `LoginPage.tsx`
- React Hook Form + Zod (`loginSchema`) validated form.
- On submit: calls `loginApi()`, saves credentials via `AuthContext.login()`, redirects to `/dashboard`.
- Shows toast on error. Link to `/register`.

#### `RegisterPage.tsx`
- React Hook Form + Zod validated form with fields: First Name, Last Name, Email, Password.
- On submit: calls `registerApi()`, saves credentials, redirects to `/dashboard`.
- Shows toast on success/error. Link to `/login`.

---

### 9. Phase 2 — User Management Feature (`src/features/user/`)

#### `user.types.ts`
TypeScript definitions for `User`, `CreateUserParams`, `UpdateUserParams`, `UserFilterCriteria`, `PaginatedResponse<T>`.

#### `userSchemas.ts`
- **`createUserSchema`**: Zod validation for `firstName`, `lastName`, `email`, `phone`, `password`, `role`.
- **`updateUserSchema`**: Zod validation for `firstName`, `lastName`, `phone`, `role`.

#### `userApi.ts` — REST Integration

| Function | Method | Endpoint |
| :--- | :--- | :--- |
| `getUsersApi(page, size, sortBy, sortDir)` | `GET` | `/api/users` |
| `getUserByIdApi(id)` | `GET` | `/api/users/{id}` |
| `createUserApi(data)` | `POST` | `/api/users` |
| `updateUserApi(id, data)` | `PUT` | `/api/users/{id}` |
| `deleteUserApi(id)` | `DELETE` | `/api/users/{id}` |
| `activateUserApi(id)` | `PATCH` | `/api/users/{id}/activate` |
| `deactivateUserApi(id)` | `PATCH` | `/api/users/{id}/deactivate` |
| `searchUsersApi(criteria)` | `GET` | `/api/users/search` |

#### `useUsers.ts` — React Hooks
- **`useUsers()`**: Manages paginated user state, search term, role/status filters, sort direction, and auto-refetch.
- **`useUser(id)`**: Fetches a single user profile by ID.
- **`useUserMutations()`**: Executes Create, Update, Delete, Activate, Deactivate API calls with automatic toast feedback.

#### Pages (`src/features/user/pages/`)

| Page | Description |
| :--- | :--- |
| `UsersListPage.tsx` | Responsive user table with header sorting, filter bar, pagination, action buttons (View, Edit, Activate/Deactivate, Delete), and delete confirmation modal |
| `CreateUserPage.tsx` | Form for creating new user accounts with Zod validation |
| `EditUserPage.tsx` | Pre-filled form for updating existing user accounts |
| `UserDetailPage.tsx` | User profile page with contact info, role badge, status badge, created date, and action triggers |

---

### 10. Phase 3 - Deal Management Integration (`src/features/deal/`)

#### Deal Kanban Board (`DealsPage.tsx`)
- Fully functional drag-and-drop Kanban board grouped by deal stage using `@hello-pangea/dnd`.
- Intercepts drags to the `CLOSED_LOST` column to trigger a "Loss Reason" Modal before committing the change.
- Summarizes total pipeline value and individual stage values dynamically.
- Enforces edit locks (no dragging) if a deal is `CLOSED` and the user is not an `ADMIN`.

#### Customer and Contact Integration
- **`CustomerDetailPage.tsx`**: Added a "Deals" tab alongside Contacts, rendering a grid of all active and closed deals associated with the customer.
- **`ContactDetailPage.tsx`**: Renders an "Associated Deals" section at the top of the detail page.

#### Lead Conversion Integration
- **`ConvertLeadDialog.tsx`**: Added an inline toggle "Create a Deal for this Customer". Automatically prompts for Deal Title, Deal Value, and Expected Close Date to construct the deal during Lead Conversion.

#### Dashboard Analytics (`DashboardPage.tsx`)
- Rendered a new metrics row containing Total Deals, Open, Won, Lost, Win Rate, and Average Deal Size for `ADMIN`, `MANAGER`, and `SALES` roles.

---

## Development Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Install Dependencies

```bash
cd crm-system/crm-frontend
npm install
```

### Run Development Server

```bash
npm run dev
```

Server starts at: **http://localhost:5173**

### Build for Production

```bash
npm run build
```

Output: `dist/` folder.

### Backend Connection

The frontend connects to the Spring Boot backend at `http://localhost:8080`.

Ensure the backend is running before logging in:

```bash
cd crm-system/crm-backend
java -jar target/crm-backend-1.0.0-SNAPSHOT.jar --spring.profiles.active=dev
```

---

## Environment Notes

- `tailwind.config.js`: Extends Tailwind with the `crm.*` custom color palette and default `fontFamily: Inter`.
- `vite.config.ts`: React plugin configured for fast HMR. No proxy config needed since API base URL is set directly in `src/services/api.ts`.
- `tsconfig.json`: Strict TypeScript mode with `moduleResolution: bundler`.
