# CRM System

This is the Enterprise CRM System consisting of a Spring Boot backend and a React (Vite) frontend.

## How to Run the Application

You will need two separate terminal windows to run both the frontend and the backend.

### 1. Run the Backend (Spring Boot / Java)
Open a terminal and navigate to the backend directory, then run the Maven command:

```powershell
cd crm-backend
mvn spring-boot:run
```

*(Note: If you don't have Maven installed globally, you can also run the backend directly through your IDE like IntelliJ IDEA or Eclipse by running the `CrmBackendApplication` class).*

### 2. Run the Frontend (React / Vite)
Open a **new** terminal window, navigate to the frontend directory, and start the development server:

```powershell
cd crm-frontend
npm run dev
```

The frontend will be accessible at `http://localhost:5173` (or whichever port Vite assigns), and it will automatically proxy API requests to the Spring Boot backend running on `http://localhost:8080`.

---

## Recent Updates & Changelog

### 🔒 Role-Based Access Control & Deal Management
- **Scoped Scoping for Sales & Support**: Sales and Support representatives only see and access their assigned Leads and Deals.
- **Assigned Deal Progress Editing**: Enabled assigned Sales & Support representatives to update deal details and advance deal stages via Drag & Drop, dropdown selectors, and the deal detail page timeline.
- **Closed Deal Protection & Reopening Notification**: Closed deals (`CLOSED_WON` / `CLOSED_LOST`) cannot be reopened by Sales or Support reps. Attempting to change a closed deal's stage displays a toast notification: `"Only Admin / Manager can reopen a closed deal"`.
- **Mandatory Loss Reason**: Require a valid Loss Reason modal prompt when moving any deal to `CLOSED_LOST` from either the Kanban pipeline or the Deal Details page (`/deals/:id`).

### 📊 Reports & Analytics Formula Fixes
- **Accurate Revenue Calculation**: Updated `totalRevenue` formula to `SUM(CASE WHEN d.stage = 'CLOSED_WON' THEN d.value ELSE 0 END)`. Lost deals (`CLOSED_LOST`) are now properly excluded from revenue and average deal size.
- **Loss Indicators Added**: Added dedicated **Lost Revenue** ($) and **Deals Lost** (count) StatCards to the Sales Overview report section.
- **Dynamic Dashboard Revenue**: Replaced static dashboard values with real-time dynamic summation of won deal values.

### 🎨 UI & Layout Enhancements
- **Activity Timeline Pagination & Overflow Fix**: Replaced infinite scroll with page-by-page `< Previous` / `Next >` pagination. Fixed card height and text containment (`break-words`, `min-w-0`, `flex-wrap`, left margin `ml-8`) so status icons and long action logs remain cleanly inside the card.
- **Collapsible Work Queue**: Added an expand/collapse toggle to the Work Queue panel.
- **Real-Time Debounced Search**: Implemented live search across Contacts and Leads pages.
- **Calendar Date Constraints**: Restricted all date pickers across the app to today or future dates (`min` date attribute) and applied global dark mode styling (`color-scheme: dark`).
- **Profile Validation & View Password Toggle**: Added Eye/EyeOff toggle buttons to password fields in Profile Settings. Added input limits: **15 chars** for first/last names, **10 digits** for phone numbers, and **16 chars** for passwords.

### ⚙️ Security, CORS & Environment Configuration
- **Wildcard CORS for Local IPs**: Configured `allowedOriginPatterns("*")` in Spring Security & Web MVC so frontend requests from any local network IP (e.g. `http://192.168.10.113:5173`) pass CORS.
- **Java 17 Bytecode Compatibility**: Set `<release>17</release>` in `pom.xml` for `maven-compiler-plugin` to prevent `UnsupportedClassVersionError` bytecode version conflicts.
- **Dev Password Seeding**: Configured `DataSeeder.java` to set developer account passwords to `password`.
