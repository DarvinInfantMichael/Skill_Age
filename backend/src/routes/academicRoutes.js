const express = require('express');
const router = express.Router();
const {
  getRecords, getRecord, createRecord, updateRecord, deleteRecord
} = require('../controllers/academicController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getRecords)
  .post(createRecord);

router.route('/:id')
  .get(getRecord)
  .put(updateRecord)
  .delete(deleteRecord);

module.exports = router;
