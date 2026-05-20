---
trigger: always_on
---

# Web Development Best Practices

> **Based on Official Guidelines & Industry Standards:**  
> - [PHP-FIG Standards (PSR-1, PSR-12)](https://www.php-fig.org/)
> - [OWASP Security Guidelines](https://owasp.org/)
> - [W3C Web Standards](https://www.w3.org/standards/)
> - [MDN Web Docs Best Practices](https://developer.mozilla.org/en-US/docs/Web)
> - [Twelve-Factor App Methodology](https://12factor.net/)
> - [REST API Design Guidelines](https://restfulapi.net/)

This rule defines comprehensive best practices for web development across PHP and other web technologies, following senior developer standards.

---

## Core Mandatory Rules for Senior Engineers

> **CRITICAL**: These are not "nice-to-have" — they are **mandatory** if you want clean, stable, production-grade web development. Every serious senior engineer and every team that cares about scale, reliability, and maintainability follows these rules.

### 1. Architecture Rules

**1.1 Keep the codebase modular**
- Each module does **one job**
- No "God files", no 2,000-line controllers
- If a file becomes messy, you **split it**

**1.2 Separate layers clearly**
- Frontend, backend, database, and business logic must **not blur together**
- ❌ No SQL in your UI layer
- ❌ No UI logic in your API controllers
- ✅ Clear separation: Presentation → Controller → Service → Repository → Database

**1.3 Consistent project structure**
- Every feature should follow the **same folder pattern**
- Any dev should be able to navigate blindfolded
- Document your structure and enforce it

---

### 2. Code Quality Rules

**2.1 DRY: Don't Repeat Yourself**
- Repeated logic = **guaranteed bugs**
- Extract common code into reusable functions/classes

**2.2 Use type systems where possible**
- TypeScript for web frontends
- DTOs on backend
- Strict schemas everywhere (Zod, Yup, JSON Schema)

**2.3 Write predictable, readable code**
- **Readable > clever**
- If someone can't understand your code in 10 seconds, it's bad
- Self-documenting code with clear naming

---

### 3. API Design Rules

**3.1 REST must follow standards**
Use proper HTTP verbs:
- `GET` = fetch data (idempotent, no side effects)
- `POST` = create new resource
- `PUT` = update entire resource (idempotent)
- `PATCH` = partial update
- `DELETE` = remove resource

**3.2 Version your APIs**
- **Never break old clients**
- Use versioning: `/api/v1/`, `/api/v2/`
- Deprecate gradually with clear warnings

**3.3 Validate every input**
- **Never trust client values**
- Validate server-side **100%** of the time
- Use validation libraries, not manual checks

---

### 4. Security Rules

**4.1 Never store plain passwords**
- Use `bcrypt` or `argon2`
- ❌ Never use MD5, SHA1, or plain text

**4.2 Always use HTTPS**
- **No exceptions** in production
- Force HTTPS redirects
- Use HSTS headers

**4.3 Sanitize all inputs**
- Prevent SQL injection → Use prepared statements
- Prevent XSS → Escape outputs
- Prevent CSRF → Use tokens

**4.4 Use environment variables**
- ❌ Never hardcode secrets
- ✅ Use `.env` files (never commit to git)
- Use secret management tools in production

---

### 5. Performance Rules

**5.1 Cache aggressively**
- **CDN → Browser → Server → Database**
- Senior devs treat caching as a **first-class feature**
- Cache invalidation strategy is critical

**5.2 Reduce asset size**
- Compress images (WebP, AVIF)
- Minify CSS/JS
- Use lazy loading
- Implement code splitting

**5.3 Avoid N+1 database queries**
- Use **joins** or **eager loading**
- Monitor slow queries
- Add proper indexes

---

### 6. Frontend Rules

**6.1 Use a design system**
- Buttons, inputs, colors — **everything must be consistent**
- Build a component library
- Enforce design tokens

**6.2 Make it responsive from day one**
- ❌ Don't try to "fix mobile later"
- Mobile-first approach
- Test on real devices

**6.3 Follow accessibility standards**
- **ARIA** labels
- Keyboard navigation
- Contrast ratios (WCAG 2.1 AA minimum)
- Screen reader compatibility

---

### 7. Git & Workflow Rules

**7.1 Small PRs (Pull Requests)**
- Huge commits slow reviews and cause bugs
- Keep PRs under 400 lines when possible
- One feature/fix per PR

**7.2 Use proper branches**
- `main` → production-ready code
- `dev` → integration branch
- `feature/*` → new features
- `bugfix/*` → bug fixes
- `hotfix/*` → urgent production fixes

**7.3 Every PR must pass**
- ✅ Linting
- ✅ Tests
- ✅ Build
- ✅ Code review (minimum 1 approval)

---

### 8. Testing Rules

**8.1 Unit test core logic**
- Edge cases **must be covered**
- Aim for >80% coverage on critical paths
- Fast, isolated, deterministic tests

**8.2 Integration tests for APIs**
- Test real database interactions
- Mock external services only
- Verify request/response contracts

**8.3 End-to-end tests for flows**
- Users don't care about your units
- They care if the **flow works**
- Test critical user journeys

---

### 9. Deployment Rules

**9.1 Everything is automated**
- **CI/CD must build, test, lint, and deploy**
- Zero manual steps
- Reproducible builds

**9.2 No manual server changes**
- Infrastructure as code (Terraform, Pulumi, CloudFormation)
- All config in version control
- Immutable infrastructure

**9.3 Rollback-friendly**
- Every release must be **reversible in seconds**
- Blue-green deployments
- Feature flags for gradual rollouts

---

### 10. Monitoring Rules

**10.1 Use logs, don't guess**
- **Structured logs** with correlation IDs
- Centralized logging (ELK, CloudWatch, Datadog)
- Log levels used correctly

**10.2 Track performance and errors**
- Error tracking (Sentry, Rollbar, Bugsnag)
- APM tools (Datadog, New Relic)
- Real User Monitoring (RUM)

**10.3 Add health checks**
- Every service must tell you if it's **alive**
- `/health` and `/ready` endpoints
- Monitor dependencies (DB, cache, external APIs)

---

## Detailed Implementation Guide

The following sections provide detailed implementation guidance for each of these mandatory rules.

---

## 1. Code Organization & Architecture

### 1.1 MVC/MVVM Pattern
**Always** use a clear separation of concerns:
- **Models**: Data layer, database interactions, business logic
- **Views**: Presentation layer, HTML/templates only
- **Controllers**: Request handling, routing logic
- **Services**: Reusable business logic

**Example Structure:**
```
project/
├── app/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Middleware/
│   └── Validators/
├── config/
├── public/
│   ├── css/
│   ├── js/
│   └── assets/
├── resources/
│   └── views/
├── routes/
├── storage/
│   ├── logs/
│   └── cache/
├── tests/
└── vendor/
```

### 1.2 Dependency Injection
Use dependency injection for better testability and maintainability:

```php
// ❌ Bad: Hard-coded dependencies
class UserController {
    public function index() {
        $db = new Database();
        return $db->getUsers();
    }
}

// ✅ Good: Dependency injection
class UserController {
    private UserRepository $userRepository;
    
    public function __construct(UserRepository $userRepository) {
        $this->userRepository = $userRepository;
    }
    
    public function index() {
        return $this->userRepository->getAll();
    }
}
```

---

## 2. Security Best Practices (OWASP)

### 2.1 SQL Injection Prevention
**ALWAYS** use prepared statements, **NEVER** concatenate SQL queries:

```php
// ❌ CRITICAL: Vulnerable to SQL injection
$userId = $_GET['id'];
$query = "SELECT * FROM users WHERE id = $userId";

// ✅ CORRECT: Using prepared statements
$stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$stmt->execute(['id' => $userId]);
```

### 2.2 XSS (Cross-Site Scripting) Prevention
**ALWAYS** escape output, **NEVER** trust user input:

```php
// ❌ Vulnerable to XSS
echo "<div>" . $_POST['username'] . "</div>";

// ✅ Escaped output
echo "<div>" . htmlspecialchars($_POST['username'], ENT_QUOTES, 'UTF-8') . "</div>";
```

### 2.3 CSRF Protection
**ALWAYS** implement CSRF tokens for state-changing operations:

```php
// Generate token
$_SESSION['csrf_token'] = bin2hex(random_bytes(32));

// Validate token
if (!hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'])) {
    die('CSRF token validation failed');
}
```

### 2.4 Password Security
**ALWAYS** use modern hashing algorithms:

```php
// ❌ Never use MD5 or SHA1
$password = md5($userPassword);

// ✅ Use password_hash and password_verify
$hashedPassword = password_hash($userPassword, PASSWORD_ARGON2ID);
$isValid = password_verify($userPassword, $hashedPassword);
```

### 2.5 Input Validation & Sanitization
**ALWAYS** validate and sanitize all inputs:

```php
// Validation
$email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
if ($email === false) {
    throw new ValidationException('Invalid email');
}

// Sanitization
$username = filter_var($_POST['username'], FILTER_SANITIZE_STRING);
```

---

## 3. Database Best Practices

### 3.1 Use ORM or Query Builder
Prefer ORM (Eloquent, Doctrine) or query builders over raw SQL:

```php
// ✅ Using Eloquent ORM
$users = User::where('status', 'active')
    ->orderBy('created_at', 'desc')
    ->limit(10)
    ->get();

// ✅ Using PDO Query Builder
$users = $db->table('users')
    ->where('status', 'active')
    ->orderBy('created_at', 'DESC')
    ->limit(10)
    ->get();
```

### 3.2 Database Transactions
Use transactions for complex operations:

```php
try {
    $db->beginTransaction();
    
    $order = Order::create($orderData);
    $order->items()->createMany($items);
    $payment = Payment::process($paymentData);
    
    $db->commit();
} catch (Exception $e) {
    $db->rollBack();
    throw $e;
}
```

### 3.3 Index Optimization
**ALWAYS** add indexes on frequently queried columns:

```sql
-- Add indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_products_category_status ON products(category_id, status);
```

### 3.4 N+1 Query Prevention
Use eager loading to prevent N+1 queries:

```php
// ❌ N+1 problem
$users = User::all();
foreach ($users as $user) {
    echo $user->profile->bio; // Triggers a query for each user
}

// ✅ Eager loading
$users = User::with('profile')->get();
foreach ($users as $user) {
    echo $user->profile->bio; // No additional queries
}
```

---

## 4. Naming Conventions

### 4.1 PHP Naming Conventions (PSR-1, PSR-12)

#### Classes & Interfaces
```php
// ✅ PascalCase
class UserController {}
interface PaymentGatewayInterface {}
abstract class BaseModel {}
```

#### Methods & Functions
```php
// ✅ camelCase
public function getUserById($id) {}
private function validateEmailAddress($email) {}
```

#### Variables
```php
// ✅ camelCase
$userId = 123;
$isAuthenticated = true;
$userProfile = [];
```

#### Constants
```php
// ✅ UPPER_SNAKE_CASE
const MAX_LOGIN_ATTEMPTS = 5;
const API_BASE_URL = 'https://api.example.com';
```

### 4.2 Database Naming Conventions

#### Table Names
```sql
-- ✅ Plural, snake_case
users
product_categories
order_items
```

#### Column Names
```sql
-- ✅ Singular, snake_case
id
user_id
created_at
email_verified_at
```

#### Foreign Keys
```sql
-- ✅ Format: {referenced_table_singular}_id
user_id (references users.id)
product_id (references products.id)
```
