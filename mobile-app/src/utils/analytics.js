// src/utils/analytics.js - AI Insights and Analytics Engine

/**
 * EPCG Analytics Engine
 * Generates intelligent insights from attendance data
 */

// ============================================
// ATTENDANCE REPORT GENERATOR
// ============================================

export function getAttendanceReport(records, startDate, endDate) {
  if (!records || records.length === 0) {
    return null;
  }

  const totalRecords = records.length;
  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const attendanceRate = totalRecords > 0 
    ? Math.round((presentCount / totalRecords) * 100) 
    : 0;

  // Group by class
  const byClass = {};
  records.forEach((r) => {
    const cls = r.class || 'General';
    if (!byClass[cls]) {
      byClass[cls] = { present: 0, absent: 0, total: 0 };
    }
    byClass[cls][r.status]++;
    byClass[cls].total++;
  });

  // Group by date
  const byDate = {};
  records.forEach((r) => {
    if (!byDate[r.date]) {
      byDate[r.date] = { present: 0, absent: 0, total: 0 };
    }
    byDate[r.date][r.status]++;
    byDate[r.date].total++;
  });

  // Unique children
  const uniqueChildren = new Set(records.map((r) => r.childName)).size;

  return {
    totalRecords,
    presentCount,
    absentCount,
    attendanceRate,
    uniqueChildren,
    byClass,
    byDate,
    startDate,
    endDate,
    generatedAt: new Date().toISOString(),
  };
}

// ============================================
// AI INSIGHTS GENERATOR
// ============================================

export function generateInsights(records) {
  if (!records || records.length === 0) {
    return [
      {
        type: 'info',
        message: 'No attendance data available for analysis',
        detail: 'Start marking attendance to see AI insights',
      },
    ];
  }

  const insights = [];

  // 1. Overall Growth Analysis
  const growthInsight = analyzeGrowth(records);
  if (growthInsight) insights.push(growthInsight);

  // 2. Attendance Pattern Analysis
  const patternInsight = analyzePatterns(records);
  if (patternInsight) insights.push(patternInsight);

  // 3. Best/Worst Performing Days
  const dayInsight = analyzeBestWorstDays(records);
  if (dayInsight) insights.push(dayInsight);

  // 4. Class Performance Comparison
  const classInsight = analyzeClassPerformance(records);
  if (classInsight) insights.push(classInsight);

  // 5. Trend Alert
  const trendAlert = generateTrendAlert(records);
  if (trendAlert) insights.push(trendAlert);

  // 6. Weekly Pattern (if enough data)
  if (records.length >= 14) {
    const weeklyInsight = analyzeWeeklyPattern(records);
    if (weeklyInsight) insights.push(weeklyInsight);
  }

  return insights;
}

// ============================================
// GROWTH ANALYSIS
// ============================================

function analyzeGrowth(records) {
  // Group by date
  const byDate = {};
  records.forEach((r) => {
    if (!byDate[r.date]) byDate[r.date] = [];
    byDate[r.date].push(r);
  });

  const dates = Object.keys(byDate).sort();
  if (dates.length < 2) return null;

  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];

  const firstCount = byDate[firstDate].filter((r) => r.status === 'present').length;
  const lastCount = byDate[lastDate].filter((r) => r.status === 'present').length;

  const growth = lastCount - firstCount;
  const growthPercent = firstCount > 0 
    ? Math.round((growth / firstCount) * 100) 
    : 0;

  if (growth > 0) {
    return {
      type: 'growth',
      message: `📈 Attendance increased by ${growthPercent}%`,
      detail: `From ${firstCount} on ${formatDate(firstDate)} to ${lastCount} on ${formatDate(lastDate)}`,
    };
  } else if (growth < 0) {
    return {
      type: 'decline',
      message: `📉 Attendance decreased by ${Math.abs(growthPercent)}%`,
      detail: `From ${firstCount} on ${formatDate(firstDate)} to ${lastCount} on ${formatDate(lastDate)}`,
    };
  }

  return null;
}

// ============================================
// PATTERN ANALYSIS
// ============================================

function analyzePatterns(records) {
  const byDate = {};
  records.forEach((r) => {
    if (!byDate[r.date]) byDate[r.date] = { total: 0, present: 0 };
    byDate[r.date].total++;
    if (r.status === 'present') byDate[r.date].present++;
  });

  const dates = Object.keys(byDate);
  if (dates.length < 3) return null;

  const rates = dates.map((d) => byDate[d].present / byDate[d].total);
  const avgRate = rates.reduce((a, b) => a + b, 0) / rates.length;
  const consistency = calculateStandardDeviation(rates) / avgRate;

  if (consistency < 0.2) {
    return {
      type: 'success',
      message: '✅ Consistent attendance pattern detected',
      detail: `Average attendance rate: ${Math.round(avgRate * 100)}% with low variation`,
    };
  } else if (consistency > 0.5) {
    return {
      type: 'warning',
      message: '⚠️ Irregular attendance pattern',
      detail: 'High variation in daily attendance suggests external factors affecting participation',
    };
  }

  return null;
}

// ============================================
// BEST/WORST DAYS ANALYSIS
// ============================================

function analyzeBestWorstDays(records) {
  const byDate = {};
  records.forEach((r) => {
    if (!byDate[r.date]) byDate[r.date] = { present: 0, absent: 0 };
    byDate[r.date][r.status]++;
  });

  const dates = Object.keys(byDate);
  if (dates.length < 3) return null;

  const ranked = dates
    .map((d) => ({
      date: d,
      rate: byDate[d].present / (byDate[d].present + byDate[d].absent),
    }))
    .sort((a, b) => b.rate - a.rate);

  const best = ranked[0];
  const worst = ranked[ranked.length - 1];

  const bestDay = new Date(best.date).toLocaleDateString('en-US', { weekday: 'long' });

  return {
    type: 'pattern',
    message: `📅 ${bestDay}s have the highest attendance`,
    detail: `Best day: ${formatDate(best.date)} (${Math.round(best.rate * 100)}%), Lowest: ${formatDate(worst.date)} (${Math.round(worst.rate * 100)}%)`,
  };
}

// ============================================
// CLASS PERFORMANCE ANALYSIS
// ============================================

function analyzeClassPerformance(records) {
  const byClass = {};
  records.forEach((r) => {
    const cls = r.class || 'General';
    if (!byClass[cls]) byClass[cls] = { present: 0, total: 0 };
    byClass[cls].total++;
    if (r.status === 'present') byClass[cls].present++;
  });

  const classes = Object.keys(byClass);
  if (classes.length < 2) return null;

  const ranked = classes
    .map((c) => ({
      class: c,
      rate: byClass[c].present / byClass[c].total,
    }))
    .sort((a, b) => b.rate - a.rate);

  const best = ranked[0];
  const worst = ranked[ranked.length - 1];

  return {
    type: 'info',
    message: `🏆 ${best.class} class has the best attendance`,
    detail: `${Math.round(best.rate * 100)}% vs ${Math.round(worst.rate * 100)}% for ${worst.class}`,
  };
}

// ============================================
// TREND ALERT
// ============================================

function generateTrendAlert(records) {
  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date));
  const recent = sorted.slice(-10);

  if (recent.length < 5) return null;

  const recentRate = recent.filter((r) => r.status === 'present').length / recent.length;
  const older = sorted.slice(0, -10);

  if (older.length < 5) return null;

  const olderRate = older.filter((r) => r.status === 'present').length / older.length;
  const change = recentRate - olderRate;

  if (change > 0.15) {
    return {
      type: 'success',
      message: '🎉 Recent improvement in attendance!',
      detail: `Up ${Math.round(change * 100)}% in the last ${recent.length} records`,
    };
  } else if (change < -0.15) {
    return {
      type: 'warning',
      message: '⚠️ Declining attendance trend',
      detail: `Down ${Math.round(Math.abs(change) * 100)}% in recent records. Consider follow-up actions.`,
    };
  }

  return null;
}

// ============================================
// WEEKLY PATTERN ANALYSIS
// ============================================

function analyzeWeeklyPattern(records) {
  const byDay = {};
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  records.forEach((r) => {
    const day = days[new Date(r.date).getDay()];
    if (!byDay[day]) byDay[day] = { present: 0, total: 0 };
    byDay[day].total++;
    if (r.status === 'present') byDay[day].present++;
  });

  const ranked = Object.keys(byDay)
    .map((d) => ({
      day: d,
      rate: byDay[d].present / byDay[d].total,
    }))
    .sort((a, b) => b.rate - a.rate);

  if (ranked.length === 0) return null;

  const best = ranked[0];

  return {
    type: 'pattern',
    message: `📊 ${best.day}s are your best attendance days`,
    detail: `${Math.round(best.rate * 100)}% average attendance on ${best.day}s`,
  };
}

// ============================================
// TREND DATA FOR CHARTS
// ============================================

export function analyzeTrends(records) {
  if (!records || records.length === 0) {
    return null;
  }

  // Group by date
  const byDate = {};
  records.forEach((r) => {
    if (!byDate[r.date]) byDate[r.date] = { present: 0, absent: 0 };
    byDate[r.date][r.status]++;
  });

  // Sort dates
  const sortedDates = Object.keys(byDate).sort();

  // Limit to last 10 dates for mobile chart
  const recentDates = sortedDates.slice(-10);

  return {
    labels: recentDates.map((d) => formatShortDate(d)),
    presentData: recentDates.map((d) => byDate[d].present),
    absentData: recentDates.map((d) => byDate[d].absent),
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatShortDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric',
  });
}

function calculateStandardDeviation(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map((v) => Math.pow(v - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
  return Math.sqrt(avgSquareDiff);
}

// ============================================
// PREDICTIVE ANALYTICS (Experimental)
// ============================================

export function predictNextAttendance(records) {
  if (records.length < 10) return null;

  // Simple moving average prediction
  const recent = records.slice(-5);
  const rate = recent.filter((r) => r.status === 'present').length / recent.length;

  const predictions = {
    low: Math.round(rate * 0.9 * 100),
    expected: Math.round(rate * 100),
    high: Math.round(rate * 1.1 * 100),
  };

  return {
    type: 'info',
    message: `🔮 Predicted attendance: ${predictions.expected}%`,
    detail: `Range: ${predictions.low}% - ${predictions.high}% based on recent trends`,
  };
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

export function generateCSV(records) {
  const headers = ['Date', 'Child Name', 'Class', 'Status', 'Marked By'];
  const rows = records.map((r) => [
    r.date,
    r.childName,
    r.class || 'General',
    r.status,
    r.markedBy || 'Unknown',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export default {
  getAttendanceReport,
  generateInsights,
  analyzeTrends,
  predictNextAttendance,
  generateCSV,
};
