// ============================================================
// Skill Service
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

// --- Skill Catalog ---

const getAllSkills = async (query) => {
  const { category, search } = query;
  const where = {};
  
  if (category) where.category = category;
  if (search) where.name = { contains: search, mode: 'insensitive' };

  return await prisma.skill.findMany({
    where,
    orderBy: { name: 'asc' },
  });
};

const createSkill = async (data) => {
  const existing = await prisma.skill.findUnique({ where: { name: data.name } });
  if (existing) throw new ApiError(HTTP_STATUS.CONFLICT, 'Skill with this name already exists');
  
  return await prisma.skill.create({ data });
};

// --- Employee Skills (Matrix) ---

const getEmployeeSkills = async (employeeId) => {
  return await prisma.employeeSkill.findMany({
    where: { employeeId },
    include: {
      skill: true
    },
    orderBy: { skill: { category: 'asc' } }
  });
};

const assignSkillToEmployee = async (employeeId, data) => {
  const { skillId, proficiencyLevel, targetLevel } = data;

  const skill = await prisma.skill.findUnique({ where: { id: skillId } });
  if (!skill) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Skill not found');

  return await prisma.employeeSkill.upsert({
    where: {
      employeeId_skillId: { employeeId, skillId }
    },
    update: {
      proficiencyLevel,
      targetLevel: targetLevel || undefined
    },
    create: {
      employeeId,
      skillId,
      proficiencyLevel,
      targetLevel: targetLevel || 3
    },
    include: { skill: true }
  });
};

const removeSkillFromEmployee = async (employeeId, skillId) => {
  await prisma.employeeSkill.delete({
    where: {
      employeeId_skillId: { employeeId, skillId }
    }
  });
  return { success: true };
};

// --- Matrix for Managers ---
const getTeamSkillMatrix = async (managerId) => {
  // Get all direct reports and their skills
  return await prisma.user.findMany({
    where: { managerId, isActive: true },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      position: true,
      skills: {
        include: { skill: true }
      }
    }
  });
};

module.exports = {
  getAllSkills,
  createSkill,
  getEmployeeSkills,
  assignSkillToEmployee,
  removeSkillFromEmployee,
  getTeamSkillMatrix,
};
