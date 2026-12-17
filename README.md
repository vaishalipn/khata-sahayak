# Khata-Sahayak — From Ledger to Loan-Ready (Java Spring Boot Edition)

**Tagline:** *From handwritten business records to bank-ready financial documents.*

Khata-Sahayak is an AI-powered financial and credit-readiness assistant built with **Java 17, Spring Boot 3.3.5, Spring MVC, Spring Security, Spring Data JPA/Hibernate, Thymeleaf, MySQL 8+, OpenPDF 2.0.3, and Google Gemini AI**.

---

## 1. Technology Stack

- **Backend:** Java 17, Spring Boot 3.3.5, Spring MVC, Spring Security (BCrypt + Session Management + RBAC), Bean Validation
- **Frontend:** Thymeleaf, HTML5, CSS3, Vanilla ES6 JavaScript (Web Speech API for voice input & TTS, Canvas charts)
- **Database & ORM:** MySQL 8+, Spring Data JPA, Hibernate
- **AI Integration:** Google Gemini Multimodal API (`generateContent` REST endpoint via `java.net.http.HttpClient`)
- **PDF Generation:** OpenPDF 2.0.3 (`com.github.librepdf:openpdf`)
- **Build Tool:** Apache Maven

---

## 2. Clean Layered Project Structure

```text
pom.xml
database/
  └── schema.sql                     (14-table MySQL DDL)
src/main/java/com/khatasahayak/
  ├── KhataSahayakApplication.java
  ├── config/                        (SecurityConfig, DataSeeder)
  ├── controller/                    (Home, Auth, Admin, Dashboard, Khata, Voice, Financial, Readiness, Scheme, GapRecovery, LoanPack)
  ├── dto/                           (RegisterRequest, LedgerEntryDto, FinancialSummaryDto, ReadinessBreakdownDto, VoiceChatResponseDto, RejectionDiagnosisDto)
  ├── entity/                        (14 JPA Entities mapped to MySQL tables)
  ├── exception/                     (GlobalExceptionHandler)
  ├── model/                         (Domain Enums: LedgerCategory, PaymentStatus, ProvenanceType, TransactionSource, DocumentStatus, ApplicationStatus, LoginStatus, OcrStatus)
  ├── repository/                    (14 Spring Data JPA Repositories)
  ├── security/                      (CustomUserDetailsService, CustomLoginSuccessHandler, CustomLoginFailureHandler, CustomLogoutSuccessHandler)
  ├── service/                       (UserService, GeminiService, LedgerService, FinancialAnalysisService, ReadinessService, SchemeService, DocumentGapService, LoanApplicationService, PdfReportService, AgentLogService)
  └── util/                          (CurrencyFormatter)
src/main/resources/
  ├── application.properties
  ├── static/css/khata.css
  ├── static/js/khata-dashboard.js
  └── templates/
      ├── index.html
      ├── login.html
      ├── register.html
      ├── forgot-password.html
      ├── reset-password.html
      ├── admin-login-history.html
      └── dashboard.html
```

---

## 3. MySQL Database Setup (14 Tables)

1. Start your local **MySQL 8+** server.
2. Create the database and tables using the provided DDL script (or let Hibernate auto-create on startup via `createDatabaseIfNotExist=true`):

```bash
mysql -u root -p < database/schema.sql
```

3. Tables included:
   - `users`
   - `login_history` (retains every SUCCESS/FAILED attempt + `logout_time`; never deleted on logout)
   - `business_profiles`
   - `ledger_entries` (supports bill #, qty, rate, amount, discount, net_amount, payment_status, source_type)
   - `uploaded_documents` (checklist documents + OCR bill images stored on disk)
   - `ocr_extractions` (tracks Gemini OCR status `PENDING_REVIEW` / `CONFIRMED` / `FAILED`)
   - `chatbot_history` (persisted multilingual voice/text turns)
   - `financial_reports` (saved profit/income/expense snapshots)
   - `government_schemes`
   - `scheme_evaluations`
   - `loan_assessments` (saved readiness score snapshots)
   - `gap_closer_reports` (gap audits & rejection notice diagnoses)
   - `loan_applications`
   - `audit_logs`

### Database Backup & Recovery (`mysqldump`)

Create a timestamped SQL backup:
```bash
mysqldump -u root -p khata_sahayak > khata_sahayak_backup_$(date +%F).sql
```

Restore from backup:
```bash
mysql -u root -p khata_sahayak < khata_sahayak_backup_YYYY-MM-DD.sql
```

---

## 4. Environment Variables

Configure these environment variables before running the application (never hardcode secrets in `application.properties`):

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key | *(required for OCR, Voice AI & Rejection Diagnosis)* |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |
| `DB_URL` | MySQL JDBC connection URL | `jdbc:mysql://localhost:3306/khata_sahayak?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `root` |
| `UPLOAD_DIR` | Directory for uploaded bills & documents | `./uploads` |
| `PORT` | HTTP server port | `8080` |

---

## 5. How to Run (IntelliJ IDEA, Eclipse, or Maven CLI)

### Option A: IntelliJ IDEA
1. Open IntelliJ IDEA → **File → Open** → select `pom.xml` in the project root and click **Open as Project**.
2. Wait for Maven to download dependencies.
3. Open **Run → Edit Configurations → KhataSahayakApplication**.
4. Under **Environment Variables**, add:
   `GEMINI_API_KEY=your_key;DB_USERNAME=root;DB_PASSWORD=your_mysql_password`
5. Click **Run** (`Shift + F10`) and visit `http://localhost:8080`.

### Option B: Eclipse (Spring Tool Suite / Eclipse JEE)
1. Open Eclipse → **File → Import → Maven → Existing Maven Projects**.
2. Browse to the project folder containing `pom.xml` and click **Finish**.
3. Right-click `KhataSahayakApplication.java` → **Run As → Run Configurations → Java Application**.
4. Open the **Environment** tab and add `GEMINI_API_KEY`, `DB_USERNAME`, and `DB_PASSWORD`.
5. Click **Run** and open `http://localhost:8080`.

### Option C: Maven CLI
```bash
export GEMINI_API_KEY="your_api_key_here"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

---

## 6. Pre-Seeded Demo Credentials

On first startup, `DataSeeder.java` populates 4 verified government schemes (`PMMY MUDRA`, `PMEGP`, `Stand-Up India`, `CGTMSE`) and two demo accounts:

- **Entrepreneur Account:** `lakshmi@khatasahayak.in` / `khata123`
- **Admin Account (Login History Audit):** `admin@khatasahayak.in` / `admin123`

---

## 7. 16-Step End-to-End Verification Checklist

1. **Landing & Navigation:** Open `http://localhost:8080` and verify green/white branding, language switch, and scheme cards.
2. **Registration:** Register a new entrepreneur at `/register` and confirm automatic creation of `users`, `business_profiles`, default `uploaded_documents`, and `loan_applications`.
3. **Failed Login Audit:** Attempt a wrong password at `/login` and confirm a `FAILED` row is saved in `login_history`.
4. **Successful Login & Session:** Sign in with valid credentials; verify `SUCCESS` row is logged in `login_history`.
5. **Forgot & Reset Password:** Test `/forgot-password` → token generation → `/reset-password` → sign in with the new password.
6. **Admin Login History:** Sign in as `admin@khatasahayak.in` and open `/admin/login-history` to confirm all SUCCESS/FAILED rows and `logout_time` values are retained; verify an `ENTREPRENEUR` receives 403 Forbidden on `/admin/login-history`.
7. **Overview & Business Profile:** Edit business profile fields on `1. Overview & Journey`, save, reload, and verify MySQL persistence + 10-stage journey toggling.
8. **Smart Khata OCR (Image Preview & Extraction):** On `2. Smart Khata OCR`, upload a `.jpg`/`.png`/`.webp` handwritten bill, check the live preview & remove button, and run Gemini extraction. Verify real errors display clearly if `GEMINI_API_KEY` is missing or invalid.
9. **Editable OCR Confirmation:** Edit bill #, quantity, rate, discount, net amount, or category in the OCR review table, click **Confirm & Save All to MySQL**, and verify rows appear in `Digital Financial Ledger` with `OCR` source and stored image link.
10. **Voice Assistant & Chat History:** On `3. Voice Assistant`, test English/Kannada/Hindi query + speech synthesis, confirm a proposed ledger entry, reload, and verify `chatbot_history` persists.
11. **Finances & Recovery:** On `4. Finances & Recovery`, verify Monthly Income vs. Expense chart and Net Profit Trend chart, click **Save Report Snapshot to MySQL**, and verify `financial_reports` persistence.
12. **Payment Reminders & Recovery:** Draft a WhatsApp payment reminder for an overdue receivable and click **Mark Received** to convert `PENDING` → `INCOME` (`PAID`).
13. **Digital Financial Ledger CRUD & Filter:** Filter by category (`INCOME`/`EXPENSE`/`PENDING`), payment status (`PAID`/`UNPAID`), search keyword, sort by date, view details modal, edit modal, and delete an entry.
14. **Readiness & Fairness:** On `5. Readiness & Fairness`, save a `loan_assessments` snapshot and run the Counterfactual Fairness Test (`biasDelta = 0%`).
15. **Government Schemes:** On `6. Government Schemes`, run **Evaluate My Eligibility** and **Run Scheme Change Watcher**.
16. **Gap-Closer & Loan Pack PDF:** On `7. Gap-Closer Agent`, upload a checklist file, click **Run & Save Gap Audit**, test Rejection Letter diagnosis, then open **Loan Application Pack** and download the OpenPDF dossier.
