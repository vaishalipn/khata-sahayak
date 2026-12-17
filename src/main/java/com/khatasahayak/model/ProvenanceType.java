package com.khatasahayak.model;

public enum ProvenanceType {
    EXTRACTED_FROM_DOCUMENT("Extracted from Document"),
    CONFIRMED_BY_ENTREPRENEUR("Confirmed by Entrepreneur"),
    USER_REPORTED("User-Reported"),
    INDEPENDENTLY_VERIFIED("Independently Verified");

    private final String displayLabel;

    ProvenanceType(String displayLabel) {
        this.displayLabel = displayLabel;
    }

    public String getDisplayLabel() {
        return displayLabel;
    }
}
