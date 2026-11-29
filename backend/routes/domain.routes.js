const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getDomains, addDomain, verifyDomain, deleteDomain } = require('../controllers/domain.controller');

router.use(protect);
router.get('/', getDomains);
router.post('/', addDomain);
router.post('/:id/verify', verifyDomain);
router.delete('/:id', deleteDomain);

module.exports = router;

