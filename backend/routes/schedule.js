const router = require('express').Router();
const { getMyWeek, getBatchSchedule, getWeekTypeInfo } = require('../controllers/scheduleController');
const auth = require('../middleware/auth');

router.get('/my-week', auth, getMyWeek);
router.get('/batch/:batch', auth, getBatchSchedule);
router.get('/week-type', auth, getWeekTypeInfo);

module.exports = router;
