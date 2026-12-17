package com.khatasahayak.dto;

import java.math.BigDecimal;
import java.util.List;

public class FinancialSummaryDto {

    private BigDecimal totalIncome;
    private BigDecimal totalExpense;
    private BigDecimal totalPending;
    private BigDecimal netCashFlow;
    private int expenseToIncomeRatio;
    private int incomeRegularityScore;
    private BigDecimal ageing0to15;
    private BigDecimal ageing16to30;
    private BigDecimal ageing30Plus;
    private List<MonthlyPoint> monthlySeries;
    private List<OverdueItem> overdueEntries;

    public static class MonthlyPoint {
        private String month;
        private BigDecimal income;
        private BigDecimal expense;
        private BigDecimal profit;

        public MonthlyPoint(String month, BigDecimal income, BigDecimal expense) {
            this.month = month;
            this.income = income;
            this.expense = expense;
            this.profit = income.subtract(expense);
        }
        public String getMonth() { return month; }
        public BigDecimal getIncome() { return income; }
        public BigDecimal getExpense() { return expense; }
        public BigDecimal getProfit() { return profit; }
    }

    public static class OverdueItem {
        private Long id;
        private String customerName;
        private String description;
        private BigDecimal amount;
        private long daysOverdue;

        public OverdueItem(Long id, String customerName, String description, BigDecimal amount, long daysOverdue) {
            this.id = id;
            this.customerName = customerName;
            this.description = description;
            this.amount = amount;
            this.daysOverdue = daysOverdue;
        }
        public Long getId() { return id; }
        public String getCustomerName() { return customerName; }
        public String getDescription() { return description; }
        public BigDecimal getAmount() { return amount; }
        public long getDaysOverdue() { return daysOverdue; }
    }

    public BigDecimal getTotalIncome() { return totalIncome; }
    public void setTotalIncome(BigDecimal totalIncome) { this.totalIncome = totalIncome; }

    public BigDecimal getTotalExpense() { return totalExpense; }
    public void setTotalExpense(BigDecimal totalExpense) { this.totalExpense = totalExpense; }

    public BigDecimal getTotalPending() { return totalPending; }
    public void setTotalPending(BigDecimal totalPending) { this.totalPending = totalPending; }

    public BigDecimal getNetCashFlow() { return netCashFlow; }
    public void setNetCashFlow(BigDecimal netCashFlow) { this.netCashFlow = netCashFlow; }

    public int getExpenseToIncomeRatio() { return expenseToIncomeRatio; }
    public void setExpenseToIncomeRatio(int expenseToIncomeRatio) { this.expenseToIncomeRatio = expenseToIncomeRatio; }

    public int getIncomeRegularityScore() { return incomeRegularityScore; }
    public void setIncomeRegularityScore(int incomeRegularityScore) { this.incomeRegularityScore = incomeRegularityScore; }

    public BigDecimal getAgeing0to15() { return ageing0to15; }
    public void setAgeing0to15(BigDecimal ageing0to15) { this.ageing0to15 = ageing0to15; }

    public BigDecimal getAgeing16to30() { return ageing16to30; }
    public void setAgeing16to30(BigDecimal ageing16to30) { this.ageing16to30 = ageing16to30; }

    public BigDecimal getAgeing30Plus() { return ageing30Plus; }
    public void setAgeing30Plus(BigDecimal ageing30Plus) { this.ageing30Plus = ageing30Plus; }

    public List<MonthlyPoint> getMonthlySeries() { return monthlySeries; }
    public void setMonthlySeries(List<MonthlyPoint> monthlySeries) { this.monthlySeries = monthlySeries; }

    public List<OverdueItem> getOverdueEntries() { return overdueEntries; }
    public void setOverdueEntries(List<OverdueItem> overdueEntries) { this.overdueEntries = overdueEntries; }
}
