const express = require('express');
const machineController = require('../controllers/machineController');
const { validateObjectId } = require('../middlewares/auth');
const {
  validateMachineQuery,
  handleMachineQueryValidation
} = require('../validators/machineValidator');

const router = express.Router();

router.get('/', validateMachineQuery, handleMachineQueryValidation, machineController.getMachines);
router.get('/:id', validateObjectId, machineController.getMachine);

module.exports = router;
