// ============================================================
// Analytics Service — AI-style gap calculations and insights
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

/**
 * Perform Gap Analysis for a specific employee
 */
const getEmployeeGapAnalysis = async (employeeId) => {
  const user = await prisma.user.findUnique({
    where: { id: employeeId },
    include: {
      skills: {
        include: { skill: true }
      }
    }
  });

  if (!user) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Employee not found');

  const skills = user.skills;
  
  if (skills.length === 0) {
    return {
      readinessPercentage: 0,
      gaps: [],
      insights: ["No skills mapped. Please complete the skill assessment."],
      recommendations: []
    };
  }

  let totalTarget = 0;
  let totalProficiency = 0;
  const gaps = [];

  skills.forEach(es => {
    totalTarget += es.targetLevel;
    // Cap proficiency at target for readiness calculation (exceeding target doesn't make you "more" than 100% ready for the current role definition)
    totalProficiency += Math.min(es.proficiencyLevel, es.targetLevel);

    if (es.proficiencyLevel < es.targetLevel) {
      gaps.push({
        skillId: es.skill.id,
        skillName: es.skill.name,
        category: es.skill.category,
        current: es.proficiencyLevel,
        target: es.targetLevel,
        gapSize: es.targetLevel - es.proficiencyLevel
      });
    }
  });

  const readinessPercentage = Math.round((totalProficiency / totalTarget) * 100);

  // Generate Smart Insights (Mock AI Logic)
  const insights = [];
  if (readinessPercentage >= 90) {
    insights.push(`${user.firstName} is highly proficient and exceeds expectations in their current role. Consider discussing promotion paths.`);
  } else if (readinessPercentage >= 70) {
    insights.push(`${user.firstName} is performing well but has specific areas for improvement before taking on senior responsibilities.`);
  } else {
    insights.push(`${user.firstName} requires immediate support to meet core role expectations.`);
  }

  const criticalGaps = gaps.filter(g => g.gapSize >= 2);
  if (criticalGaps.length > 0) {
    insights.push(`Critical intervention required: ${criticalGaps.length} skills have severe gaps (2+ levels).`);
  }

  // Generate Training Recommendations based on gaps
  const recommendations = gaps.map(gap => {
    let type = 'Course';
    if (gap.category === 'SOFT_SKILL') type = 'Workshop';
    if (gap.category === 'LEADERSHIP') type = 'Mentorship Program';

    return {
      title: `Advanced ${gap.skillName} ${type}`,
      type,
      skillName: gap.skillName,
      priority: gap.gapSize >= 2 ? 'High' : 'Medium'
    };
  });

  return {
    employee: { id: user.id, name: `${user.firstName} ${user.lastName}`, position: user.position },
    readinessPercentage,
    gaps: gaps.sort((a, b) => b.gapSize - a.gapSize), // Sort largest gaps first
    insights,
    recommendations
  };
};

/**
 * Team/Organization wide gap analysis
 */
const getTeamGapAnalysis = async (managerId) => {
  const users = await prisma.user.findMany({
    where: { managerId, isActive: true }
  });

  const analyses = await Promise.all(
    users.map(u => getEmployeeGapAnalysis(u.id))
  );

  let teamReadiness = 0;
  let totalGaps = 0;
  const criticalSkillsMap = new Map();

  analyses.forEach(a => {
    teamReadiness += a.readinessPercentage;
    totalGaps += a.gaps.length;

    a.gaps.forEach(g => {
      if (criticalSkillsMap.has(g.skillName)) {
        criticalSkillsMap.set(g.skillName, criticalSkillsMap.get(g.skillName) + 1);
      } else {
        criticalSkillsMap.set(g.skillName, 1);
      }
    });
  });

  const avgReadiness = analyses.length ? Math.round(teamReadiness / analyses.length) : 0;
  
  const commonGaps = Array.from(criticalSkillsMap.entries())
    .map(([skill, count]) => ({ skill, affectedEmployees: count }))
    .sort((a, b) => b.affectedEmployees - a.affectedEmployees)
    .slice(0, 3); // Top 3 team gaps

  return {
    avgTeamReadiness: avgReadiness,
    totalTeamGaps: totalGaps,
    topCommonGaps: commonGaps,
    individualAnalyses: analyses
  };
};

/**
 * Advanced Dashboard Analytics (KPIs and Chart Data)
 */
const getDashboardAnalytics = async () => {
  // 1. KPI Stats
  const totalEmployees = await prisma.user.count({ where: { role: 'EMPLOYEE' } });
  
  const reviews = await prisma.review.findMany({ select: { rating: true } });
  const avgRating = reviews.length ? (reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / reviews.length).toFixed(1) : 0;
  
  const activeGoals = await prisma.goal.count({ where: { status: 'IN_PROGRESS' } });
  
  const trainings = await prisma.employeeTraining.findMany({ select: { status: true } });
  const completedTrainings = trainings.filter(t => t.status === 'COMPLETED').length;
  const trainingCompletionRate = trainings.length ? Math.round((completedTrainings / trainings.length) * 100) : 0;

  // 2. Chart: Performance Distribution
  const performanceDist = [1, 2, 3, 4, 5].map(rating => ({
    name: `${rating} Star`,
    count: reviews.filter(r => r.rating === rating).length
  }));

  // 3. Chart: Skill Distribution
  const skills = await prisma.skill.groupBy({
    by: ['category'],
    _count: { id: true }
  });
  const skillDist = skills.map(s => ({
    name: s.category,
    value: s._count.id
  }));

  // 4. Chart: Training Status
  const trainingDist = [
    { name: 'Completed', value: completedTrainings },
    { name: 'In Progress', value: trainings.filter(t => t.status === 'IN_PROGRESS').length },
    { name: 'Not Started', value: trainings.filter(t => t.status === 'NOT_STARTED').length },
  ];

  // 5. Chart: Attrition & Department Metrics (Mocked based on Active Status)
  const users = await prisma.user.findMany({ select: { department: true, isActive: true } });
  const deptDistRaw = users.reduce((acc, u) => {
    const dept = u.department || 'Unassigned';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});
  
  const deptDist = Object.entries(deptDistRaw).map(([name, count]) => ({ name, count }));

  const activeCount = users.filter(u => u.isActive).length;
  const inactiveCount = users.filter(u => !u.isActive).length;
  const attritionRate = users.length ? Math.round((inactiveCount / users.length) * 100) : 0;

  return {
    kpis: {
      totalEmployees,
      avgRating,
      activeGoals,
      trainingCompletionRate,
      attritionRate
    },
    charts: {
      performanceDist,
      skillDist,
      trainingDist,
      deptDist
    }
  };
};

/**
 * AI Performance Summary Generator (Node.js Rule-Based)
 * Analyzes employee data to generate suggested review text, strengths, and weaknesses.
 */
const generatePerformanceSummary = async (employeeId) => {
  const user = await prisma.user.findUnique({
    where: { id: employeeId },
    include: {
      skills: { include: { skill: true } },
      goals: true,
      reviewsReceived: { orderBy: { createdAt: 'desc' }, take: 3 }
    }
  });

  if (!user) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Employee not found');

  // 1. Analyze Skills
  const strengths = [];
  const weaknesses = [];
  
  user.skills.forEach(es => {
    if (es.proficiencyLevel >= es.targetLevel) {
      strengths.push(es.skill.name);
    } else if (es.targetLevel - es.proficiencyLevel >= 2) {
      weaknesses.push(es.skill.name);
    }
  });

  // Fallbacks if arrays are empty
  if (strengths.length === 0) strengths.push('Adaptability', 'Team Collaboration');
  if (weaknesses.length === 0) weaknesses.push('Advanced Technical Leadership', 'Cross-functional Communication');

  // 2. Analyze Goals
  const totalGoals = user.goals.length;
  const completedGoals = user.goals.filter(g => g.status === 'COMPLETED').length;
  const goalCompletionRate = totalGoals ? Math.round((completedGoals / totalGoals) * 100) : 0;

  // 3. Analyze Past Performance
  const avgPastRating = user.reviewsReceived.length 
    ? (user.reviewsReceived.reduce((acc, r) => acc + r.rating, 0) / user.reviewsReceived.length).toFixed(1)
    : null;

  // 4. Generate Smart Summary Text
  let summaryText = `${user.firstName} has demonstrated `;
  
  if (goalCompletionRate > 80) {
    summaryText += `exceptional dedication, completing ${goalCompletionRate}% of their assigned goals. `;
  } else if (goalCompletionRate > 50) {
    summaryText += `solid progress, achieving a ${goalCompletionRate}% goal completion rate. `;
  } else {
    summaryText += `opportunities for improved focus, completing ${goalCompletionRate}% of assigned goals. `;
  }

  if (avgPastRating) {
    summaryText += `Historically, they maintain an average rating of ${avgPastRating}/5. `;
  }

  if (strengths.length > 0) {
    summaryText += `They heavily over-index in areas such as ${strengths.slice(0, 2).join(' and ')}, making them a valuable asset to the team. `;
  }

  summaryText += `Moving forward, prioritizing development in ${weaknesses.slice(0, 2).join(' and ')} will be critical for next-level career progression.`;

  return {
    generatedReview: summaryText,
    suggestedStrengths: strengths.slice(0, 4),
    suggestedWeaknesses: weaknesses.slice(0, 4)
  };
};

/**
 * Promotion Readiness Scoring Engine
 * Analyzes team to compute promotion scores based on performance, goals, leadership skills, and training.
 */
const getPromotionReadiness = async (managerId) => {
  const users = await prisma.user.findMany({
    where: { managerId, isActive: true },
    include: {
      skills: { include: { skill: true } },
      goals: true,
      reviewsReceived: { orderBy: { createdAt: 'desc' }, take: 2 },
      employeeTrainings: true
    }
  });

  const analysis = users.map(user => {
    let score = 0;

    // 1. Performance Weight (40%)
    const avgRating = user.reviewsReceived.length
      ? user.reviewsReceived.reduce((acc, r) => acc + r.rating, 0) / user.reviewsReceived.length
      : 0;
    const performanceScore = (avgRating / 5) * 40; 
    score += performanceScore;

    // 2. Goal Completion Weight (20%)
    const totalGoals = user.goals.length;
    const completedGoals = user.goals.filter(g => g.status === 'COMPLETED').length;
    const goalScore = totalGoals ? (completedGoals / totalGoals) * 20 : 0;
    score += goalScore;

    // 3. Leadership Indicators Weight (20%)
    const leadershipSkills = user.skills.filter(es => es.skill.category === 'LEADERSHIP');
    const leadershipScoreRaw = leadershipSkills.length 
      ? leadershipSkills.reduce((acc, es) => acc + Math.min(es.proficiencyLevel, es.targetLevel), 0) / (leadershipSkills.length * 5)
      : 0;
    const leadershipScore = leadershipScoreRaw * 20;
    score += leadershipScore;

    // 4. Training / Skill Benchmark (20%)
    const totalTrainings = user.employeeTrainings.length;
    const completedTrainings = user.employeeTrainings.filter(t => t.status === 'COMPLETED').length;
    const trainingScore = totalTrainings ? (completedTrainings / totalTrainings) * 20 : 10; // Default 10 if no trainings assigned
    score += trainingScore;

    const totalScore = Math.round(score);

    // Generate Recommendation
    let recommendation = 'Needs Development';
    let color = 'error';
    if (totalScore >= 85) {
      recommendation = 'Ready for Promotion';
      color = 'success';
    } else if (totalScore >= 70) {
      recommendation = 'High Potential';
      color = 'primary';
    } else if (totalScore >= 50) {
      recommendation = 'On Track';
      color = 'warning';
    }

    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      position: user.position,
      totalScore,
      breakdown: {
        performance: Math.round((performanceScore / 40) * 100),
        goals: Math.round((goalScore / 20) * 100),
        leadership: Math.round((leadershipScore / 20) * 100),
        training: Math.round((trainingScore / 20) * 100),
      },
      recommendation,
      color
    };
  });

  // Sort highest score first
  return analysis.sort((a, b) => b.totalScore - a.totalScore);
};

/**
 * Attrition Risk Prediction Engine
 * Analyzes team to predict flight risk (0-100) based on performance, engagement, and stagnation.
 */
const getAttritionRisk = async (managerId) => {
  const users = await prisma.user.findMany({
    where: { managerId, isActive: true },
    include: {
      goals: true,
      reviewsReceived: { orderBy: { createdAt: 'desc' }, take: 2 },
      employeeTrainings: true
    }
  });

  let totalRisk = 0;

  const analysis = users.map(user => {
    let riskScore = 0;
    const warningIndicators = [];

    // 1. Performance Trend (30%) - Are ratings dropping or consistently low?
    if (user.reviewsReceived.length > 0) {
      const latestRating = user.reviewsReceived[0].rating;
      if (latestRating <= 2.5) {
        riskScore += 25;
        warningIndicators.push('Consistently low performance rating');
      }
      if (user.reviewsReceived.length === 2) {
        const prevRating = user.reviewsReceived[1].rating;
        if (latestRating < prevRating) {
          riskScore += 20;
          warningIndicators.push('Recent drop in performance rating');
        }
      }
    } else {
      // No reviews yet - slight risk due to lack of feedback
      riskScore += 10;
    }

    // 2. Goal Stagnation (30%) - Cancelled or vastly overdue goals
    const activeGoals = user.goals.filter(g => g.status === 'IN_PROGRESS' || g.status === 'NOT_STARTED');
    const overdueGoals = activeGoals.filter(g => g.deadline && new Date(g.deadline) < new Date());
    
    if (overdueGoals.length > 0) {
      riskScore += Math.min(overdueGoals.length * 10, 30);
      warningIndicators.push(`${overdueGoals.length} overdue goals`);
    }
    
    const cancelledGoals = user.goals.filter(g => g.status === 'CANCELLED');
    if (cancelledGoals.length >= 2) {
      riskScore += 15;
      warningIndicators.push('High rate of abandoned goals');
    }

    // 3. Lack of Development (40%) - No training or completed trainings
    if (user.employeeTrainings.length === 0) {
      riskScore += 25;
      warningIndicators.push('No professional development enrolled');
    } else {
      const notStarted = user.employeeTrainings.filter(t => t.status === 'NOT_STARTED');
      if (notStarted.length > 2) {
        riskScore += 15;
        warningIndicators.push('Lack of engagement in assigned training');
      }
    }

    // Cap at 100
    riskScore = Math.min(Math.round(riskScore), 100);
    totalRisk += riskScore;

    // Categories
    let category = 'Low Risk';
    let color = 'success';
    let recommendation = 'Maintain regular 1-on-1s';

    if (riskScore >= 75) {
      category = 'Critical Risk';
      color = 'error';
      recommendation = 'Schedule immediate retention interview & salary review';
    } else if (riskScore >= 50) {
      category = 'High Risk';
      color = 'warning';
      recommendation = 'Create aggressive development plan & check-in';
    } else if (riskScore >= 30) {
      category = 'Medium Risk';
      color = 'info';
      recommendation = 'Assign new mentorship or training opportunities';
    }

    if (warningIndicators.length === 0) warningIndicators.push('Stable engagement detected');

    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      position: user.position,
      riskScore,
      category,
      color,
      warningIndicators,
      recommendation
    };
  });

  const avgRisk = users.length ? Math.round(totalRisk / users.length) : 0;
  
  // High risk trend counts
  const criticalCount = analysis.filter(a => a.riskScore >= 75).length;
  const highCount = analysis.filter(a => a.riskScore >= 50 && a.riskScore < 75).length;

  return {
    overview: {
      averageRiskScore: avgRisk,
      criticalRisks: criticalCount,
      highRisks: highCount,
      totalEvaluated: users.length
    },
    employees: analysis.sort((a, b) => b.riskScore - a.riskScore) // Highest risk first
  };
};

module.exports = {
  getEmployeeGapAnalysis,
  getTeamGapAnalysis,
  getDashboardAnalytics,
  generatePerformanceSummary,
  getPromotionReadiness,
  getAttritionRisk
};
