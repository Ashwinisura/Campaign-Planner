import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../lib/useAuth.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCampaigns();
  }, []);

  async function loadCampaigns() {
    setLoading(true);
    const { data, error } = await supabase
      .from('campaigns')
      .select('id, title, product_name, objective, target_language, created_at')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setCampaigns(data);
    setLoading(false);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this campaign?')) return;
    const { error } = await supabase.from('campaigns').delete().eq('id', id);
    if (error) setError(error.message);
    else setCampaigns((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Your Campaigns</h1>
        <Link to="/new" className="btn-primary">+ New Campaign</Link>
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading && <p>Loading…</p>}

      {!loading && campaigns.length === 0 && (
        <div className="empty-state">
          <p>No campaigns yet. Create your first one in under 30 seconds.</p>
          <Link to="/new" className="btn-primary">Create Campaign</Link>
        </div>
      )}

      <div className="campaign-grid">
        {campaigns.map((c) => (
          <div key={c.id} className="card campaign-card">
            <h3>{c.title || c.product_name}</h3>
            <p className="muted">{c.objective}</p>
            <p className="tag">{c.target_language}</p>
            <div className="card-actions">
              <Link to={`/campaigns/${c.id}`}>View</Link>
              <button className="link-btn danger" onClick={() => handleDelete(c.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
