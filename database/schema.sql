-- Khata-Sahayak Complete MySQL Schema (13+ Normalized Tables)
-- Execute via: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS khata_sahayak
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE khata_sahayak;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    role VARCHAR(30) NOT NULL DEFAULT 'ENTREPRENEUR',
    password_reset_token VARCHAR(120) NULL,
    reset_token_expiry TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    email VARCHAR(150) NOT NULL,
    login_date DATE NOT NULL,
    login_time TIME NOT NULL,
    login_status ENUM('SUCCESS', 'FAILED') NOT NULL,
    logout_time TIMESTAMP NULL,
    ip_address VARCHAR(64) NULL,
    session_id VARCHAR(120) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_login_user_date (user_id, login_date),
    CONSTRAINT fk_login_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS business_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    owner_name VARCHAR(120) NOT NULL,
    business_name VARCHAR(180) NOT NULL,
    business_type VARCHAR(180) NOT NULL,
    years_operating INT NOT NULL DEFAULT 1,
    location VARCHAR(150) NOT NULL,
    gender_category VARCHAR(60) NOT NULL DEFAULT 'Woman Entrepreneur',
    social_category VARCHAR(60) NOT NULL DEFAULT 'General',
    monthly_avg_income DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    monthly_avg_expense DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    existing_loans_monthly_emi DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    loan_purpose VARCHAR(255) NOT NULL,
    requested_amount DECIMAL(12,2) NOT NULL DEFAULT 50000.00,
    phone VARCHAR(30),
    consent_given BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_business_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ledger_entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    entry_date DATE NOT NULL,
    bill_number VARCHAR(80) NULL,
    description VARCHAR(255) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    quantity DECIMAL(10,2) NULL DEFAULT 1.00,
    rate DECIMAL(12,2) NULL,
    amount DECIMAL(12,2) NOT NULL,
    discount DECIMAL(12,2) NULL DEFAULT 0.00,
    net_amount DECIMAL(12,2) NOT NULL,
    income_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    expense_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    category ENUM('INCOME', 'EXPENSE', 'PENDING') NOT NULL,
    payment_status ENUM('PAID', 'UNPAID', 'PARTIAL') NOT NULL DEFAULT 'PAID',
    source_type ENUM('MANUAL', 'OCR', 'VOICE') NOT NULL DEFAULT 'MANUAL',
    confidence INT NOT NULL DEFAULT 100,
    provenance ENUM('EXTRACTED_FROM_DOCUMENT', 'CONFIRMED_BY_ENTREPRENEUR', 'USER_REPORTED', 'INDEPENDENTLY_VERIFIED') NOT NULL,
    source_doc VARCHAR(180),
    due_date DATE NULL,
    paid BOOLEAN NOT NULL DEFAULT FALSE,
    needs_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ledger_user_date (user_id, entry_date),
    INDEX idx_ledger_business_date (business_id, entry_date),
    CONSTRAINT fk_ledger_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ledger_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS uploaded_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    doc_code VARCHAR(60) NOT NULL,
    doc_category VARCHAR(40) NOT NULL DEFAULT 'CHECKLIST',
    name VARCHAR(180) NOT NULL,
    required_for VARCHAR(150) NOT NULL,
    status ENUM('UPLOADED', 'MISSING', 'ATTENTION') NOT NULL DEFAULT 'MISSING',
    file_name VARCHAR(255),
    stored_path VARCHAR(500),
    content_type VARCHAR(120),
    file_size BIGINT NULL,
    issue_note TEXT,
    fix_instructions TEXT,
    uploaded_at DATE NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_updoc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_updoc_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ocr_extractions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    uploaded_document_id BIGINT NULL,
    raw_text TEXT,
    extracted_json LONGTEXT,
    bill_number VARCHAR(80),
    customer_name VARCHAR(150),
    quantity DECIMAL(10,2),
    rate DECIMAL(12,2),
    total_amount DECIMAL(12,2),
    discount DECIMAL(12,2),
    net_amount DECIMAL(12,2),
    payment_status VARCHAR(40),
    status ENUM('PENDING_REVIEW', 'CONFIRMED', 'FAILED') NOT NULL DEFAULT 'PENDING_REVIEW',
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ocr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ocr_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_ocr_doc FOREIGN KEY (uploaded_document_id) REFERENCES uploaded_documents(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS chatbot_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    user_message TEXT NOT NULL,
    assistant_reply TEXT NOT NULL,
    proposed_action_json TEXT,
    action_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chat_user_time (user_id, created_at),
    CONSTRAINT fk_chat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS financial_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    total_income DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_expense DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    net_profit DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    pending_payments DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    expense_ratio INT NOT NULL DEFAULT 0,
    monthly_summary_json TEXT,
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_finrep_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_finrep_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS government_schemes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scheme_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(80) NOT NULL,
    purpose TEXT NOT NULL,
    max_limit_label VARCHAR(120) NOT NULL,
    min_loan_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    max_loan_amount DECIMAL(14,2) NOT NULL,
    eligibility_rules TEXT NOT NULL,
    required_docs TEXT NOT NULL,
    official_source_name VARCHAR(180) NOT NULL,
    official_source_url VARCHAR(255) NOT NULL,
    last_verified_date DATE NOT NULL,
    watcher_status VARCHAR(60) NOT NULL DEFAULT 'Verified Current',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS scheme_evaluations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    scheme_id BIGINT NOT NULL,
    match_level VARCHAR(60) NOT NULL,
    why_qualifies TEXT NOT NULL,
    unmet_requirements TEXT,
    recommended_next_step TEXT NOT NULL,
    evaluated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_business_scheme (business_id, scheme_id),
    CONSTRAINT fk_eval_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_eval_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_eval_scheme FOREIGN KEY (scheme_id) REFERENCES government_schemes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS loan_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    readiness_score INT NOT NULL,
    readiness_tier VARCHAR(60) NOT NULL,
    income_score INT NOT NULL DEFAULT 0,
    cashflow_score INT NOT NULL DEFAULT 0,
    record_score INT NOT NULL DEFAULT 0,
    document_score INT NOT NULL DEFAULT 0,
    stability_score INT NOT NULL DEFAULT 0,
    explanation_text TEXT NOT NULL,
    missing_info_json TEXT,
    suggestions_json TEXT,
    disclaimer VARCHAR(255) NOT NULL,
    assessed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_assess_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_assess_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gap_closer_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    report_type VARCHAR(40) NOT NULL DEFAULT 'GAP_AUDIT',
    missing_docs_count INT NOT NULL DEFAULT 0,
    duplicate_tx_count INT NOT NULL DEFAULT 0,
    unconfirmed_tx_count INT NOT NULL DEFAULT 0,
    rejection_letter_text TEXT,
    diagnosis_json LONGTEXT,
    checklist_json TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gap_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_gap_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS loan_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    business_id BIGINT NOT NULL,
    target_scheme_id BIGINT NULL,
    requested_amount DECIMAL(12,2) NOT NULL,
    readiness_score INT NOT NULL DEFAULT 0,
    readiness_tier VARCHAR(60) NOT NULL,
    current_stage INT NOT NULL DEFAULT 1,
    stage_checklist_json TEXT NOT NULL,
    file_approved BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('PREPARATION', 'APPROVED_BY_USER', 'SUBMITTED_EXTERNALLY', 'UNDER_REVIEW', 'ACTION_REQUIRED', 'COMPLETED') NOT NULL DEFAULT 'PREPARATION',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_loan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_loan_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_loan_scheme FOREIGN KEY (target_scheme_id) REFERENCES government_schemes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    business_id BIGINT NULL,
    agent_name VARCHAR(100) NOT NULL,
    action_type VARCHAR(60) NOT NULL DEFAULT 'SYSTEM_ACTION',
    action_description TEXT NOT NULL,
    requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
    approved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_business_time (business_id, created_at),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_audit_business FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;
