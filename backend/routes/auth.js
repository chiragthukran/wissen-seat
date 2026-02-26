const router = require('express').Router();
const { register, login, refresh, logout, getMe, validateRegister, validateLogin } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', auth, getMe);

module.exports = router;
