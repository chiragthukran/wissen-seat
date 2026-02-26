const router = require('express').Router();
const { bookSeat, releaseSeat, getMyBookings, getAvailability } = require('../controllers/bookingController');
const auth = require('../middleware/auth');

router.post('/book', auth, bookSeat);
router.post('/release/:id', auth, releaseSeat);
router.get('/my', auth, getMyBookings);
router.get('/availability/:date', auth, getAvailability);

module.exports = router;
