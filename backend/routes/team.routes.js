const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getTeams, createTeam, inviteMember, removeMember } = require('../controllers/team.controller');

router.use(protect);
router.get('/', getTeams);
router.post('/', createTeam);
router.post('/:id/invite', inviteMember);
router.delete('/:id/members/:memberId', removeMember);

module.exports = router;

