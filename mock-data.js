// RepuGraph Mock Data — Rich MSME Dataset
// Includes: P&L, Balance Sheet, Shipments, Collateral, Compliance, Certifications

const MOCK_DATA = {

  businesses: [
    {
      id: "BIZ-001",
      legalName: "ABC Textiles Pvt. Ltd.",
      tradeName: "ABC Textiles",
      gstin: "27AABCT1234M1Z5",
      pan: "AABCT1234M",
      udyam: "UDYAM-MH-10-0012345",
      type: "Private Limited",
      industry: "Textile",
      subIndustry: "Garment Manufacturing",
      state: "Maharashtra",
      district: "Pune",
      establishedYear: 2017,
      exportStatus: true,
      employeeRange: "50–100",
      turnoverRange: "₹2Cr–₹10Cr",
      isStartup: false,
      logo: null,
      tags: ["ISO Certified", "Exporter", "Repeat Buyers"],

      // Financial Data
      financials: {
        pnl: [
          { year: "FY2022", revenue: 32000000, cogs: 22400000, grossProfit: 9600000, ebitda: 4800000, netProfit: 2880000 },
          { year: "FY2023", revenue: 41000000, cogs: 28700000, grossProfit: 12300000, ebitda: 6560000, netProfit: 3936000 },
          { year: "FY2024", revenue: 58000000, cogs: 39440000, grossProfit: 18560000, ebitda: 9280000, netProfit: 5568000 },
          { year: "FY2025", revenue: 72000000, cogs: 47520000, grossProfit: 24480000, ebitda: 11520000, netProfit: 6912000 },
        ],
        balanceSheet: {
          asOf: "Mar 2025",
          totalAssets: 48000000,
          currentAssets: 28000000,
          fixedAssets: 20000000,
          totalLiabilities: 18000000,
          currentLiabilities: 8000000,
          longTermDebt: 10000000,
          equity: 30000000,
          workingCapital: 20000000,
          currentRatio: 3.5,
          debtToEquity: 0.6,
          returnOnEquity: 0.23,
        },
        collateral: {
          type: "Immovable Property + Plant & Machinery",
          estimatedValue: 22000000,
          mortgaged: 10000000,
          freeCollateral: 12000000,
          collateralCoverage: 2.2,
        },
        paymentBehaviour: {
          totalTransactions: 95,
          onTimePayments: 83,
          latePayments: 9,
          veryLatePayments: 3,
          averageDelayDays: 4.2,
          returnedCheques: 1,
          monthlyTrend: [5,4,8,7,9,6,7,5,8,6,7,6],
        }
      },

      // Shipment / Delivery Data
      shipments: {
        total: 120,
        onTime: 103,
        late: 14,
        severelyLate: 3,
        cancelled: 2,
        averageDelayDays: 2.8,
        byMonth: [
          { month: "Jan", total: 12, onTime: 11, delays: 1 },
          { month: "Feb", total: 10, onTime: 10, delays: 0 },
          { month: "Mar", total: 14, onTime: 11, delays: 3 },
          { month: "Apr", total: 11, onTime: 10, delays: 1 },
          { month: "May", total: 13, onTime: 9, delays: 4 },
          { month: "Jun", total: 10, onTime: 9, delays: 1 },
          { month: "Jul", total: 11, onTime: 10, delays: 1 },
          { month: "Aug", total: 9, onTime: 9, delays: 0 },
          { month: "Sep", total: 10, onTime: 9, delays: 1 },
          { month: "Oct", total: 12, onTime: 11, delays: 1 },
          { month: "Nov", total: 9, onTime: 9, delays: 0 },
          { month: "Dec", total: 9, onTime: 8, delays: 1 },
        ],
        recentShipments: [
          { id: "SHP-1241", orderId: "ORD-2201", buyer: "Reliance Retail", dispatched: "2026-07-28", expected: "2026-08-02", actual: "2026-08-01", status: "On Time", delay: 0 },
          { id: "SHP-1242", orderId: "ORD-2202", buyer: "FabIndia", dispatched: "2026-07-30", expected: "2026-08-04", actual: "2026-08-07", status: "Delayed", delay: 3 },
          { id: "SHP-1243", orderId: "ORD-2203", buyer: "Westside", dispatched: "2026-08-01", expected: "2026-08-06", actual: "2026-08-06", status: "On Time", delay: 0 },
          { id: "SHP-1244", orderId: "ORD-2204", buyer: "Myntra", dispatched: "2026-08-03", expected: "2026-08-08", actual: "2026-08-08", status: "On Time", delay: 0 },
        ]
      },

      // Quality Data
      quality: {
        totalOrders: 120,
        rejections: 6,
        returns: 4,
        complaints: 8,
        resolvedComplaints: 7,
        inspectionsPassed: 112,
        specificationDeviations: 3,
        repeatOrderRate: 0.67,
        disputeRate: 0.05,
      },

      // Compliance Data
      compliance: {
        gstFiled: 24, gstDue: 24, gstDelays: 1,
        statutoryFilings: 12, filingDelays: 0,
        licenseCount: 4, activeLicenses: 4,
        lastAuditDate: "2025-11-15",
        auditResult: "Clean",
        epfCompliant: true,
        esicCompliant: true,
        factoryActCompliant: true,
      },

      // Certifications
      certifications: [
        { name: "ISO 9001:2015", issuer: "Bureau Veritas", issued: "2023-03-01", expiry: "2026-03-01", status: "Active", verified: true },
        { name: "OEKO-TEX Standard 100", issuer: "OEKO-TEX", issued: "2024-06-15", expiry: "2025-06-15", status: "Expired", verified: true },
        { name: "BIS Hallmark", issuer: "Bureau of Indian Standards", issued: "2024-01-10", expiry: "2027-01-10", status: "Active", verified: true },
        { name: "GOTS Certified", issuer: "Global Organic Textile Standard", issued: "2025-01-20", expiry: "2026-01-20", status: "Active", verified: true },
      ],

      // Counterparty Data
      counterparty: {
        totalBuyers: 31,
        repeatBuyers: 21,
        verifiedBuyers: 28,
        averageRating: 4.3,
        reviews: [
          { buyer: "Reliance Retail", verified: true, rating: 4.5, comment: "Consistent quality, timely delivery", date: "2026-07-10" },
          { buyer: "FabIndia", verified: true, rating: 4.0, comment: "Good quality, occasional delays", date: "2026-06-25" },
          { buyer: "Myntra", verified: true, rating: 4.5, comment: "Excellent communication, on-spec delivery", date: "2026-07-20" },
          { buyer: "Westside", verified: true, rating: 4.2, comment: "Reliable supplier, competitive pricing", date: "2026-07-05" },
        ]
      },

      // Score History
      scoreHistory: [
        { month: "Jan 2026", score: 76, confidence: 88 },
        { month: "Feb 2026", score: 78, confidence: 89 },
        { month: "Mar 2026", score: 80, confidence: 91 },
        { month: "Apr 2026", score: 78, confidence: 91 },
        { month: "May 2026", score: 79, confidence: 92 },
        { month: "Jun 2026", score: 81, confidence: 92 },
        { month: "Jul 2026", score: 82, confidence: 93 },
        { month: "Aug 2026", score: 83, confidence: 93 },
      ],

      // Recent Events
      reputationEvents: [
        { date: "2026-08-08", type: "positive", icon: "✓", title: "Certificate Renewed", desc: "GOTS Certification renewed for 2026–27", impact: "+0.3" },
        { date: "2026-08-06", type: "positive", icon: "✓", title: "On-Time Payment", desc: "₹18L payment cleared to Reliance Fabrics — 2 days early", impact: "+0.2" },
        { date: "2026-08-04", type: "negative", icon: "⚠", title: "Shipment Delayed", desc: "ORD-2202 delayed by 3 days to FabIndia", impact: "−0.4" },
        { date: "2026-07-31", type: "positive", icon: "✓", title: "Repeat Order", desc: "Myntra placed 4th consecutive order", impact: "+0.3" },
        { date: "2026-07-28", type: "positive", icon: "✓", title: "Quality Passed", desc: "Shipment SHP-1241 passed Reliance quality inspection", impact: "+0.2" },
      ],

      // Benchmarks
      benchmarks: {
        industryAverage: 72,
        maharashtraAverage: 74,
        percentile: 84,
        peerGroupSize: 847,
      }
    },

    // --- BUSINESS 2: A Startup ---
    {
      id: "BIZ-002",
      legalName: "NeoWeave Innovations LLP",
      tradeName: "NeoWeave",
      gstin: "27AACCN5678P1Z9",
      pan: "AACCN5678P",
      udyam: "UDYAM-MH-10-0098765",
      type: "LLP",
      industry: "Textile",
      subIndustry: "Technical Textile",
      state: "Maharashtra",
      district: "Nashik",
      establishedYear: 2024,
      exportStatus: false,
      employeeRange: "10–25",
      turnoverRange: "< ₹50L",
      isStartup: true,
      logo: null,
      tags: ["Startup", "Technical Textile", "Innovation"],

      financials: {
        pnl: [
          { year: "FY2025", revenue: 3200000, cogs: 2560000, grossProfit: 640000, ebitda: 128000, netProfit: -320000 },
        ],
        balanceSheet: {
          asOf: "Mar 2025",
          totalAssets: 8500000,
          currentAssets: 3200000,
          fixedAssets: 5300000,
          totalLiabilities: 6100000,
          currentLiabilities: 2100000,
          longTermDebt: 4000000,
          equity: 2400000,
          workingCapital: 1100000,
          currentRatio: 1.52,
          debtToEquity: 2.54,
          returnOnEquity: -0.13,
        },
        collateral: {
          type: "Plant & Machinery",
          estimatedValue: 5300000,
          mortgaged: 4000000,
          freeCollateral: 1300000,
          collateralCoverage: 1.33,
        },
        paymentBehaviour: {
          totalTransactions: 12,
          onTimePayments: 10,
          latePayments: 2,
          veryLatePayments: 0,
          averageDelayDays: 1.5,
          returnedCheques: 0,
          monthlyTrend: [0,0,0,0,2,3,3,4],
        }
      },

      shipments: {
        total: 18,
        onTime: 16,
        late: 2,
        severelyLate: 0,
        cancelled: 0,
        averageDelayDays: 1.2,
        byMonth: [
          { month: "Apr", total: 2, onTime: 2, delays: 0 },
          { month: "May", total: 3, onTime: 3, delays: 0 },
          { month: "Jun", total: 4, onTime: 3, delays: 1 },
          { month: "Jul", total: 5, onTime: 4, delays: 1 },
          { month: "Aug", total: 4, onTime: 4, delays: 0 },
        ],
        recentShipments: [
          { id: "SHP-0021", orderId: "ORD-0101", buyer: "Maharashtra Govt. Tender", dispatched: "2026-07-25", expected: "2026-08-01", actual: "2026-08-01", status: "On Time", delay: 0 },
          { id: "SHP-0022", orderId: "ORD-0102", buyer: "Local Distributor A", dispatched: "2026-08-02", expected: "2026-08-06", actual: "2026-08-08", status: "Delayed", delay: 2 },
        ]
      },

      quality: {
        totalOrders: 18,
        rejections: 1,
        returns: 0,
        complaints: 1,
        resolvedComplaints: 1,
        inspectionsPassed: 17,
        specificationDeviations: 1,
        repeatOrderRate: 0.33,
        disputeRate: 0.05,
      },

      compliance: {
        gstFiled: 6, gstDue: 6, gstDelays: 0,
        statutoryFilings: 3, filingDelays: 0,
        licenseCount: 2, activeLicenses: 2,
        lastAuditDate: null,
        auditResult: "N/A",
        epfCompliant: true, esicCompliant: true, factoryActCompliant: true,
      },

      certifications: [
        { name: "Udyam Registration", issuer: "MSME Ministry", issued: "2024-03-15", expiry: null, status: "Active", verified: true },
        { name: "Startup India Recognition", issuer: "DPIIT", issued: "2024-05-01", expiry: null, status: "Active", verified: true },
      ],

      counterparty: {
        totalBuyers: 5,
        repeatBuyers: 2,
        verifiedBuyers: 3,
        averageRating: 4.1,
        reviews: [
          { buyer: "Maharashtra Govt.", verified: true, rating: 4.2, comment: "Promising quality for a new entrant", date: "2026-08-01" },
          { buyer: "Local Distributor A", verified: false, rating: 4.0, comment: "Good product, slight delivery delay", date: "2026-08-08" },
        ]
      },

      scoreHistory: [
        { month: "Apr 2026", score: 41, confidence: 42 },
        { month: "May 2026", score: 44, confidence: 47 },
        { month: "Jun 2026", score: 48, confidence: 52 },
        { month: "Jul 2026", score: 52, confidence: 58 },
        { month: "Aug 2026", score: 55, confidence: 61 },
      ],

      reputationEvents: [
        { date: "2026-08-08", type: "positive", icon: "✓", title: "DPIIT Recognition Active", desc: "Startup India recognition verified", impact: "+1.2" },
        { date: "2026-08-08", type: "negative", icon: "⚠", title: "Shipment Delayed 2 days", desc: "ORD-0102 to Local Distributor A delayed", impact: "−0.5" },
        { date: "2026-08-01", type: "positive", icon: "✓", title: "Govt. Order Completed", desc: "Maharashtra Govt. tender fulfilled on time", impact: "+1.0" },
        { date: "2026-07-10", type: "info", icon: "ℹ", title: "Low Data Volume", desc: "Score confidence limited — only 18 shipments tracked", impact: "Confidence adjusted" },
      ],

      benchmarks: {
        industryAverage: 72,
        maharashtraAverage: 74,
        percentile: 18,
        peerGroupSize: 847,
      }
    },

    // --- BUSINESS 3: Strong Performer ---
    {
      id: "BIZ-003",
      legalName: "Shree Laxmi Fabrics Ltd.",
      tradeName: "SL Fabrics",
      gstin: "27AABCS9988Q1Z2",
      pan: "AABCS9988Q",
      udyam: "UDYAM-MH-10-0054321",
      type: "Private Limited",
      industry: "Textile",
      subIndustry: "Fabric Manufacturing",
      state: "Maharashtra",
      district: "Ichalkaranji",
      establishedYear: 2009,
      exportStatus: true,
      employeeRange: "100–250",
      turnoverRange: "₹10Cr–₹50Cr",
      isStartup: false,
      logo: null,
      tags: ["Export House", "ISO Certified", "BIS Certified", "Long Standing"],

      financials: {
        pnl: [
          { year: "FY2022", revenue: 120000000, cogs: 84000000, grossProfit: 36000000, ebitda: 18000000, netProfit: 10800000 },
          { year: "FY2023", revenue: 145000000, cogs: 101500000, grossProfit: 43500000, ebitda: 21750000, netProfit: 13050000 },
          { year: "FY2024", revenue: 172000000, cogs: 120400000, grossProfit: 51600000, ebitda: 25800000, netProfit: 15480000 },
          { year: "FY2025", revenue: 198000000, cogs: 138600000, grossProfit: 59400000, ebitda: 29700000, netProfit: 17820000 },
        ],
        balanceSheet: {
          asOf: "Mar 2025",
          totalAssets: 145000000,
          currentAssets: 68000000,
          fixedAssets: 77000000,
          totalLiabilities: 52000000,
          currentLiabilities: 18000000,
          longTermDebt: 34000000,
          equity: 93000000,
          workingCapital: 50000000,
          currentRatio: 3.78,
          debtToEquity: 0.56,
          returnOnEquity: 0.19,
        },
        collateral: {
          type: "Factory Land + Plant & Machinery",
          estimatedValue: 85000000,
          mortgaged: 34000000,
          freeCollateral: 51000000,
          collateralCoverage: 2.5,
        },
        paymentBehaviour: {
          totalTransactions: 340,
          onTimePayments: 326,
          latePayments: 12,
          veryLatePayments: 2,
          averageDelayDays: 1.8,
          returnedCheques: 0,
          monthlyTrend: [28,30,29,27,26,30,29,28,27,29,30,28],
        }
      },

      shipments: {
        total: 380,
        onTime: 365,
        late: 13,
        severelyLate: 2,
        cancelled: 1,
        averageDelayDays: 1.4,
        byMonth: [
          { month: "Jan", total: 32, onTime: 31, delays: 1 },
          { month: "Feb", total: 30, onTime: 29, delays: 1 },
          { month: "Mar", total: 34, onTime: 33, delays: 1 },
          { month: "Apr", total: 31, onTime: 30, delays: 1 },
          { month: "May", total: 33, onTime: 32, delays: 1 },
          { month: "Jun", total: 30, onTime: 29, delays: 1 },
          { month: "Jul", total: 32, onTime: 32, delays: 0 },
          { month: "Aug", total: 28, onTime: 28, delays: 0 },
        ],
        recentShipments: [
          { id: "SHP-3801", orderId: "ORD-5501", buyer: "H&M Sourcing", dispatched: "2026-08-05", expected: "2026-08-10", actual: null, status: "In Transit", delay: 0 },
          { id: "SHP-3800", orderId: "ORD-5500", buyer: "Arvind Ltd.", dispatched: "2026-08-01", expected: "2026-08-06", actual: "2026-08-06", status: "On Time", delay: 0 },
          { id: "SHP-3799", orderId: "ORD-5499", buyer: "Raymond", dispatched: "2026-07-28", expected: "2026-08-02", actual: "2026-08-02", status: "On Time", delay: 0 },
        ]
      },

      quality: {
        totalOrders: 380,
        rejections: 4,
        returns: 2,
        complaints: 5,
        resolvedComplaints: 5,
        inspectionsPassed: 376,
        specificationDeviations: 1,
        repeatOrderRate: 0.81,
        disputeRate: 0.01,
      },

      compliance: {
        gstFiled: 48, gstDue: 48, gstDelays: 0,
        statutoryFilings: 24, filingDelays: 0,
        licenseCount: 7, activeLicenses: 7,
        lastAuditDate: "2026-01-20",
        auditResult: "Clean",
        epfCompliant: true, esicCompliant: true, factoryActCompliant: true,
      },

      certifications: [
        { name: "ISO 9001:2015", issuer: "TÜV SÜD", issued: "2022-02-01", expiry: "2025-02-01", status: "Renewed", verified: true },
        { name: "ISO 14001:2015", issuer: "TÜV SÜD", issued: "2022-02-01", expiry: "2025-02-01", status: "Active", verified: true },
        { name: "OEKO-TEX Standard 100", issuer: "OEKO-TEX", issued: "2025-03-10", expiry: "2026-03-10", status: "Active", verified: true },
        { name: "GOTS Certified", issuer: "GOTS", issued: "2024-08-01", expiry: "2025-08-01", status: "Active", verified: true },
        { name: "BIS Certification", issuer: "Bureau of Indian Standards", issued: "2023-06-15", expiry: "2026-06-15", status: "Active", verified: true },
      ],

      counterparty: {
        totalBuyers: 89,
        repeatBuyers: 72,
        verifiedBuyers: 85,
        averageRating: 4.6,
        reviews: [
          { buyer: "H&M Sourcing", verified: true, rating: 4.8, comment: "Outstanding quality and reliability", date: "2026-07-15" },
          { buyer: "Arvind Ltd.", verified: true, rating: 4.6, comment: "Consistent, 3+ years of reliable supply", date: "2026-08-01" },
          { buyer: "Raymond", verified: true, rating: 4.7, comment: "Excellent quality control", date: "2026-07-28" },
        ]
      },

      scoreHistory: [
        { month: "Jan 2026", score: 86, confidence: 96 },
        { month: "Feb 2026", score: 87, confidence: 96 },
        { month: "Mar 2026", score: 88, confidence: 97 },
        { month: "Apr 2026", score: 88, confidence: 97 },
        { month: "May 2026", score: 89, confidence: 97 },
        { month: "Jun 2026", score: 89, confidence: 98 },
        { month: "Jul 2026", score: 91, confidence: 98 },
        { month: "Aug 2026", score: 91, confidence: 98 },
      ],

      reputationEvents: [
        { date: "2026-08-05", type: "positive", icon: "✓", title: "H&M Sourcing Order In Transit", desc: "ORD-5501 dispatched on schedule for H&M", impact: "+0.2" },
        { date: "2026-07-28", type: "positive", icon: "✓", title: "Zero Delays — July", desc: "All July shipments delivered on time", impact: "+0.5" },
        { date: "2026-07-15", type: "positive", icon: "✓", title: "Top-Rated Review", desc: "H&M Sourcing rated 4.8/5 — verified transaction", impact: "+0.4" },
      ],

      benchmarks: {
        industryAverage: 72,
        maharashtraAverage: 74,
        percentile: 97,
        peerGroupSize: 847,
      }
    }
  ],

  // Score weights (admin-configurable)
  scoringWeights: {
    financial: 0.20,
    delivery: 0.20,
    trade: 0.15,
    quality: 0.15,
    compliance: 0.15,
    certification: 0.05,
    counterparty: 0.10,
  },

  // Industry benchmarks
  industryBenchmarks: {
    textile: {
      averageScore: 72,
      maharashtraAverage: 74,
      topQuartile: 84,
      bottomQuartile: 58,
    }
  }
};

export default MOCK_DATA;
