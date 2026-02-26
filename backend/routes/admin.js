const router = require('express').Router();
const { getDashboard, getAllBookings, getAllUsers, updateUser, getSeatMap, exportReport } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

router.get('/dashboard', auth, adminOnly, getDashboard);
router.get('/bookings', auth, adminOnly, getAllBookings);
router.get('/users', auth, adminOnly, getAllUsers);
router.patch('/users/:id', auth, adminOnly, updateUser);
router.get('/seats/:date', auth, adminOnly, getSeatMap);
router.get('/reports/export', auth, adminOnly, exportReport);

module.exports = router;
