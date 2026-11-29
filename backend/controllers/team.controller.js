const supabase = require('../config/supabase');

exports.getTeams = async (req, res) => {
  try {
    const { data: ownedTeams, error } = await supabase
      .from('teams')
      .select('*, team_members(*)')
      .eq('owner_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const { data: memberships } = await supabase
      .from('team_members')
      .select('*, teams(id, name, owner_id)')
      .eq('email', req.user.email.toLowerCase());

    res.json({
      owned: ownedTeams || [],
      memberOf: memberships || []
    });
  } catch (err) {
    console.error('Get Teams Error:', err);
    res.status(500).json({ message: 'Failed to load team workspaces' });
  }
};

exports.createTeam = async (req, res) => {
  try {
    if (req.user.plan !== 'pro' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Team workspaces require a Pro subscription.' });
    }

    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Workspace name is required' });

    const { data, error } = await supabase
      .from('teams')
      .insert([{ owner_id: req.user.id, name }])
      .select('*, team_members(*)')
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('Create Team Error:', err);
    res.status(500).json({ message: 'Failed to create team workspace' });
  }
};

exports.inviteMember = async (req, res) => {
  try {
    if (req.user.plan !== 'pro' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Team invites require a Pro subscription.' });
    }

    const { id } = req.params;
    const email = (req.body.email || '').trim().toLowerCase();
    const role = ['admin', 'editor', 'viewer'].includes(req.body.role) ? req.body.role : 'editor';

    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const { data: team } = await supabase
      .from('teams')
      .select('id')
      .eq('id', id)
      .eq('owner_id', req.user.id)
      .single();

    if (!team) return res.status(404).json({ message: 'Team workspace not found' });

    const { data, error } = await supabase
      .from('team_members')
      .insert([{ team_id: id, email, role, status: 'active' }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(409).json({ message: 'Member already added' });
      throw error;
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Invite Member Error:', err);
    res.status(500).json({ message: 'Failed to invite team member' });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const { data: team } = await supabase
      .from('teams')
      .select('id')
      .eq('id', id)
      .eq('owner_id', req.user.id)
      .single();

    if (!team) return res.status(404).json({ message: 'Team workspace not found' });

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', memberId)
      .eq('team_id', id);

    if (error) throw error;
    res.json({ message: 'Member removed' });
  } catch (err) {
    console.error('Remove Member Error:', err);
    res.status(500).json({ message: 'Failed to remove member' });
  }
};

