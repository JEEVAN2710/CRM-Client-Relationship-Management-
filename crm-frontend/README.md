# Enterprise CRM & HR Frontend System

React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion frontend for the Enterprise CRM and HR Management System. Features real-time STOMP WebSockets, dynamic charts, Kanban pipeline boards, HR workflows, and client-side multi-format data export engines.

---

## 🛠️ Technology Stack

| Component | Technology | Version | Description |
| :--- | :--- | :--- | :--- |
| **Framework** | React | 19.x | Modern UI framework |
| **Language** | TypeScript | 5.4.x | Type-safe application development |
| **Build Tool** | Vite | 5.3.x | Lightning-fast development server & bundler |
| **Styling** | Tailwind CSS | 3.4.x | Custom dark-mode design system (`crm.*` color tokens) |
| **Real-time WebSockets**| `@stomp/stompjs` | 7.x | Real-time STOMP WebSocket pub/sub messaging |
| **Animations** | Framer Motion | 12.x | Fluid micro-animations & layout transitions |
| **Charts & Visuals** | Recharts | 3.x | Interactive area, bar, and pie charts |
| **Drag & Drop** | `@hello-pangea/dnd` | 16.x | Smooth Kanban drag-and-drop board |
| **Data Export** | `jsPDF`, `XLSX`, `PapaParse` | Latest | PDF, Excel, and CSV client-side export engines |
| **Icons** | Lucide React | 0.395.x | Crisp SVG icon library |

---

## 📐 Key Frontend Concepts & Features

### 1. Real-time STOMP Messaging Client (`src/services/websocketService.ts`)
- Automated connection to `ws://localhost:8080/ws` using `@stomp/stompjs`.
- Subscribes pages dynamically to background topics:
  - `/topic/hr-leave` -> Refreshes leave balances and approval queues in real time when leaves are submitted or approved.
  - `/topic/hr-tasks` -> Updates HR Kanban task cards instantly across browser sessions.
  - `/topic/notifications` -> Pushes unread notifications directly to the topbar dropdown.

### 2. Multi-Format Data Export Engine (`src/features/hr/employee/pages/HrReportsPage.tsx`)
- Integrated client-side export capabilities:
  - **PDF Export**: Generates styled PDF document tables using `jsPDF` and `jspdf-autotable`.
  - **Excel Export**: Converts filtered datasets into native `.xlsx` workbooks using `XLSX` (`xlsx`).
  - **CSV Export**: Parses datasets into structured `.csv` files using `PapaParse` (`papaparse`).

### 3. Dynamic HR Reports & Interactive Analytics
- Interactive Department filter (`ALL` vs. specific departments) and Date Range filter (`Last 30 Days`, `Last 6 Months`, `This Year`).
- Real-time chart rendering with Recharts for Department Headcount, Hiring vs. Leave Trends, and Employment Status Breakdown.

### 4. Input Guards & Universal Validation
- **Name Inputs**: Max 15 characters, automatically strips non-letter characters in real-time.
- **Phone Inputs**: Max 10 digits (`inputMode="numeric"`), automatically strips non-numeric characters.
- **Postal Code Inputs**: Max 6 digits.
- **Form Schemas**: Validated using Zod and React Hook Form.

---

## 📂 Full File-by-File Directory Reference

```
crm-system/crm-frontend/src/
├── main.tsx                                        # Application entrypoint with React DOM root mounting
├── App.tsx                                         # Global routes, providers (AuthContext), and Toast container
├── index.css                                       # Global CSS, custom scrollbars, and CRM design system utilities
├── types/
│   └── crm.types.ts                                # Core shared domain interfaces (CRMTask, CRMLead, CRMContact, CRMDeal)
├── data/
│   └── mockData.ts                                 # Seed datasets for prototyping and chart fallback telemetries
├── layouts/                                        # Global Shell Layouts
│   ├── DashboardLayout.tsx                         # 3-column responsive layout container (Sidebar + Topbar + Queue)
│   ├── Sidebar.tsx                                 # Collapsible navigation sidebar with role-aware nav items
│   ├── Topbar.tsx                                  # Glassmorphic top header with global search, notifications, profile
│   └── WorkQueuePanel.tsx                          # Contextual right panel displaying today's tasks and upcoming meetings
├── services/                                       # Core Infrastructure Services
│   ├── api.ts                                      # Axios client instance configured with JWT request/response interceptors
│   └── websocketService.ts                         # STOMP WebSocket manager over ws://localhost:8080/ws
├── utils/
│   └── storage.ts                                  # LocalStorage wrapper for JWT tokens and authenticated user data
├── components/ui/                                  # Shared Reusable UI Components
│   ├── Badge.tsx                                   # Status pills (Active, Inactive, Pending) & Role badges (ADMIN, HR, SALES)
│   ├── Button.tsx                                  # Custom button with loading spinner state
│   ├── EmptyState.tsx                              # Fallback card when lists are empty
│   ├── ErrorState.tsx                              # Error alert fallback card with retry action
│   ├── FilterDropdown.tsx                          # Styled select dropdown for filtering criteria
│   ├── Input.tsx                                   # Form input with inline validation error styling
│   ├── Loader.tsx                                  # Container loading spinner component
│   ├── Modal.tsx                                   # Glassmorphic dialog modal component
│   ├── Pagination.tsx                              # Server-side pagination control bar
│   ├── PasswordInput.tsx                           # Password field with Show/Hide toggle
│   └── SearchBar.tsx                               # Debounced text search input
├── routes/                                         # Navigation Route Guards
│   ├── ProtectedRoute.tsx                          # Route guard requiring valid authentication
│   └── PublicRoute.tsx                             # Route guard redirecting authenticated users away from /login
├── pages/                                          # Top-Level Page Components
│   ├── AnalyticsPage.tsx                           # Full analytical charts (Revenue AreaChart, Pipeline BarChart)
│   ├── CalendarPage.tsx                            # Meetings calendar view
│   ├── ContactsPage.tsx                            # Contact directory grid view
│   ├── Dashboard2Page.tsx                          # Advanced executive telemetry dashboard
│   ├── DashboardPage.tsx                           # Primary CRM dashboard page
│   ├── DealsPage.tsx                               # Kanban pipeline board for deals with drag-and-drop
│   ├── LeadsPage.tsx                               # Sales leads tracking view
│   ├── ReportsPage.tsx                             # High-level reports overview cards
│   ├── SettingsPage.tsx                            # User & application settings panel
│   └── TasksPage.tsx                               # Operational tasks management table
└── features/                                       # Modular Domain Features
    ├── auth/                                       # Authentication Feature
    │   ├── api/authApi.ts                          # POST /api/auth/login & /api/auth/register calls
    │   ├── context/AuthContext.tsx                 # React Context for global auth state
    │   ├── hooks/useAuth.ts                        # Custom hook to consume AuthContext
    │   ├── pages/LoginPage.tsx                     # Login form page
    │   ├── pages/RegisterPage.tsx                  # Registration form page
    │   ├── types/index.ts                          # Auth domain types
    │   └── validation/authSchema.ts                # Zod schemas for auth forms
    ├── customer/                                   # Customer Feature
    │   └── pages/CustomerDetailPage.tsx            # Customer detail view with associated contacts and deals
    ├── contact/                                    # Contact Feature
    │   ├── hooks/useContacts.ts                    # Hook for contact management
    │   └── pages/ContactDetailPage.tsx             # Contact detail view with associated deals
    ├── deal/                                       # Deal Pipeline Feature
    │   └── api/dealApi.ts                          # API calls for deals and stage transitions
    ├── hr/                                         # HR Workspace Domain
    │   ├── employee/                               # Employee Management Sub-Feature
    │   │   ├── components/EmployeeModal.tsx        # Modal form for creating/editing employee records
    │   │   ├── pages/EmployeeDirectoryPage.tsx     # Filterable employee directory table
    │   │   ├── pages/HrDashboardPage.tsx           # HR metrics overview dashboard
    │   │   ├── pages/HrReportsPage.tsx             # Dynamic HR Reports with PDF/Excel/CSV export engines
    │   │   ├── services/employeeService.ts         # API service for employee endpoints
    │   │   └── types/employee.types.ts             # TypeScript definitions for employees
    │   ├── leave/                                  # Leave Management Sub-Feature
    │   │   ├── pages/MyLeavePage.tsx               # Employee leave balance & leave application form
    │   │   ├── pages/ManagerLeaveApprovalPage.tsx  # Manager & HR leave approval page with Pending/History tabs
    │   │   ├── services/leaveService.ts            # API service for leave balances and requests
    │   │   └── types/leave.types.ts                # TypeScript definitions for leave domain
    │   └── workqueue/                              # HR Kanban Work Queue Sub-Feature
    │       ├── pages/HrWorkQueuePage.tsx           # Interactive Kanban work queue with assignee assignment & click-to-edit
    │       └── services/hrTaskService.ts           # API service for HR task endpoints
    ├── meeting/                                    # Meetings Feature
    │   ├── components/MeetingModal.tsx             # Modal form for scheduling meetings
    │   └── pages/CalendarPage.tsx                  # Interactive meetings calendar
    ├── notification/                               # Notification Center Feature
    │   ├── components/NotificationDropdown.tsx     # Topbar notification drawer with real-time STOMP updates
    │   └── services/notificationService.ts         # API service for notification history and read status
    ├── user/                                       # User Management Feature
    │   ├── api/userApi.ts                          # REST integration for user CRUD endpoints (/api/users)
    │   ├── components/                             # UserBadge, UserFilterBar, UserDeleteModal, UserForm
    │   ├── hooks/useUsers.ts                       # Custom hooks for user queries and mutations
    │   ├── pages/                                  # UsersListPage, CreateUserPage, EditUserPage, UserDetailPage
    │   ├── services/userService.ts                 # Service layer abstraction for user management
    │   ├── types/user.types.ts                     # TypeScript definitions for users
    │   └── validation/userSchemas.ts               # Zod validation schemas for user creation/editing
    └── workspace/                                  # Personal Private Workspace Feature
        ├── context/WorkspaceContext.tsx            # Context managing user's sticky notes, to-dos, and pinned items
        ├── pages/WorkspacePage.tsx                 # Private workspace board with interactive sticky notes & to-dos
        └── services/workspaceService.ts            # API service for private user workspace endpoints
```

---

## 🚦 Application Routing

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
| `/hr/dashboard` | `HrDashboardPage` | ✅ | HR metrics dashboard |
| `/hr/employees` | `EmployeeDirectoryPage` | ✅ | Employee directory management |
| `/hr/leave/my` | `MyLeavePage` | ✅ | Personal leave balances & requests |
| `/hr/leave/approvals` | `ManagerLeaveApprovalPage` | ✅ | Leave approvals queue (Pending & History) |
| `/hr/work-queue` | `HrWorkQueuePage` | ✅ | HR Kanban task work queue |
| `/hr/reports` | `HrReportsPage` | ✅ | Dynamic HR Reports & Export engine |
| `/workspace` | `WorkspacePage` | ✅ | Private Sticky Notes & To-Dos workspace |
| `*` | Redirect → `/dashboard` | — | Fallback redirect |

---

## 🎨 Design System (`tailwind.config.js` + `index.css`)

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

## 🔍 Detailed Component & Function Reference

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

## 🚀 How to Run the Frontend

```bash
cd crm-system/crm-frontend
npm install
npm run dev
```

- Local Dev URL: **http://localhost:5173**
- Backend Connection: Connects to Spring Boot at `http://localhost:8080`.
