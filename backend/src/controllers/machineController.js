const mongoose = require('mongoose');
const machineService = require('../services/machineService');
const asyncHandler = require('../middlewares/asyncHandler');

const getMachines = asyncHandler(async (req, res) => {
  const page = Number.parseInt(req.query.page, 10) || 1;
  const limit = Number.parseInt(req.query.limit, 10) || 50;
  const assignedFactory =
    req.user.role === 'admin' || !req.user.assignedFactory
      ? null
      : new mongoose.Types.ObjectId(req.user.assignedFactory);

  if (!assignedFactory && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Your account is not assigned to a factory' });
  }

  const result = await machineService.listMachines({
    filters: {
      factoryId: req.query.factoryId
        ? new mongoose.Types.ObjectId(req.query.factoryId)
        : null,
      lineId: req.query.lineId ? new mongoose.Types.ObjectId(req.query.lineId) : null,
      status: req.query.status || null,
      type: req.query.type || null
    },
    page,
    limit,
    assignedFactory
  });

  return res.json({
    success: true,
    data: result.data,
    meta: { page, limit, total: result.total, statusCounts: result.statusCounts }
  });
});

const getMachine = asyncHandler(async (req, res) => {
  const machine = await machineService.getMachineById(
    new mongoose.Types.ObjectId(req.params.id)
  );
  if (!machine) {
    return res.status(404).json({ success: false, message: 'Machine not found' });
  }

  if (
    req.user.role !== 'admin' &&
    (!req.user.assignedFactory ||
      String(machine.factory.id) !== String(req.user.assignedFactory))
  ) {
    return res.status(403).json({ success: false, message: 'Access to this machine is forbidden' });
  }

  return res.json({ success: true, data: machine });
});

module.exports = { getMachines, getMachine };
