const express = require('express');
const {
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');

const router = express.Router();

router.route('/').get(listApplications).post(createApplication);
router.route('/:id').put(updateApplication).delete(deleteApplication);

module.exports = router;
