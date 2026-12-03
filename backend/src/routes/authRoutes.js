const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/login', validate({ body: loginSchema }), authController.login);
router.get('/me', requireAuth, authController.getProfile);

module.exports = router;
