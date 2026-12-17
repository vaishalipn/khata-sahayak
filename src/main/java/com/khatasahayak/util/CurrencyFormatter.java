package com.khatasahayak.util;

import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

@Component("currencyFormatter")
public class CurrencyFormatter {

    private static final Locale INDIA_LOCALE = new Locale("en", "IN");

    public String formatInr(BigDecimal amount) {
        if (amount == null) {
            return "₹0";
        }
        NumberFormat nf = NumberFormat.getNumberInstance(INDIA_LOCALE);
        nf.setMaximumFractionDigits(0);
        return "₹" + nf.format(amount.longValue());
    }

    public String formatPlainInr(BigDecimal amount) {
        if (amount == null) {
            return "INR 0";
        }
        NumberFormat nf = NumberFormat.getNumberInstance(INDIA_LOCALE);
        nf.setMaximumFractionDigits(0);
        return "INR " + nf.format(amount.longValue());
    }
}
