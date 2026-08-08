// RepuGraph Scoring Engine
// Converts raw business data into component scores and overall reputation score

export class ScoringEngine {

  constructor(weights = null) {
    this.weights = weights || {
      financial: 0.20,
      delivery: 0.20,
      trade: 0.15,
      quality: 0.15,
      compliance: 0.15,
      certification: 0.05,
      counterparty: 0.10,
    };
  }

  // ─── MAIN ENTRY POINT ──────────────────────────────────────────────────────
  calculate(business) {
    const isStartup = business.isStartup;
    const dataAge = this._getDataAgeMonths(business.establishedYear);

    const financial = this.scoreFinancial(business.financials, isStartup);
    const delivery = this.scoreDelivery(business.shipments, isStartup);
    const trade = this.scoreTrade(business, isStartup);
    const quality = this.scoreQuality(business.quality, isStartup);
    const compliance = this.scoreCompliance(business.compliance, isStartup);
    const certification = this.scoreCertification(business.certifications);
    const counterparty = this.scoreCounterparty(business.counterparty, isStartup);

    const components = { financial, delivery, trade, quality, compliance, certification, counterparty };

    // Weighted overall score
    let overall = 0;
    let weightUsed = 0;
    for (const [key, weight] of Object.entries(this.weights)) {
      if (components[key].applicable) {
        overall += components[key].score * weight;
        weightUsed += weight;
      }
    }

    // Normalize if not all components applicable (startup case)
    if (weightUsed < 1.0 && weightUsed > 0) {
      overall = overall / weightUsed;
    }

    overall = Math.round(Math.min(100, Math.max(0, overall)));

    // Confidence score
    const confidence = this.calculateConfidence(business, components, isStartup);

    // Score band
    const band = this.getScoreBand(overall);

    // Trend
    const trend = this.calculateTrend(business.scoreHistory);

    return {
      overall,
      confidence,
      band,
      trend,
      components,
      isStartup,
      insights: this.generateInsights(business, components, overall, isStartup),
      lastUpdated: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
  }

  // ─── FINANCIAL SCORE ────────────────────────────────────────────────────────
  scoreFinancial(fin, isStartup) {
    if (!fin || !fin.paymentBehaviour) {
      return { score: 0, applicable: false, label: "Financial & Payment", details: {}, reason: "No financial data" };
    }

    const pb = fin.paymentBehaviour;
    const bs = fin.balanceSheet;
    const pnl = fin.pnl || [];
    const collateral = fin.collateral;

    // Payment timeliness (30%)
    const onTimeRate = pb.totalTransactions > 0
      ? (pb.onTimePayments / pb.totalTransactions) : 0.5;
    const paymentTimeliness = Math.min(100, onTimeRate * 100 * 1.05); // slight bonus for consistency

    // Delay penalty
    const delayPenalty = Math.min(30, pb.averageDelayDays * 3);
    const paymentScore = Math.max(0, paymentTimeliness - delayPenalty - (pb.returnedCheques * 10));

    // Balance sheet health (25%) — if available
    let bsScore = 50; // default for startups
    if (bs) {
      const crScore = Math.min(100, (bs.currentRatio / 3) * 100); // CR of 3 = 100
      const deScore = Math.max(0, 100 - (bs.debtToEquity * 25)); // D/E of 4 = 0
      const roeScore = bs.returnOnEquity > 0
        ? Math.min(100, bs.returnOnEquity * 333) : (isStartup ? 40 : 20);
      bsScore = (crScore * 0.4 + deScore * 0.35 + roeScore * 0.25);
    }

    // P&L trend (20%)
    let pnlScore = 50;
    if (pnl.length >= 2) {
      const revenues = pnl.map(p => p.revenue);
      const growthRates = [];
      for (let i = 1; i < revenues.length; i++) {
        growthRates.push((revenues[i] - revenues[i-1]) / revenues[i-1]);
      }
      const avgGrowth = growthRates.reduce((a,b) => a+b, 0) / growthRates.length;
      pnlScore = Math.min(100, Math.max(0, 50 + avgGrowth * 200));

      // Profitability check
      const latestPnl = pnl[pnl.length - 1];
      if (latestPnl.netProfit < 0) pnlScore = Math.max(10, pnlScore - 20);
    } else if (isStartup && pnl.length === 1) {
      pnlScore = 45; // startup with limited data
    }

    // Collateral coverage (15%)
    let collateralScore = 50;
    if (collateral) {
      collateralScore = Math.min(100, collateral.collateralCoverage * 40);
    }

    // Cash flow consistency (10%)
    let cashFlowScore = 70;
    if (pb.monthlyTrend && pb.monthlyTrend.length > 3) {
      const avg = pb.monthlyTrend.reduce((a,b) => a+b, 0) / pb.monthlyTrend.length;
      const variance = pb.monthlyTrend.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / pb.monthlyTrend.length;
      const cv = avg > 0 ? Math.sqrt(variance) / avg : 1;
      cashFlowScore = Math.max(0, Math.min(100, 100 - cv * 60));
    }

    const score = Math.round(
      paymentScore * 0.30 +
      bsScore * 0.25 +
      pnlScore * 0.20 +
      collateralScore * 0.15 +
      cashFlowScore * 0.10
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Financial & Payment",
      details: {
        paymentTimeliness: Math.round(paymentTimeliness),
        paymentScore: Math.round(paymentScore),
        balanceSheetHealth: Math.round(bsScore),
        pnlTrend: Math.round(pnlScore),
        collateralCoverage: Math.round(collateralScore),
        cashFlowConsistency: Math.round(cashFlowScore),
        onTimeRate: `${Math.round(onTimeRate * 100)}%`,
        currentRatio: bs?.currentRatio?.toFixed(2) || "N/A",
        debtToEquity: bs?.debtToEquity?.toFixed(2) || "N/A",
        collateralCoverageRatio: collateral?.collateralCoverage?.toFixed(2) || "N/A",
      },
      subScores: [
        { label: "Payment Timeliness", value: Math.round(paymentScore), weight: "30%" },
        { label: "Balance Sheet Health", value: Math.round(bsScore), weight: "25%" },
        { label: "P&L Trend", value: Math.round(pnlScore), weight: "20%" },
        { label: "Collateral Coverage", value: Math.round(collateralScore), weight: "15%" },
        { label: "Cash Flow Consistency", value: Math.round(cashFlowScore), weight: "10%" },
      ]
    };
  }

  // ─── DELIVERY SCORE ─────────────────────────────────────────────────────────
  scoreDelivery(shipments, isStartup) {
    if (!shipments || shipments.total === 0) {
      return { score: isStartup ? 50 : 0, applicable: !!shipments, label: "Delivery & Operations", details: {}, reason: "No shipment data" };
    }

    const onTimeRate = shipments.onTime / shipments.total;
    const lateRate = shipments.late / shipments.total;
    const severeLateRate = shipments.severelyLate / shipments.total;
    const cancellationRate = shipments.cancelled / shipments.total;

    // On-time rate (35%)
    const onTimeScore = Math.min(100, onTimeRate * 105);

    // Delay frequency (20%)
    const delayFreqScore = Math.max(0, 100 - (lateRate * 200));

    // Average delay magnitude (15%)
    const avgDelayScore = Math.max(0, 100 - (shipments.averageDelayDays * 8));

    // Severe delays (10%)
    const severeScore = Math.max(0, 100 - (severeLateRate * 500));

    // Cancellation rate (10%)
    const cancellationScore = Math.max(0, 100 - (cancellationRate * 400));

    // Recent trend (10%)
    const recentTrend = this._calculateShipmentTrend(shipments.byMonth);

    const score = Math.round(
      onTimeScore * 0.35 +
      delayFreqScore * 0.20 +
      avgDelayScore * 0.15 +
      severeScore * 0.10 +
      cancellationScore * 0.10 +
      recentTrend * 0.10
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Delivery & Operations",
      details: {
        onTimeRate: `${Math.round(onTimeRate * 100)}%`,
        totalShipments: shipments.total,
        onTimeShipments: shipments.onTime,
        lateShipments: shipments.late,
        averageDelayDays: shipments.averageDelayDays,
        severeLate: shipments.severelyLate,
        cancelled: shipments.cancelled,
      },
      subScores: [
        { label: "On-Time Rate", value: Math.round(onTimeScore), weight: "35%" },
        { label: "Delay Frequency", value: Math.round(delayFreqScore), weight: "20%" },
        { label: "Average Delay", value: Math.round(avgDelayScore), weight: "15%" },
        { label: "Severe Delays", value: Math.round(severeScore), weight: "10%" },
        { label: "Cancellation Rate", value: Math.round(cancellationScore), weight: "10%" },
        { label: "Recent Trend", value: Math.round(recentTrend), weight: "10%" },
      ]
    };
  }

  // ─── TRADE TRACK RECORD ─────────────────────────────────────────────────────
  scoreTrade(business, isStartup) {
    const cp = business.counterparty;
    const years = new Date().getFullYear() - business.establishedYear;

    if (!cp) return { score: isStartup ? 40 : 0, applicable: false, label: "Trade Track Record", details: {} };

    // Buyer diversity (30%)
    const buyerScore = Math.min(100, cp.totalBuyers * 2.5);

    // Repeat buyer rate (30%)
    const repeatRate = cp.totalBuyers > 0 ? cp.repeatBuyers / cp.totalBuyers : 0;
    const repeatScore = Math.min(100, repeatRate * 120);

    // Export bonus (20%)
    const exportScore = business.exportStatus ? 80 : 40;

    // Business longevity (20%)
    const longevityScore = Math.min(100, years * 7);

    const score = Math.round(
      buyerScore * 0.30 +
      repeatScore * 0.30 +
      exportScore * 0.20 +
      longevityScore * 0.20
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Trade Track Record",
      details: {
        totalBuyers: cp.totalBuyers,
        repeatBuyers: cp.repeatBuyers,
        repeatRate: `${Math.round(repeatRate * 100)}%`,
        exportStatus: business.exportStatus ? "Yes" : "No",
        yearsActive: years,
      },
      subScores: [
        { label: "Buyer Diversity", value: Math.round(buyerScore), weight: "30%" },
        { label: "Repeat Buyer Rate", value: Math.round(repeatScore), weight: "30%" },
        { label: "Export Activity", value: Math.round(exportScore), weight: "20%" },
        { label: "Business Longevity", value: Math.round(longevityScore), weight: "20%" },
      ]
    };
  }

  // ─── QUALITY SCORE ──────────────────────────────────────────────────────────
  scoreQuality(quality, isStartup) {
    if (!quality || quality.totalOrders === 0) {
      return { score: isStartup ? 50 : 0, applicable: !!quality, label: "Quality Performance", details: {} };
    }

    const rejectionRate = quality.rejections / quality.totalOrders;
    const returnRate = quality.returns / quality.totalOrders;
    const complaintRate = quality.complaints / quality.totalOrders;
    const resolutionRate = quality.complaints > 0 ? quality.resolvedComplaints / quality.complaints : 1;
    const deviationRate = quality.specificationDeviations / quality.totalOrders;

    const rejectionScore = Math.max(0, 100 - rejectionRate * 500);
    const returnScore = Math.max(0, 100 - returnRate * 600);
    const complaintScore = Math.max(0, 100 - complaintRate * 400);
    const resolutionScore = resolutionRate * 100;
    const repeatScore = Math.min(100, quality.repeatOrderRate * 120);
    const deviationScore = Math.max(0, 100 - deviationRate * 400);

    const score = Math.round(
      rejectionScore * 0.25 +
      returnScore * 0.20 +
      complaintScore * 0.15 +
      resolutionScore * 0.15 +
      repeatScore * 0.15 +
      deviationScore * 0.10
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Quality Performance",
      details: {
        rejectionRate: `${(rejectionRate * 100).toFixed(1)}%`,
        returnRate: `${(returnRate * 100).toFixed(1)}%`,
        complaintResolution: `${Math.round(resolutionRate * 100)}%`,
        repeatOrderRate: `${Math.round(quality.repeatOrderRate * 100)}%`,
        inspectionPassRate: `${Math.round((quality.inspectionsPassed / quality.totalOrders) * 100)}%`,
      },
      subScores: [
        { label: "Rejection Rate", value: Math.round(rejectionScore), weight: "25%" },
        { label: "Return Rate", value: Math.round(returnScore), weight: "20%" },
        { label: "Complaint Rate", value: Math.round(complaintScore), weight: "15%" },
        { label: "Resolution Rate", value: Math.round(resolutionScore), weight: "15%" },
        { label: "Repeat Orders", value: Math.round(repeatScore), weight: "15%" },
        { label: "Spec Compliance", value: Math.round(deviationScore), weight: "10%" },
      ]
    };
  }

  // ─── COMPLIANCE SCORE ───────────────────────────────────────────────────────
  scoreCompliance(compliance, isStartup) {
    if (!compliance) return { score: 0, applicable: false, label: "Compliance", details: {} };

    const gstRate = compliance.gstDue > 0 ? compliance.gstFiled / compliance.gstDue : 1;
    const gstDelayPenalty = compliance.gstDelays * 5;
    const gstScore = Math.max(0, gstRate * 100 - gstDelayPenalty);

    const filingDelayPenalty = compliance.filingDelays * 8;
    const filingScore = Math.max(0, 100 - filingDelayPenalty);

    const licenseRate = compliance.licenseCount > 0 ? compliance.activeLicenses / compliance.licenseCount : 1;
    const licenseScore = licenseRate * 100;

    const epfScore = compliance.epfCompliant ? 100 : 0;
    const esicScore = compliance.esicCompliant ? 100 : 0;
    const factoryScore = compliance.factoryActCompliant ? 100 : 0;
    const statutoryScore = (epfScore + esicScore + factoryScore) / 3;

    const auditScore = compliance.auditResult === "Clean" ? 100
      : compliance.auditResult === "N/A" && isStartup ? 70
      : compliance.auditResult === "N/A" ? 50 : 60;

    const score = Math.round(
      gstScore * 0.30 +
      filingScore * 0.20 +
      licenseScore * 0.20 +
      statutoryScore * 0.20 +
      auditScore * 0.10
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Compliance",
      details: {
        gstCompliance: `${Math.round(gstScore)}%`,
        activeLicenses: `${compliance.activeLicenses}/${compliance.licenseCount}`,
        statutoryCompliance: `${Math.round(statutoryScore)}%`,
        auditStatus: compliance.auditResult,
        gstDelays: compliance.gstDelays,
        filingDelays: compliance.filingDelays,
      },
      subScores: [
        { label: "GST Compliance", value: Math.round(gstScore), weight: "30%" },
        { label: "Statutory Filings", value: Math.round(filingScore), weight: "20%" },
        { label: "Active Licenses", value: Math.round(licenseScore), weight: "20%" },
        { label: "Labour Compliance", value: Math.round(statutoryScore), weight: "20%" },
        { label: "Audit Status", value: Math.round(auditScore), weight: "10%" },
      ]
    };
  }

  // ─── CERTIFICATION SCORE ────────────────────────────────────────────────────
  scoreCertification(certifications) {
    if (!certifications || certifications.length === 0) {
      return { score: 30, applicable: true, label: "Certifications", details: { count: 0 } };
    }

    const now = new Date();
    let totalScore = 0;
    const certDetails = [];

    for (const cert of certifications) {
      let certScore = 0;

      if (cert.status === "Active" && cert.verified) certScore = 100;
      else if (cert.status === "Active" && !cert.verified) certScore = 70;
      else if (cert.status === "Renewed") certScore = 95;
      else if (cert.status === "Expired") certScore = 20;
      else if (cert.status === "Suspended") certScore = 0;

      // Check if expiring soon (within 60 days)
      if (cert.expiry) {
        const expiryDate = new Date(cert.expiry);
        const daysUntilExpiry = (expiryDate - now) / (1000 * 60 * 60 * 24);
        if (daysUntilExpiry > 0 && daysUntilExpiry < 60) certScore *= 0.85;
      }

      totalScore += certScore;
      certDetails.push({
        name: cert.name,
        status: cert.status,
        score: Math.round(certScore),
        expiry: cert.expiry || "Permanent",
        verified: cert.verified,
      });
    }

    const avgScore = totalScore / certifications.length;

    // Volume bonus — more certs = more credibility
    const volumeBonus = Math.min(15, (certifications.length - 1) * 5);

    return {
      score: Math.min(100, Math.max(0, Math.round(avgScore + volumeBonus))),
      applicable: true,
      label: "Certifications",
      details: {
        count: certifications.length,
        active: certifications.filter(c => c.status === "Active" || c.status === "Renewed").length,
        expired: certifications.filter(c => c.status === "Expired").length,
        certs: certDetails,
      },
      subScores: certDetails.map(c => ({ label: c.name, value: c.score, weight: `${Math.round(100/certDetails.length)}%` }))
    };
  }

  // ─── COUNTERPARTY SCORE ─────────────────────────────────────────────────────
  scoreCounterparty(counterparty, isStartup) {
    if (!counterparty) return { score: isStartup ? 40 : 0, applicable: false, label: "Counterparty Reputation", details: {} };

    const verifiedRate = counterparty.totalBuyers > 0 ? counterparty.verifiedBuyers / counterparty.totalBuyers : 0;

    // Rating score (50%)
    const ratingScore = Math.min(100, (counterparty.averageRating / 5) * 100);

    // Verified review score (30%)
    const verifiedScore = verifiedRate * 100;

    // Review volume (20%)
    const volumeScore = Math.min(100, counterparty.reviews?.length * 12.5);

    const score = Math.round(
      ratingScore * 0.50 +
      verifiedScore * 0.30 +
      volumeScore * 0.20
    );

    return {
      score: Math.min(100, Math.max(0, score)),
      applicable: true,
      label: "Counterparty Reputation",
      details: {
        averageRating: counterparty.averageRating?.toFixed(1),
        verifiedBuyers: counterparty.verifiedBuyers,
        totalBuyers: counterparty.totalBuyers,
        verifiedRate: `${Math.round(verifiedRate * 100)}%`,
      },
      subScores: [
        { label: "Average Rating", value: Math.round(ratingScore), weight: "50%" },
        { label: "Verified Reviews", value: Math.round(verifiedScore), weight: "30%" },
        { label: "Review Volume", value: Math.round(volumeScore), weight: "20%" },
      ]
    };
  }

  // ─── CONFIDENCE SCORE ───────────────────────────────────────────────────────
  calculateConfidence(business, components, isStartup) {
    let confidence = 100;

    // Data volume
    const totalTransactions = (business.shipments?.total || 0) + (business.financials?.paymentBehaviour?.totalTransactions || 0);
    if (totalTransactions < 10) confidence -= 30;
    else if (totalTransactions < 50) confidence -= 15;
    else if (totalTransactions < 100) confidence -= 5;

    // Data sources (more sources = higher confidence)
    const sourceCount = [
      business.financials?.pnl?.length > 0,
      business.financials?.balanceSheet,
      business.financials?.collateral,
      business.shipments?.total > 0,
      business.quality?.totalOrders > 0,
      business.compliance,
      business.certifications?.length > 0,
      business.counterparty?.reviews?.length > 0,
    ].filter(Boolean).length;

    confidence -= Math.max(0, (8 - sourceCount) * 5);

    // Startup penalty
    if (isStartup) confidence -= 20;

    // History depth
    const historyMonths = business.scoreHistory?.length || 0;
    if (historyMonths < 3) confidence -= 15;
    else if (historyMonths < 6) confidence -= 8;

    // Verified certifications
    const verifiedCerts = business.certifications?.filter(c => c.verified).length || 0;
    confidence += Math.min(10, verifiedCerts * 3);

    return Math.round(Math.min(99, Math.max(20, confidence)));
  }

  // ─── TREND ──────────────────────────────────────────────────────────────────
  calculateTrend(scoreHistory) {
    if (!scoreHistory || scoreHistory.length < 2) return "insufficient_data";
    const recent = scoreHistory.slice(-3).map(h => h.score);
    const older = scoreHistory.slice(-6, -3).map(h => h.score);
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.length > 0 ? older.reduce((a, b) => a + b, 0) / older.length : recentAvg;
    const diff = recentAvg - olderAvg;
    if (diff > 2) return "improving";
    if (diff < -2) return "declining";
    return "stable";
  }

  // ─── SCORE BAND ─────────────────────────────────────────────────────────────
  getScoreBand(score) {
    if (score >= 90) return { label: "Exceptional", color: "#00d4aa", hex: "#00d4aa" };
    if (score >= 80) return { label: "Strong", color: "#3b82f6", hex: "#3b82f6" };
    if (score >= 70) return { label: "Good", color: "#8b5cf6", hex: "#8b5cf6" };
    if (score >= 60) return { label: "Moderate", color: "#f59e0b", hex: "#f59e0b" };
    if (score >= 50) return { label: "Watch", color: "#f97316", hex: "#f97316" };
    return { label: "High Risk", color: "#ef4444", hex: "#ef4444" };
  }

  // ─── INSIGHTS ───────────────────────────────────────────────────────────────
  generateInsights(business, components, overall, isStartup) {
    const insights = [];

    // Delivery insight
    if (components.delivery.applicable && components.delivery.score < 75) {
      const det = components.delivery.details;
      insights.push({
        type: "warning",
        title: "Delivery Performance Needs Attention",
        desc: `On-time rate is ${det.onTimeRate} with avg delay of ${det.averageDelayDays} days. Improving delivery consistency could add 4–6 points.`,
        action: "Review logistics partnerships and production planning"
      });
    }

    if (components.delivery.applicable && components.delivery.score >= 90) {
      insights.push({
        type: "positive",
        title: "Excellent Delivery Track Record",
        desc: `${components.delivery.details.onTimeRate} on-time delivery rate is well above industry average.`,
        action: null
      });
    }

    // Financial insight — collateral
    if (components.financial.applicable && components.financial.details.collateralCoverageRatio < 1.5) {
      insights.push({
        type: "warning",
        title: "Low Collateral Coverage",
        desc: `Collateral coverage ratio of ${components.financial.details.collateralCoverageRatio}x is below recommended 2x. This limits financial score potential.`,
        action: "Consider asset registration or revaluation"
      });
    }

    // Certification insight
    const expiredCerts = business.certifications?.filter(c => c.status === "Expired") || [];
    if (expiredCerts.length > 0) {
      insights.push({
        type: "action",
        title: `${expiredCerts.length} Certification(s) Expired`,
        desc: `${expiredCerts.map(c => c.name).join(", ")} has expired. Renewing could add 3–5 points.`,
        action: "Renew certifications immediately"
      });
    }

    // Startup specific
    if (isStartup) {
      insights.push({
        type: "info",
        title: "Startup Score — Limited Data",
        desc: "Your score is calculated from available data. As you add more transactions and connect more data sources, your confidence score and overall score will improve significantly.",
        action: "Connect logistics partner API and upload GST returns"
      });
    }

    // Compliance insight
    if (components.compliance.applicable && components.compliance.score >= 90) {
      insights.push({
        type: "positive",
        title: "Strong Compliance Record",
        desc: "All statutory filings are up to date and all licenses are active.",
        action: null
      });
    }

    // Counterparty insight
    if (components.counterparty.applicable && business.counterparty?.averageRating >= 4.5) {
      insights.push({
        type: "positive",
        title: "Highly Rated by Verified Buyers",
        desc: `Average buyer rating of ${business.counterparty.averageRating}/5 from ${business.counterparty.verifiedBuyers} verified buyers.`,
        action: null
      });
    }

    return insights;
  }

  // ─── HELPERS ────────────────────────────────────────────────────────────────
  _getDataAgeMonths(establishedYear) {
    return (new Date().getFullYear() - establishedYear) * 12;
  }

  _calculateShipmentTrend(byMonth) {
    if (!byMonth || byMonth.length < 3) return 70;
    const recent = byMonth.slice(-3);
    const avgOnTimeRate = recent.reduce((sum, m) => {
      return sum + (m.total > 0 ? m.onTime / m.total : 1);
    }, 0) / recent.length;
    return Math.min(100, avgOnTimeRate * 105);
  }
}

export default ScoringEngine;
