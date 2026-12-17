package com.khatasahayak.dto;

import java.util.List;

public class ReadinessBreakdownDto {

    private int score;
    private String tier;
    private List<FactorScore> factors;
    private List<String> supportingFacts;
    private List<String> missingItems;
    private List<String> nextSteps;

    public static class FactorScore {
        private String label;
        private int points;
        private int maxPoints;
        private String evidence;
        private String status;

        public FactorScore(String label, int points, int maxPoints, String evidence, String status) {
            this.label = label;
            this.points = points;
            this.maxPoints = maxPoints;
            this.evidence = evidence;
            this.status = status;
        }

        public String getLabel() { return label; }
        public int getPoints() { return points; }
        public int getMaxPoints() { return maxPoints; }
        public String getEvidence() { return evidence; }
        public String getStatus() { return status; }
    }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }

    public List<FactorScore> getFactors() { return factors; }
    public void setFactors(List<FactorScore> factors) { this.factors = factors; }

    public List<String> getSupportingFacts() { return supportingFacts; }
    public void setSupportingFacts(List<String> supportingFacts) { this.supportingFacts = supportingFacts; }

    public List<String> getMissingItems() { return missingItems; }
    public void setMissingItems(List<String> missingItems) { this.missingItems = missingItems; }

    public List<String> getNextSteps() { return nextSteps; }
    public void setNextSteps(List<String> nextSteps) { this.nextSteps = nextSteps; }
}
