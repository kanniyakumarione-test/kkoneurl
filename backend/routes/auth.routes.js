const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, deleteAccount, getPublicProfile, changePassword } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/generate-api-key', protect, require('../controllers/auth.controller').generateApiKey);
router.delete('/delete-account', protect, deleteAccount);
router.get('/public/:username', getPublicProfile);
router.post('/public/:username/click', require('../controllers/auth.controller').trackBioLinkClick);
router.post('/newsletter/:username/signup', require('../controllers/auth.controller').signupNewsletter);
router.get('/newsletter/subscribers', protect, require('../controllers/auth.controller').getNewsletterSubscribers);

module.exports = router;
