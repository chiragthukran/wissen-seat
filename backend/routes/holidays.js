const router = require('express').Router();
const { getHolidays, addHoliday, deleteHoliday, validateHoliday } = require('../controllers/holidayController');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

router.get('/', auth, getHolidays);
router.post('/', auth, adminOnly, validateHoliday, addHoliday);
router.delete('/:id', auth, adminOnly, deleteHoliday);

module.exports = router;
