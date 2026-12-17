package com.khatasahayak.service;

import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.SchemeEvaluation;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.util.CurrencyFormatter;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class PdfReportService {

    private static final Color BRAND_GREEN = new Color(11, 70, 40);
    private static final Color LIGHT_SAGE = new Color(237, 246, 235);
    private static final Color BORDER_GRAY = new Color(212, 221, 208);

    private final CurrencyFormatter currencyFormatter;

    public PdfReportService(CurrencyFormatter currencyFormatter) {
        this.currencyFormatter = currencyFormatter;
    }

    public byte[] generateLoanPackPdf(
            BusinessProfile profile,
            FinancialSummaryDto summary,
            ReadinessBreakdownDto readiness,
            List<UploadedDocument> docs,
            List<SchemeEvaluation> evaluations,
            List<LedgerEntry> ledger
    ) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        PdfWriter.getInstance(document, out);
        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, BRAND_GREEN);
        Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
        Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BRAND_GREEN);
        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, Color.BLACK);
        Font boldBody = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, Color.BLACK);
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);

        Paragraph header = new Paragraph("KHATA-SAHAYAK — BANK-READY LOAN PREPARATION DOSSIER", titleFont);
        header.setSpacingAfter(4);
        document.add(header);

        Paragraph sub = new Paragraph(
                profile.getBusinessName() + " | Proprietor: " + profile.getOwnerName()
                        + " | Location: " + profile.getLocation(),
                subTitleFont
        );
        sub.setSpacingAfter(14);
        document.add(sub);

        document.add(new Paragraph("1. Business Profile & Assistance Request", sectionFont));
        PdfPTable profileTable = new PdfPTable(2);
        profileTable.setWidthPercentage(100);
        profileTable.setSpacingBefore(6);
        profileTable.setSpacingAfter(12);
        addKeyValRow(profileTable, "Business Activity", profile.getBusinessType(), boldBody, bodyFont);
        addKeyValRow(profileTable, "Years Operating", profile.getYearsOperating() + " years", boldBody, bodyFont);
        addKeyValRow(profileTable, "Requested Amount", currencyFormatter.formatPlainInr(profile.getRequestedAmount()), boldBody, bodyFont);
        addKeyValRow(profileTable, "Purpose of Credit", profile.getLoanPurpose(), boldBody, bodyFont);
        addKeyValRow(profileTable, "Existing Monthly EMI", currencyFormatter.formatPlainInr(profile.getExistingLoansMonthlyEmi()), boldBody, bodyFont);
        document.add(profileTable);

        document.add(new Paragraph("2. Financial Summary & Readiness Assessment", sectionFont));
        PdfPTable finTable = new PdfPTable(4);
        finTable.setWidthPercentage(100);
        finTable.setSpacingBefore(6);
        finTable.setSpacingAfter(10);
        addStyledHeaderCell(finTable, "Recorded Income", headerFont);
        addStyledHeaderCell(finTable, "Recorded Expenses", headerFont);
        addStyledHeaderCell(finTable, "Net Cash Flow", headerFont);
        addStyledHeaderCell(finTable, "Readiness Indicator", headerFont);

        addBodyCell(finTable, currencyFormatter.formatPlainInr(summary.getTotalIncome()), boldBody);
        addBodyCell(finTable, currencyFormatter.formatPlainInr(summary.getTotalExpense()), boldBody);
        addBodyCell(finTable, currencyFormatter.formatPlainInr(summary.getNetCashFlow()), boldBody);
        addBodyCell(finTable, readiness.getScore() + "% (" + readiness.getTier() + ")", boldBody);
        document.add(finTable);

        Paragraph disclaimer = new Paragraph(
                "Important: The readiness score is a documentation and preparation indicator only—not an official credit score or lending decision.",
                subTitleFont
        );
        disclaimer.setSpacingAfter(12);
        document.add(disclaimer);

        document.add(new Paragraph("3. Supporting Document Checklist", sectionFont));
        PdfPTable docTable = new PdfPTable(3);
        docTable.setWidthPercentage(100);
        docTable.setWidths(new float[]{4f, 2f, 3f});
        docTable.setSpacingBefore(6);
        docTable.setSpacingAfter(12);
        addStyledHeaderCell(docTable, "Document Name", headerFont);
        addStyledHeaderCell(docTable, "Status", headerFont);
        addStyledHeaderCell(docTable, "Attached File / Note", headerFont);

        for (UploadedDocument doc : docs) {
            addBodyCell(docTable, doc.getName(), bodyFont);
            addBodyCell(docTable, doc.getStatus().name(), boldBody);
            addBodyCell(docTable, doc.getFileName() != null ? doc.getFileName() : "Pending Upload", bodyFont);
        }
        document.add(docTable);

        if (!evaluations.isEmpty()) {
            document.add(new Paragraph("4. Matched Government Credit Schemes", sectionFont));
            PdfPTable schTable = new PdfPTable(3);
            schTable.setWidthPercentage(100);
            schTable.setWidths(new float[]{3f, 2f, 4f});
            schTable.setSpacingBefore(6);
            schTable.setSpacingAfter(12);
            addStyledHeaderCell(schTable, "Scheme", headerFont);
            addStyledHeaderCell(schTable, "Fit", headerFont);
            addStyledHeaderCell(schTable, "Explanation & Source", headerFont);

            for (SchemeEvaluation eval : evaluations) {
                addBodyCell(schTable, eval.getScheme().getName(), boldBody);
                addBodyCell(schTable, eval.getMatchLevel(), bodyFont);
                addBodyCell(schTable, eval.getWhyQualifies() + " [" + eval.getScheme().getOfficialSourceUrl() + "]", bodyFont);
            }
            document.add(schTable);
        }

        document.add(new Paragraph("5. Digitized Ledger Records (With Provenance Labels)", sectionFont));
        PdfPTable ledTable = new PdfPTable(5);
        ledTable.setWidthPercentage(100);
        ledTable.setWidths(new float[]{1.5f, 3.2f, 1.3f, 2.3f, 1.5f});
        ledTable.setSpacingBefore(6);
        addStyledHeaderCell(ledTable, "Date", headerFont);
        addStyledHeaderCell(ledTable, "Description & Party", headerFont);
        addStyledHeaderCell(ledTable, "Type", headerFont);
        addStyledHeaderCell(ledTable, "Provenance", headerFont);
        addStyledHeaderCell(ledTable, "Amount", headerFont);

        for (LedgerEntry entry : ledger) {
            addBodyCell(ledTable, entry.getEntryDate().toString(), bodyFont);
            addBodyCell(ledTable, entry.getDescription() + " (" + entry.getCustomerName() + ")", bodyFont);
            addBodyCell(ledTable, entry.getCategory().name(), bodyFont);
            addBodyCell(ledTable, entry.getProvenance().getDisplayLabel(), bodyFont);
            addBodyCell(ledTable, currencyFormatter.formatPlainInr(entry.getNetAmount() != null ? entry.getNetAmount() : entry.getAmount()), boldBody);
        }
        document.add(ledTable);

        document.close();
        return out.toByteArray();
    }

    private void addStyledHeaderCell(PdfPTable table, String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(BRAND_GREEN);
        cell.setPadding(6);
        cell.setBorderColor(BRAND_GREEN);
        table.addCell(cell);
    }

    private void addBodyCell(PdfPTable table, String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "", font));
        cell.setPadding(5);
        cell.setBorderColor(BORDER_GRAY);
        table.addCell(cell);
    }

    private void addKeyValRow(PdfPTable table, String key, String val, Font keyFont, Font valFont) {
        PdfPCell k = new PdfPCell(new Phrase(key, keyFont));
        k.setBackgroundColor(LIGHT_SAGE);
        k.setPadding(5);
        k.setBorderColor(BORDER_GRAY);
        table.addCell(k);

        PdfPCell v = new PdfPCell(new Phrase(val != null ? val : "", valFont));
        v.setPadding(5);
        v.setBorderColor(BORDER_GRAY);
        table.addCell(v);
    }
}
