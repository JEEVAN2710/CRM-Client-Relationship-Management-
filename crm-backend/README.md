# Enterprise CRM Backend System

cd crm-backend
mvn spring-boot:run

cd crm-frontend
npm run dev


Enterprise-grade Customer Relationship Management (CRM) Backend built with **Java 21**, **Spring Boot 3.3.0**, **Spring Security**, **JWT Authentication**, **Spring Data JPA**, **Hibernate**, and **MySQL**.

---

## Technical Stack

| Component | Technology | Version |
| :--- | :--- | :--- |
| **Language** | Java | 21 |
| **Framework** | Spring Boot | 3.3.0 |
| **Build Tool** | Maven | 3.9+ |
| **Database** | MySQL | 8.x |
| **Security** | Spring Security + JJWT | 0.12.5 |
| **ORM** | Spring Data JPA / Hibernate | 6.x |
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
            │               │   │   ├── Role.java // Enum defining user roles (ADMIN, MANAGER, etc.)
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
            │               │       └── UserServiceImpl.java // Implementation of UserService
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
            │               │       └── LeadServiceImpl.java // Implementation of LeadService including conversion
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
            │               │       └─`─ DashboardServiceImpl.java // Implementation of DashboardService for calculating metrics
            │               ├── common/
            │               │   ├── ApiResponse.java // Standardized API response wrapper
            │               │   ├── PageResponse.java // Standardized paginated response wrapper
            │               │   └── BaseEntity.java // Base JPA entity with audit fields (createdAt, updatedAt)
            │               ├── config/
            │               │   ├── SecurityConfig.java // Configures Spring Security and JWT filters
            │               │   ├── SwaggerConfig.java // Configures OpenAPI/Swagger documentation
            │               │   ├── WebConfig.java // Configures CORS and web MVC settings
            │               │   └── JpaConfig.java // Configures JPA auditing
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
                        ├── V3__create_customers_table.sql // Flyway migration for customers
                        ├── V4__create_contacts_table.sql // Flyway migration for contacts
                        ├── V5__create_leads_table.sql // Flyway migration for leads
                        ├── V6__create_deals_table.sql // Flyway migration for deals
                        ├── V7__seed_mock_data.sql // Flyway migration to seed mock data for testing
                        ├── V8__seed_leads_deals.sql // Flyway migration to seed mock leads and deals
                        └── V9__add_deal_loss_reason.sql // Flyway migration adding loss_reason to deals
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
  - `isDeleted`: Legacy soft deletion flag (`boolean`), no longer used for core entity deletion (replaced by hard delete).

---

### 3. Configuration Package (`com.crm.backend.config`)

#### `SecurityConfig.java` — Spring Security 3 Setup
Configures web security, stateless session management, authorization rules, and password encoding.
- **`passwordEncoder()`**: Returns a `BCryptPasswordEncoder` bean for hashing and verifying passwords securely.
- **`authenticationProvider()`**: Registers a `DaoAuthenticationProvider` backed by `CustomUserDetailsService` and `BCryptPasswordEncoder`.
- **`authenticationManager(AuthenticationConfiguration authConfig)`**: Exposes Spring Security's `AuthenticationManager` bean.
- **`filterChain(HttpSecurity http)`**: Configures:
  - CSRF disabled (stateless API).
  - Exception entry point pointing to `JwtAuthenticationEntryPoint`.
  - Session creation policy set to `SessionCreationPolicy.STATELESS`.
  - Public permit-all paths: `/api/auth/**`, `/swagger-ui/**`, `/swagger-ui.html`, `/api-docs/**`, `/actuator/health`.
  - Enforces authentication for all `/api/**` endpoints.
  - Attaches `JwtAuthenticationFilter` prior to standard `UsernamePasswordAuthenticationFilter`.

#### `SwaggerConfig.java` — OpenAPI 3 / Swagger Documentation
Configures interactive Swagger UI testing interface with JWT Bearer Authentication support.
- **`customOpenAPI()`**: Constructs the `OpenAPI` object declaring API metadata and registering the `BearerAuthentication` HTTP Security Scheme in Swagger UI.

#### `WebConfig.java` — Web MVC & CORS Configuration
- **`addCorsMappings(CorsRegistry registry)`**: Configures cross-origin resource sharing for frontend endpoints (`http://localhost:3000`, `http://localhost:5173`) allowing standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`).

#### `JpaConfig.java` — JPA Audit Configuration
- **`auditorProvider()`**: Provides an `AuditorAware<String>` bean that dynamically fetches the current authenticated user from `SecurityUtils.getCurrentUsername()`. Defaults to `"SYSTEM"` if no active session is present.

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
- **`MANAGER`**: Management and oversight privileges.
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

### 10. Phase 2 — User Management Module (`com.crm.backend.user`)

#### `UserSpecification.java` — Dynamic JPA Criteria Query (`user.repository`)
Constructs dynamic SQL predicates for flexible search & filtering:
- **`getSearchSpecification(UserSearchCriteria criteria)`**:
  - Excludes soft-deleted users (`isDeleted = false`).
  - Filters by `name` (`firstName` or `lastName` matching case-insensitive `LIKE %name%`).
  - Filters by `email` (matching case-insensitive `LIKE %email%`).
  - Filters by `role` (`ADMIN`, `MANAGER`, `SALES`, `SUPPORT`).
  - Filters by `status` (`enabled = true / false`).

#### Data Transfer Objects (`user.dto`)
- **`CreateUserRequest.java`**:
  - `firstName` (`@NotBlank`, `@Size(max=50)`)
  - `lastName` (`@NotBlank`, `@Size(max=50)`)
  - `email` (`@NotBlank`, `@Email`, `@Size(max=100)`)
  - `phone` (`@Pattern(regexp = "^$|^\\+?[0-9]{7,15}$")`)
  - `password` (`@NotBlank`, `@Size(min=6)`)
  - `role` (`@NotNull` `Role` enum)
- **`UpdateUserRequest.java`**:
  - `firstName` (`@NotBlank`, `@Size(max=50)`)
  - `lastName` (`@NotBlank`, `@Size(max=50)`)
  - `phone` (`@Pattern`)
  - `role` (`@NotNull` `Role`)
- **`UserResponse.java`**:
  - Contains `id`, `firstName`, `lastName`, `email`, `phone`, `role`, `enabled`, `isDeleted`, `createdAt`, `updatedAt`.
- **`UserSearchCriteria.java`**:
  - Search filter criteria wrapper (`name`, `email`, `role`, `status`).

#### `UserManagementMapper.java` — Object Mapping (`user.mapper`)
- **`toResponse(User entity)`**: Converts `User` entity to `UserResponse`.
- **`toResponseList(List<User> entityList)`**: Converts a list of `User` entities to a list of `UserResponse` DTOs.

#### `UserService.java` & `UserServiceImpl.java` — Business Logic (`user.service`)
- **`createUser(CreateUserRequest request)`**: Validates email uniqueness, hashes password with BCrypt, saves user to MySQL, returns `UserResponse`.
- **`getUserById(Long id)`**: Retrieves active user by ID or throws `ResourceNotFoundException`.
- **`getAllUsers(Pageable pageable)`**: Retrieves paginated list of non-deleted users using `PageResponse`.
- **`updateUser(Long id, UpdateUserRequest request)`**: Updates `firstName`, `lastName`, `phone`, `role`.
- **`deleteUser(Long id)`**: Hard deletes user from the database.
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
| **`DELETE`** | `/api/users/{id}` | `hasRole('ADMIN')` | Hard delete user |
| **`PATCH`** | `/api/users/{id}/activate` | `hasRole('ADMIN')` | Activate user account |
| **`PATCH`** | `/api/users/{id}/deactivate` | `hasRole('ADMIN')` | Deactivate user account |
| **`GET`** | `/api/users/search` | `hasAnyRole('ADMIN', 'MANAGER')` | Search & filter users |

### Technical Stack
| Component | Technology | Version |
| :--- | :--- | :--- |
| **Language** | Java | 17+ |
| **Framework** | Spring Boot | 3.x |
| **Database** | MySQL | 8.x |
| **Migrations** | Flyway | 10.x |
| **Security** | Spring Security + JJWT | 0.12.5 |
| **ORM** | Spring Data JPA / Hibernate | 6.x |
| **API Docs** | Swagger OpenAPI (springdoc-ui) | 2.5.0 |
| **Utilities** | Lombok | 1.18.x |

---

### 11. Deal Management Module (`com.crm.backend.deal`)

#### Entities and Migration
- **`Deal.java`**: Represents a sales opportunity associated with a Customer and optionally a Contact. Tracks `title`, `value`, `probability`, `expectedRevenue`, `stage`, `status`, `closeDate`, `actualCloseDate`, and `lossReason`.
- **`V9__add_deal_loss_reason.sql`**: Added `loss_reason` to enforce strict tracking of why deals are lost.

#### Business Logic (`DealServiceImpl.java`)
- **Stage Progression Rules**: Automatically updates probabilities based on the stage (`PROSPECTING`: 10%, `PROPOSAL`: 50%, `NEGOTIATION`: 80%).
- **Closed Status Rules**: 
  - `CLOSED_WON`: Sets probability to 100%, status to `CLOSED`, and actual close date to today.
  - `CLOSED_LOST`: Requires a `lossReason` to be provided, sets probability to 0%, status to `CLOSED`, and actual close date to today.
- **Admin Override**: Only users with the `ADMIN` role can edit a deal once its status is `CLOSED`.

#### Integrations
- **Dashboard API**: Provides `averageDealSize`, `totalDeals`, `wonDeals`, `lostDeals`, and `dealWinRate` for analytics.
- **Lead Conversion**: `LeadServiceImpl` optionally accepts Deal payload data to generate a new Deal dynamically upon converting a Lead.

---

## Database Migrations (Flyway)

The CRM system uses **Flyway** for production-grade database schema versioning and migration management.
Automatic schema generation by Hibernate is disabled (`spring.jpa.hibernate.ddl-auto=validate`), ensuring that Flyway is the **sole source of truth** for database schema evolution while Hibernate manages ORM mappings and queries.

### Migration Directory & File Structure

Migration scripts reside in:
`src/main/resources/db/migration/`

```
src/main/resources/
└── db/
    └── migration/
        ├── V1__initial_schema.sql
        └── V2__seed_admin.sql
```

### Existing Migrations

- **`V1__initial_schema.sql`**: Creates core tables (`users`, `customers`, `contacts`), indexes, foreign keys, unique constraints, and audit columns.
- **`V2__seed_admin.sql`**: Seeds default initial system administrator user (`admin@crm.com`).

### Naming Convention for Future Migrations

All future schema changes must follow Flyway's strict versioned migration naming convention:

```text
V<VERSION>__<DESCRIPTION>.sql
```

**Rules**:
1. Prefix with capital **`V`**.
2. Sequence number version (e.g., `V3`, `V4`, `V5`).
3. **Double underscore (`__`)** separator between version number and description.
4. Descriptive lowercase name separated by underscores (e.g., `V3__contact_module.sql`, `V4__lead_module.sql`, `V5__deal_module.sql`).
5. Extension must be **`.sql`**.

### How to Add a New Migration

1. Create a new SQL file under `src/main/resources/db/migration/` following the naming convention (e.g. `V3__lead_module.sql`).
2. Add standard SQL DDL statements (e.g. `CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX`).
3. Restart the Spring Boot application or run `mvn compile`.
4. Flyway automatically detects the unapplied version script, validates checksums, executes it inside a transaction, and records the execution in the `flyway_schema_history` table.

### Best Practices & Rules

1. **Immutability**: Never modify or rename an already executed migration file. Once applied in any environment, its checksum is locked in `flyway_schema_history`.
2. **Schema Validation**: On startup, Flyway validates all applied script checksums against current classpath files (`spring.flyway.validate-on-migrate=true`). Any mismatch will prevent application startup to preserve data integrity.
3. **Hibernate Sync**: Keep JPA entity annotations `@Entity`, `@Column`, `@Table` strictly synchronized with Flyway SQL DDL. Hibernate will validate the schema at startup (`spring.jpa.hibernate.ddl-auto=validate`).
4. **Idempotency**: Use `CREATE TABLE IF NOT EXISTS` or defensive checks where applicable.

---

## Application Configuration Properties

- **`application.yml`**:
  - `server.port`: `8080`
  - `app.jwt.secret`: Base64 HMAC secret key.
  - `app.jwt.expiration-milliseconds`: Token validity (24 hours).
  - `app.cors.allowed-origins`: Allowed frontend client URLs (`localhost:3000`, `localhost:5173`).

- **`application-dev.yml`**:
  - `spring.datasource.url`: `jdbc:mysql://localhost:3306/crm_db`
  - `spring.datasource.username`: `root`
  - `spring.datasource.password`: `Jeevan@123`
  - `spring.jpa.hibernate.ddl-auto`: `validate`
  - `spring.flyway.enabled`: `true`
  - `spring.flyway.locations`: `classpath:db/migration`
  - `springdoc.swagger-ui.path`: `/swagger-ui.html`
