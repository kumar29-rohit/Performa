// ============================================================
// Training Service
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

// --- Training Catalog ---
const getAllTrainings = async (employeeId = null) => {
  const trainings = await prisma.training.findMany({
    include: { 
      skill: true,
      employees: employeeId ? { where: { employeeId } } : false
    },
    orderBy: { createdAt: 'desc' },
  });

  if (employeeId) {
    return trainings.map(t => ({
      ...t,
      isEnrolled: t.employees.length > 0,
      employees: undefined // Clean up
    }));
  }

  return trainings;
};

const createTraining = async (data) => {
  return await prisma.training.create({ data });
};

// --- Employee Training ---
const getEmployeeTrainings = async (employeeId) => {
  return await prisma.employeeTraining.findMany({
    where: { employeeId },
    include: { training: true },
    orderBy: { createdAt: 'desc' },
  });
};

const assignTrainingToEmployee = async (employeeId, data) => {
  const { trainingId, dueDate } = data;

  const training = await prisma.training.findUnique({ where: { id: trainingId } });
  if (!training) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Training not found');

  return await prisma.employeeTraining.upsert({
    where: { employeeId_trainingId: { employeeId, trainingId } },
    update: { dueDate },
    create: { employeeId, trainingId, dueDate },
    include: { training: true }
  });
};

const updateTrainingProgress = async (employeeId, trainingId, progress) => {
  let status = 'IN_PROGRESS';
  let completionDate = null;

  if (progress === 100) {
    status = 'COMPLETED';
    completionDate = new Date();
  } else if (progress === 0) {
    status = 'NOT_STARTED';
  }

  return await prisma.employeeTraining.update({
    where: { employeeId_trainingId: { employeeId, trainingId } },
    data: { progress, status, completionDate },
    include: { training: true }
  });
};

const deenrollFromTraining = async (employeeId, trainingId) => {
  return await prisma.employeeTraining.delete({
    where: { employeeId_trainingId: { employeeId, trainingId } }
  });
};

// --- Development Plans ---
const getDevelopmentPlans = async (employeeId) => {
  return await prisma.developmentPlan.findMany({
    where: { employeeId },
    orderBy: { startDate: 'desc' }
  });
};

const createDevelopmentPlan = async (employeeId, data) => {
  return await prisma.developmentPlan.create({
    data: { ...data, employeeId }
  });
};

module.exports = {
  getAllTrainings,
  createTraining,
  getEmployeeTrainings,
  assignTrainingToEmployee,
  updateTrainingProgress,
  deenrollFromTraining,
  getDevelopmentPlans,
  createDevelopmentPlan,
};
