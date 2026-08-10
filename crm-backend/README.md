# Enterprise CRM Backend System

```powershell
cd crm-backend
mvn spring-boot:run
```

```powershell
cd crm-frontend
npm run dev
```

Enterprise-grade Customer Relationship Management (CRM) and HR Backend built with **Java 17 / 21**, **Spring Boot 3.3.0**, **Spring Security**, **JWT Authentication**, **Spring Data JPA**, **Hibernate**, **Spring STOMP WebSockets**, and **MySQL 8.x**.

---

## Technical Stack

| Component | Technology | Version |
| :--- | :--- | :--- |
| **Language** | Java | 17 / 21 |
| **Framework** | Spring Boot | 3.3.0 |
| **Build Tool** | Maven | 3.9+ |
| **Database** | MySQL | 8.x |
| **Security** | Spring Security + JJWT | 0.12.5 |
| **ORM** | Spring Data JPA / Hibernate | 6.x |
| **Real-time WebSockets**| Spring STOMP WebSocket | 3.3.0 |
| **API Docs** | Swagger OpenAPI (springdoc-ui) | 2.5.0 |
| **Utilities** | Lombok | 1.18.x |

---

## Directory Structure

```
crm-system/
└── crm-backend/
    ├── pom.xml // Maven build configuration and dependencies
    ├── README.md // Project documentation
    └── src/
        └── main/
            ├── java/
            │   └── com/
            │       └── crm/
            │           └── backend/
            │               ├── CrmBackendApplication.java // Entry point of the Spring Boot application
            │               ├── auth/
            │               │   ├── controller/
            │               │   │   └── AuthController.java // Exposes login and registration endpoints
            │               │   ├── dto/
            │               │   │   ├── AuthenticationResponse.java // DTO for JWT token response
            │               │   │   ├── LoginRequest.java // DTO for login credentials
            │               │   │   ├── RegisterRequest.java // DTO for user registration data
            │               │   │   └── UserDto.java // DTO for transferring user data
            │               │   ├── entity/
            │               │   │   ├── Role.java // Enum defining user roles (ADMIN, HR_MANAGER, HR_EXECUTIVE, CRM_MANAGER, SALES, SUPPORT)
            │               │   │   └── User.java // JPA entity representing a user in the database
            │               │   ├── mapper/
            │               │   │   └── UserMapper.java // Maps between User entity and DTOs
            │               │   ├── repository/
            │               │   │   └── UserRepository.java // Spring Data JPA repository for User entity
            │               │   └── service/
            │               │       ├── AuthService.java // Interface for authentication logic
            │               │       ├── AuthServiceImpl.java // Implementation of AuthService
            │               │       └── CustomUserDetailsService.java // Loads user-specific data for Spring Security
            │               ├── user/
            │               │   ├── controller/
            │               │   │   └── UserController.java // Exposes user management endpoints
            │               │   ├── dto/
            │               │   │   ├── CreateUserRequest.java // DTO for creating a new user
            │               │   │   ├── UpdateUserRequest.java // DTO for updating an existing user
            │               │   │   ├── UserResponse.java // DTO for returning user details
            │               │   │   └── UserSearchCriteria.java // DTO for filtering users
            │               │   ├── mapper/
            │               │   │   └── UserManagementMapper.java // Maps between User entity and user management DTOs
            │               │   ├── repository/
            │               │   │   └── UserSpecification.java // Dynamic JPA queries for filtering users
            │               │   └── service/
            │               │       ├── UserService.java // Interface for user management logic
            │               │       └── UserServiceImpl.java // Implementation of UserService with cascade soft-delete
            │               ├── customer/
            │               │   ├── controller/
            │               │   │   └── CustomerController.java // Exposes customer management endpoints
            │               │   ├── entity/
            │               │   │   └── Customer.java // JPA entity representing a customer
            │               │   └── service/
            │               │       └── CustomerServiceImpl.java // Implementation of CustomerService
            │               ├── contact/
            │               │   ├── controller/
            │               │   │   └── ContactController.java // Exposes contact management endpoints
            │               │   ├── entity/
            │               │   │   └── Contact.java // JPA entity representing a contact
            │               │   └── service/
            │               │       └── ContactServiceImpl.java // Implementation of ContactService
            │               ├── lead/
            │               │   ├── controller/
            │               │   │   └── LeadController.java // Exposes lead management endpoints
            │               │   ├── entity/
            │               │   │   └── Lead.java // JPA entity representing a sales lead
            │               │   └── service/
            │               │       └── LeadServiceImpl.java // Implementation of LeadService including lead conversion
            │               ├── deal/
            │               │   ├── controller/
            │               │   │   └── DealController.java // Exposes deal management endpoints
            │               │   ├── entity/
            │               │   │   └── Deal.java // JPA entity representing a sales deal/opportunity
            │               │   └── service/
            │               │       └── DealServiceImpl.java // Implementation of DealService including stage transitions
            │               ├── dashboard/
            │               │   ├── controller/
            │               │   │   └── DashboardController.java // Exposes dashboard analytics endpoints
            │               │   └── service/
            │               │       └── DashboardServiceImpl.java // Implementation of DashboardService for calculating metrics
            │               ├── hr/
            │               │   ├── employee/
            │               │   │   ├── controller/EmployeeController.java // Employee directory, CRUD & dashboard endpoints
            │               │   │   ├── entity/Employee.java // Employee JPA entity mapping to employees table
            │               │   │   └── serviceImpl/EmployeeServiceImpl.java // Employee management & cascade soft-delete logic
            │               │   ├── leave/
            │               │   │   ├── controller/LeaveController.java // Leave balances, applications, & approval workflows
            │               │   │   ├── repository/LeaveRequestRepository.java // JPQL query repository for active leave requests
            │               │   │   └── service/LeaveRequestService.java // Leave approval business logic with STOMP notifications
            │               │   └── workqueue/
            │               │       ├── controller/HrTaskController.java // HR Kanban task board endpoints
            │               │       └── service/HrTaskService.java // HR task CRUD, status transitions, and real-time updates
            │               ├── common/
            │               │   ├── ApiResponse.java // Standardized API response wrapper
            │               │   ├── PageResponse.java // Standardized paginated response wrapper
            │               │   ├── BaseEntity.java // Base JPA entity with audit fields (createdAt, updatedAt)
            │               │   ├── service/BusinessCodeGeneratorService.java // Thread-safe business code generator
            │               │   └── websocket/RealtimeEventPublisher.java // Wrapper for STOMP WebSocket messaging
            │               ├── config/
            │               │   ├── SecurityConfig.java // Configures Spring Security, WebSocket permitAll, and JWT filters
            │               │   ├── SwaggerConfig.java // Configures OpenAPI/Swagger documentation
            │               │   ├── WebConfig.java // Configures CORS and web MVC settings
            │               │   ├── JpaConfig.java // Configures JPA auditing
            │               │   └── websocket/WebSocketConfig.java // STOMP /ws endpoint and simple broker configuration
            │               ├── dto/
            │               │   └── BaseDto.java // Base class for data transfer objects
            │               ├── exception/
            │               │   ├── GlobalExceptionHandler.java // Centralized exception handler for REST APIs
            │               │   ├── ErrorResponse.java // Standardized error response wrapper
            │               │   ├── ResourceNotFoundException.java // Exception for missing resources (404)
            │               │   ├── BadRequestException.java // Exception for invalid requests (400)
            │               │   └── UnauthorizedException.java // Exception for authentication failures (401)
            │               ├── mapper/
            │               │   └── BaseMapper.java // Base interface for MapStruct mappers
            │               ├── security/
            │               │   ├── JwtAuthenticationEntryPoint.java // Handles unauthorized requests
            │               │   ├── JwtAuthenticationFilter.java // Intercepts requests to validate JWT tokens
            │               │   ├── JwtTokenProvider.java // Generates and validates JWT tokens
            │               │   ├── SecurityUser.java // Spring Security UserDetails implementation
            │               │   ├── SecurityUtils.java // Utility class for retrieving the current authenticated user
            │               │   └── DateTimeUtils.java // Utility class for date/time formatting
            │               └── validation/
            │                   ├── ValidEnum.java // Custom validation annotation for enums
            │                   └── EnumValidator.java // Validator implementation for @ValidEnum
            └── resources/
                ├── application.yml // Main application configuration properties
                ├── application-dev.yml // Development profile configuration properties
                └── db/
                    └── migration/
                        ├── V1__initial_schema.sql // Flyway migration for initial tables (users, customers, contacts)
                        ├── V2__seed_admin.sql // Flyway migration to seed the default admin user
                        ├── V3__contact_module.sql // Flyway migration for contact details expansion
                        ├── V4__task_module.sql // Flyway migration for tasks
                        ├── V5__add_contact_code_if_missing.sql // Flyway migration for contact code support
                        ├── V6__alter_tasks_add_contact.sql // Flyway migration linking contacts to tasks
                        ├── V7__lead_management.sql // Flyway migration for leads
                        ├── V8__deal_management.sql // Flyway migration for deals
                        ├── V9__add_deal_loss_reason.sql // Flyway migration adding loss_reason to deals
                        ├── V10__activity_timeline.sql // Flyway migration for activity logging
                        ├── V11__productivity_modules.sql // Flyway migration for notes, attachments, meetings, notifications
                        ├── V12__add_personal_task_order_index.sql // Flyway migration for personal task sorting
                        ├── V13__hr_employee_management.sql // Flyway migration for employees table
                        ├── V14__seed_roles_users.sql // Flyway migration seeding HR_MANAGER, HR_EXECUTIVE, SALES_MANAGER roles
                        ├── V15__workspace_separation.sql // Flyway migration for personal workspace isolation
                        ├── V16__seed_employees_for_users.sql // Flyway migration auto-populating employee rows
                        ├── V17__leave_management.sql // Flyway migration for leave requests, balances, and history
                        ├── V18__hr_tasks.sql // Flyway migration for HR Kanban tasks
                        ├── V19__add_auditing_to_hr_tasks.sql // Flyway migration for HR task auditing fields
                        └── V20__cleanup_orphaned_records_for_deleted_users.sql // Flyway migration purging orphaned user data
```

---

## Detailed Component & Function Guide

Below is the complete function-by-function reference of every package, class, and method implemented in the CRM backend.

### 1. Main Entrypoint (`com.crm.backend`)

#### `CrmBackendApplication.java`
- `@SpringBootApplication`: Enables Spring Boot auto-configuration, component scanning, and configuration properties.
- `@EnableJpaAuditing`: Activates Spring Data JPA auditing for automatic `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy`, and `@LastModifiedBy` population on entities.
- **`main(String[] args)`**: Boots up the Spring ApplicationContext and starts the embedded Tomcat server on port `8080`.

---

### 2. Common Package (`com.crm.backend.common`)

#### `ApiResponse.java` — Standard API Response Envelope
Provides a consistent JSON structure for all API responses (`success`, `message`, `data`, `errors`, `timestamp`).
- **`success(T data)`**: Generates a standard success response containing data payload with message `"Operation successful"`.
- **`success(String message, T data)`**: Generates a success response with a custom status message and data payload.
- **`error(String message)`**: Generates an error response envelope with a specific error message.
- **`error(String message, List<String> errors)`**: Generates an error response with detailed validation/error items.

#### `PageResponse.java` — Paginated Response Wrapper
Standardizes paginated REST responses across all CRM business entities.
- **`from(Page<T> page)`**: Converts a Spring Data `Page<T>` object into a simplified JSON payload containing `content`, `pageNumber`, `pageSize`, `totalElements`, `totalPages`, `isFirst`, `isLast`, `hasNext`, `hasPrevious`.
- **`from(Page<T> page, List<R> mappedContent)`**: Converts a `Page<T>` entity page while replacing content with a list of mapped `R` DTO items.

#### `BaseEntity.java` — Abstract Auditable Superclass
Superclass (`@MappedSuperclass`) extended by JPA database entities.
- **Fields**:
  - `id`: Auto-increment primary key (`@Id`, `@GeneratedValue`).
  - `createdAt`: Timestamp when record was created (`@CreatedDate`).
  - `updatedAt`: Timestamp when record was last modified (`@LastModifiedDate`).
  - `createdBy`: Username who created the record (`@CreatedBy`).
  - `updatedBy`: Username who last updated the record (`@LastModifiedBy`).
  - `isDeleted`: Soft deletion flag (`boolean`), default `false`.

#### `BusinessCodeGeneratorService.java` — Thread-Safe Code Generator
- **`generateTempCode()`**: Generates temporary code `TMP-XXXXXXXXXX` using UUID substrings before database flush.
- **`assignCustomerCode(Customer customer)`**: Formats `CUST-%06d` based on primary key ID.
- **`assignContactCode(Contact contact)`**: Formats `CONT-%06d` based on primary key ID.
- **`assignLeadCode(Lead lead)`**: Formats `LEAD-%06d` based on primary key ID.
- **`assignDealCode(Deal deal)`**: Formats `DEAL-%06d` based on primary key ID.
- **`assignTaskCode(Task task)`**: Formats `TASK-%06d` based on primary key ID.
- **`assignActivityCode(Activity activity)`**: Formats `ACT-%06d` based on primary key ID.

#### `RealtimeEventPublisher.java` — STOMP WebSocket Messaging
- **`publishEvent(String topic, String eventType, Object payload)`**: Wraps `SimpMessagingTemplate.convertAndSend` to publish real-time STOMP events to client channels (e.g. `/topic/hr-leave`, `/topic/hr-tasks`, `/topic/notifications`).

---

### 3. Configuration Package (`com.crm.backend.config`)

#### `SecurityConfig.java` — Spring Security 6 Setup
Configures web security, stateless session management, authorization rules, and password encoding.
- **`passwordEncoder()`**: Returns a `BCryptPasswordEncoder` bean for hashing and verifying passwords securely.
- **`authenticationProvider()`**: Registers a `DaoAuthenticationProvider` backed by `CustomUserDetailsService` and `BCryptPasswordEncoder`.
- **`authenticationManager(AuthenticationConfiguration authConfig)`**: Exposes Spring Security's `AuthenticationManager` bean.
- **`filterChain(HttpSecurity http)`**: Configures:
  - CSRF disabled (stateless API).
  - Exception entry point pointing to `JwtAuthenticationEntryPoint`.
  - Session creation policy set to `SessionCreationPolicy.STATELESS`.
  - Public permit-all paths: `/api/auth/**`, `/ws/**`, `/ws`, `/swagger-ui/**`, `/swagger-ui.html`, `/v3/api-docs/**`, `/actuator/health`.
  - Enforces authentication for all `/api/**` endpoints.
  - Attaches `JwtAuthenticationFilter` prior to standard `UsernamePasswordAuthenticationFilter`.

#### `SwaggerConfig.java` — OpenAPI 3 / Swagger Documentation
Configures interactive Swagger UI testing interface with JWT Bearer Authentication support.
- **`customOpenAPI()`**: Constructs the `OpenAPI` object declaring API metadata and registering the `BearerAuthentication` HTTP Security Scheme in Swagger UI.

#### `WebConfig.java` — Web MVC & CORS Configuration
- **`addCorsMappings(CorsRegistry registry)`**: Configures cross-origin resource sharing for frontend endpoints (`http://localhost:3000`, `http://localhost:5173`) allowing standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`).

#### `JpaConfig.java` — JPA Audit Configuration
- **`auditorProvider()`**: Provides an `AuditorAware<String>` bean that dynamically fetches the current authenticated user from `SecurityUtils.getCurrentUsername()`. Defaults to `"SYSTEM"` if no active session is present.

#### `WebSocketConfig.java` — STOMP WebSocket Setup
- **`registerStompEndpoints(StompEndpointRegistry registry)`**: Registers `/ws` STOMP endpoint with `setAllowedOriginPatterns("*")`.
- **`configureMessageBroker(MessageBrokerRegistry registry)`**: Enables simple memory-based broker for `/topic` and `/queue` destinations.

---

### 4. Security Package (`com.crm.backend.security`)

#### `JwtTokenProvider.java` — JWT Lifecycle Manager
Utility component using JJWT `0.12.5` for signing, generating, and inspecting JSON Web Tokens.
- **`getSigningKey()`**: Decodes the Base64 HMAC secret key configured in `application.yml`.
- **`generateToken(Authentication authentication)`**: Issues a JWT access token valid for 24 hours containing the authenticated user's username.
- **`generateToken(String username, Map<String, Object> extraClaims)`**: Issues a JWT access token with custom claim key-values.
- **`generateRefreshToken(String username)`**: Issues a long-lived refresh token valid for 7 days.
- **`getUsernameFromJWT(String token)`**: Extracts the subject (username/email) from a signed JWT string.
- **`validateToken(String token)`**: Validates token signature, expiration date, structural integrity, and claims string.

#### `JwtAuthenticationFilter.java` — Request Filter
Once-per-request HTTP filter intercepting authorization headers.
- **`doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)`**: Extracts Bearer token from `Authorization` header, validates the token, loads user details, and sets `UsernamePasswordAuthenticationToken` in `SecurityContextHolder`.
- **`getJwtFromRequest(HttpServletRequest request)`**: Helper method extracting raw token string by removing `"Bearer "` prefix from `Authorization` header.

#### `JwtAuthenticationEntryPoint.java` — Unauthorized Handler
- **`commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)`**: Catches unauthenticated access attempts and returns a clean `401 Unauthorized` JSON payload without exposing raw server stack traces.

#### `SecurityUser.java` — Spring Security User Principal
Implements `UserDetails` contract.
- **`create(Long id, String email, String password, List<String> roles, boolean enabled)`**: Factory method constructing a `SecurityUser` with granted `ROLE_` authorities.
- **`getAuthorities()`, `getPassword()`, `getUsername()`, `isAccountNonExpired()`, `isAccountNonLocked()`, `isCredentialsNonExpired()`, `isEnabled()`**: Standard Spring Security `UserDetails` implementations.

---

### 5. Exception Package (`com.crm.backend.exception`)

#### `GlobalExceptionHandler.java` — Global Exception Interceptor
Uses `@RestControllerAdvice` to convert runtime exceptions into structured HTTP response bodies.
- **`handleResourceNotFoundException(ResourceNotFoundException ex, HttpServletRequest request)`**: Catches missing resources and returns `404 Not Found`.
- **`handleBadRequestException(BadRequestException ex, HttpServletRequest request)`**: Catches invalid client parameters and returns `400 Bad Request`.
- **`handleUnauthorizedException(UnauthorizedException ex, HttpServletRequest request)`**: Catches authentication failures and returns `401 Unauthorized`.
- **`handleValidationException(MethodArgumentNotValidException ex, HttpServletRequest request)`**: Extracts field-level `@Valid` validation errors and returns `400 Bad Request` with field error map.
- **`handleBadCredentialsException(BadCredentialsException ex, HttpServletRequest request)`**: Catches invalid password/username attempts and returns `401 Unauthorized`.
- **`handleAccessDeniedException(AccessDeniedException ex, HttpServletRequest request)`**: Catches role permission failures and returns `403 Forbidden`.
- **`handleGlobalException(Exception ex, HttpServletRequest request)`**: Catch-all for uncaught runtime exceptions returning `500 Internal Server Error`.

---

### 6. Phase 1 — Authentication Module (`com.crm.backend.auth`)

#### `Role.java` — Role Enumeration (`auth.entity`)
Defines the enterprise security role constants:
- **`ADMIN`**: Full system administration access.
- **`HR_MANAGER`**: Human Resources management and approvals.
- **`HR_EXECUTIVE`**: HR operational tasks and directory access.
- **`CRM_MANAGER`**: Customer and pipeline oversight.
- **`SALES`**: Sales operations, leads, and deals management.
- **`SUPPORT`**: Customer support & task handling.

#### `User.java` — User JPA Entity (`auth.entity`)
Maps to MySQL database table `users` with an index on `email`. Extends `BaseEntity`.
- **Fields**:
  - `firstName` (`String`, `nullable = false`): First name.
  - `lastName` (`String`, `nullable = false`): Last name.
  - `email` (`String`, `unique = true`, `nullable = false`): Unique login email address.
  - `phone` (`String`, `nullable = true`): Contact phone number.
  - `password` (`String`, `nullable = false`): BCrypt hashed password.
  - `role` (`Role`, `EnumType.STRING`, `nullable = false`): User role.
  - `enabled` (`boolean`, `default true`): Account active status flag.
  - `id`, `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `isDeleted` (inherited from `BaseEntity`).

#### `UserRepository.java` — Data Access Layer (`auth.repository`)
Extends `JpaRepository<User, Long>` and `JpaSpecificationExecutor<User>`.
- **`findByEmail(String email)`**: Retrieves an `Optional<User>` by email address.
- **`existsByEmail(String email)`**: Returns `true` if an account with the given email address already exists.
- **`findByIdAndIsDeletedFalse(Long id)`**: Finds an active, non-deleted user by ID.

---

### 7. User Management Module (`com.crm.backend.user`)

#### `UserSpecification.java` — Dynamic JPA Criteria Query (`user.repository`)
Constructs dynamic SQL predicates for flexible search & filtering:
- **`getSearchSpecification(UserSearchCriteria criteria)`**:
  - Excludes soft-deleted users (`isDeleted = false`).
  - Filters by `name` (`firstName` or `lastName` matching case-insensitive `LIKE %name%`).
  - Filters by `email` (matching case-insensitive `LIKE %email%`).
  - Filters by `role` (`ADMIN`, `HR_MANAGER`, `HR_EXECUTIVE`, `CRM_MANAGER`, `SALES`, `SUPPORT`).
  - Filters by `status` (`enabled = true / false`).

#### Data Transfer Objects (`user.dto`)
- **`CreateUserRequest.java`**: Fields for `firstName`, `lastName`, `email`, `phone`, `password`, `role`.
- **`UpdateUserRequest.java`**: Fields for `firstName`, `lastName`, `phone`, `role`.
- **`UserResponse.java`**: Fields for `id`, `firstName`, `lastName`, `email`, `phone`, `role`, `enabled`, `isDeleted`, `createdAt`, `updatedAt`.
- **`UserSearchCriteria.java`**: Search filter criteria wrapper (`name`, `email`, `role`, `status`).

#### `UserService` & `UserServiceImpl.java` — Business Logic (`user.service`)
- **`createUser(CreateUserRequest request)`**: Validates email uniqueness, hashes password with BCrypt, saves user to MySQL, returns `UserResponse`.
- **`getUserById(Long id)`**: Retrieves active user by ID or throws `ResourceNotFoundException`.
- **`getAllUsers(Pageable pageable)`**: Retrieves paginated list of non-deleted users using `PageResponse`.
- **`updateUser(Long id, UpdateUserRequest request)`**: Updates `firstName`, `lastName`, `phone`, `role`.
- **`deleteUser(Long id)`**: Soft-deletes user and cascades soft-deletion to linked `Employee`, `LeaveBalance`, `LeaveRequest`, and `HrTask` records.
- **`activateUser(Long id)`**: Sets `enabled = true`.
- **`deactivateUser(Long id)`**: Sets `enabled = false`.
- **`searchUsers(UserSearchCriteria criteria, Pageable pageable)`**: Applies `UserSpecification` query filters with pagination and sorting.

#### `UserController.java` — REST APIs & Role-Based Access Control (`user.controller`)
Exposes HTTP endpoints at `/api/users`:

| HTTP Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| **`POST`** | `/api/users` | `hasRole('ADMIN')` | Create new user |
| **`GET`** | `/api/users/{id}` | `hasAnyRole('ADMIN', 'MANAGER')` | Get user by ID |
| **`GET`** | `/api/users` | `hasAnyRole('ADMIN', 'MANAGER')` | Get all users (Paginated & Sorted) |
| **`PUT`** | `/api/users/{id}` | `hasRole('ADMIN')` | Update user details |
| **`DELETE`** | `/api/users/{id}` | `hasRole('ADMIN')` | Soft delete user & cascade |
| **`PATCH`** | `/api/users/{id}/activate` | `hasRole('ADMIN')` | Activate user account |
| **`PATCH`** | `/api/users/{id}/deactivate` | `hasRole('ADMIN')` | Deactivate user account |
| **`POST`** | `/api/users/search` | `hasAnyRole('ADMIN', 'MANAGER')` | Search & filter users |

---

### 8. HR Workspace Module (`com.crm.backend.hr`)

#### Employee Management Sub-Module (`com.crm.backend.hr.employee`)
- **`EmployeeController.java`** (`/api/hr`):
  - **`createEmployee(...)`**: Creates employee profile with manager assignment.
  - **`updateEmployee(...)`**: Updates employee details.
  - **`deleteEmployee(...)`**: Soft-deletes employee profile and linked user.
  - **`getEmployee(...)`**: Gets employee by ID.
  - **`getMyProfile()`**: Returns employee profile of currently authenticated user.
  - **`searchEmployees(...)`**: Paginated search by department, designation, and status (`hasAnyRole('ADMIN', 'HR_MANAGER', 'HR_EXECUTIVE', 'CRM_MANAGER', 'SALES', 'SUPPORT')`).
  - **`hrDashboard()`**: Returns HR dashboard stats.
- **`EmployeeServiceImpl.java`**: Implements code generation (`EMP-XXXXXX`), unique constraints, and cascade soft-deletion.

#### Leave Management Sub-Module (`com.crm.backend.hr.leave`)

Provides end-to-end leave application, approval, and balance management workflows. It ensures tight security via Spring Security RBAC and triggers STOMP events (`/topic/hr-leave`) for real-time dashboard updates.

**Leave Management API Endpoints & Frontend Mappings:**

| Frontend URL / Method | Backend Endpoint (`/api/hr/leave`) | HTTP Method | Authorization Requirement | Description |
| :--- | :--- | :--- | :--- | :--- |
| `api.get('/balance')` | `/balance?year={year}` | **GET** | Fully Authenticated | Retrieve available and taken leave balances for the logged-in user. |
| `api.post('/apply')` | `/apply` | **POST** | Fully Authenticated | Submit a new leave request (Requires `startDate`, `endDate`, `leaveType`, `reason`). |
| `api.get('/my-requests')` | `/my-requests` | **GET** | Fully Authenticated | Fetch leave requests created by the logged-in user. |
| `api.get('/team-requests')` | `/team-requests` | **GET** | `hasRole('MANAGER')` | Fetch leave requests submitted by direct reports. |
| `api.post('/{id}/manager-approve')` | `/{id}/manager-approve` | **POST** | `hasRole('MANAGER')` | Approve/Reject leave at Manager level. Advances to `PENDING_HR`. |
| `api.post('/{id}/hr-approve')` | `/{id}/hr-approve` | **POST** | `hasAnyRole('ADMIN', 'HR_MANAGER')` | Finalize leave approval. Deducts leave balance. |
| `api.get('/all-requests')` | `/all-requests` | **GET** | `hasAnyRole('ADMIN', 'HR_MANAGER')` | Fetch all company-wide leave requests for HR Dashboard. |
| `api.delete('/{id}')` | `/{id}` | **DELETE** | Fully Authenticated (Own Request) | Soft-delete a pending/rejected leave request. Marks status as `CANCELLED`. |
| N/A | `/fix` | **GET** | `hasAnyRole('ADMIN', 'HR_MANAGER', ...)` | Maintenance tool to recalculate stranded leave balances. |

**Leave Approval Flow:**
1. **Application**: Employee requests leave (`PENDING_MANAGER`).
2. **Manager Review**: Reporting manager approves (`PENDING_HR`) or rejects (`REJECTED`).
3. **HR Review**: HR Manager grants final approval (`APPROVED`), deducting days from the user's `LeaveBalance`, or rejects it.
4. **Cancellation**: Employee can delete (`CANCELLED`) requests before final HR approval.
- **`LeaveBalanceService.java`**:
  - **`getBalanceForEmployee(Long employeeId, Integer year)`**: Available balance formula: `(Base 1.75 Accrual * Months) - (Approved Days)`.

#### HR Work Queue Sub-Module (`com.crm.backend.hr.workqueue`)
- **`HrTaskController.java`** (`/api/hr/tasks`):
  - **`createTask(...)`**: Creates HR Kanban task.
  - **`getAllTasks()`**: Retrieves HR tasks for Kanban board.
  - **`updateTask(...)`**: Updates task details and assignee allocation.
  - **`updateTaskStatus(...)`**: Updates status (`TODO`, `IN_PROGRESS`, `COMPLETED`).
- **`HrTaskService.java`**: Implements Kanban task CRUD, STOMP event publishing (`/topic/hr-tasks`), and try-catch safety in `mapToDto`.

---

### 9. Deal Management Module (`com.crm.backend.deal`)

#### Entities and Migration
- **`Deal.java`**: Represents a sales opportunity associated with a Customer and Contact. Tracks `title`, `value`, `probability`, `expectedRevenue`, `stage`, `status`, `closeDate`, `actualCloseDate`, and `lossReason`.
- **`V9__add_deal_loss_reason.sql`**: Added `loss_reason` column to enforce strict loss tracking.

#### Business Logic (`DealServiceImpl.java`)
- **Stage Progression Rules**: Automatically updates probabilities (`PROSPECTING`: 10%, `PROPOSAL`: 50%, `NEGOTIATION`: 80%).
- **Closed Status Rules**:
  - `CLOSED_WON`: Sets probability to 100%, status to `CLOSED`, and actual close date to today.
  - `CLOSED_LOST`: Requires a `lossReason` string, sets probability to 0%, status to `CLOSED`, and actual close date to today.
- **Admin Override**: Only users with `ADMIN` role can edit a deal once status is `CLOSED`.

---

## Database Migrations (Flyway)

The CRM system uses **Flyway** for production-grade database schema versioning and migration management.
Schema validation is enforced at application startup (`spring.jpa.hibernate.ddl-auto=validate`), ensuring that Flyway is the **sole source of truth** for database schema evolution.

### Existing Migrations (V1 – V20)

- **`V1__initial_schema.sql`**: Creates core tables (`users`, `customers`, `contacts`).
- **`V2__seed_admin.sql`**: Seeds default initial system administrator user (`admin@crm.com`).
- **`V3__contact_module.sql`**: Contact table structure expansion.
- **`V4__task_module.sql`**: Operational tasks table.
- **`V5__add_contact_code_if_missing.sql`**: Contact code column logic.
- **`V6__alter_tasks_add_contact.sql`**: Contact FK linkage in tasks.
- **`V7__lead_management.sql`**: Sales leads table.
- **`V8__deal_management.sql`**: Deals table and pipeline stage columns.
- **`V9__add_deal_loss_reason.sql`**: Adds `loss_reason` column to deals table.
- **`V10__activity_timeline.sql`**: Activity log table.
- **`V11__productivity_modules.sql`**: Tables for `notes`, `attachments`, `meetings`, `notifications`, `sticky_notes`, `personal_tasks`, `pinned_items`.
- **`V12__add_personal_task_order_index.sql`**: Ordering column for personal task lists.
- **`V13__hr_employee_management.sql`**: `employees` table creation with manager FK.
- **`V14__seed_roles_users.sql`**: Additional role definitions (`HR_MANAGER`, `HR_EXECUTIVE`, `SALES_MANAGER`).
- **`V15__workspace_separation.sql`**: Personal workspace isolation constraints.
- **`V16__seed_employees_for_users.sql`**: Auto-populates `employees` rows for existing `users`.
- **`V17__leave_management.sql`**: Tables for `leave_requests`, `leave_balances`, `leave_approval_history`.
- **`V18__hr_tasks.sql`**: `hr_tasks` table for HR Kanban Work Queue.
- **`V19__add_auditing_to_hr_tasks.sql`**: Audit columns (`created_by`, `updated_by`, `assignee_id`) for HR tasks.
- **`V20__cleanup_orphaned_records_for_deleted_users.sql`**: Purges orphaned records and soft-deletes deleted users (`modi@gmail.com`, `rahul@gmail.com`, `amit@gmail.com`).

---

## Application Configuration Properties

- **`application.yml`**:
  - `server.port`: `8080`
  - `app.jwt.secret`: Base64 HMAC secret key.
  - `app.jwt.expiration-milliseconds`: Token validity (24 hours).
  - `app.cors.allowed-origins`: Allowed frontend URLs (`localhost:3000`, `localhost:5173`).

- **`application-dev.yml`**:
  - `spring.datasource.url`: `jdbc:mysql://localhost:3306/crm_db`
  - `spring.datasource.username`: `root`
  - `spring.datasource.password`: `Jeevan@123`
  - `spring.jpa.hibernate.ddl-auto`: `validate`
  - `spring.flyway.enabled`: `true`
  - `spring.flyway.locations`: `classpath:db/migration`
  - `springdoc.swagger-ui.path`: `/swagger-ui.html`
