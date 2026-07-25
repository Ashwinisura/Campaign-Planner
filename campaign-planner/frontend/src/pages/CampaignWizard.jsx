import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { generateCampaign } from '../lib/api';

const LANGUAGE_OPTIONS = ['English', 'Hinglish', 'Tanglish', 'Spanglish', 'Custom'];

export default function CampaignWizard() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    product_name: '',
    product_description: '',
    objective: '',
    target_region: '',
    target_language: 'English',
    enable_meme_mode: false,
    competitor_claim: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const data = await generateCampaign(form);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: saved, error: dbError } = await supabase
        .from('campaigns')
        .insert({
          user_id: user.id,
          title: data.title,
      
          product_name: form.product_name,
          objective: form.objective,
          target_region: form.target_region,
          target_language: form.target_language,
          competitor_claim: form.competitor_claim,
          generated_personas: data.personas,
          generated_viral_scripts: data.viral_scripts,
          generated_ad_copy: data.localized_ad_copy,
          generated_email_sequence: data.email_sequence,
          generated_counter_hooks: data.counter_hooks,
          budget_allocation: data.budget_allocation,
          rollout_calendar: data.rollout_calendar,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      navigate(`/campaigns/${saved.id}`);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wizard">
      <h1>New Campaign Brief</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>
          Product name
          <input
            required
            value={form.product_name}
            onChange={(e) => update('product_name', e.target.value)}
          />
        </label>

        <label>
          Product description
          <textarea
            required
            rows={3}
            value={form.product_description}
            onChange={(e) => update('product_description', e.target.value)}
          />
        </label>

        <label>
          Objective
          <input
            required
            placeholder="e.g. Lead Generation / Sales"
            value={form.objective}
            onChange={(e) => update('objective', e.target.value)}
          />
        </label>

        <label>
          Target region
          <input
            placeholder="e.g. India (Metro)"
            value={form.target_region}
            onChange={(e) => update('target_region', e.target.value)}
          />
        </label>

        <label>
          Target language / regional slang
          <select
            value={form.target_language}
            onChange={(e) => update('target_language', e.target.value)}
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.enable_meme_mode}
            onChange={(e) => update('enable_meme_mode', e.target.checked)}
          />
          Enable Viral / Meme Mode
        </label>

        <label>
          Competitor claim (optional)
          <input
            placeholder='e.g. "Competitor X claims they are the cheapest option"'
            value={form.competitor_claim}
            onChange={(e) => update('competitor_claim', e.target.value)}
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Generating campaign…' : 'Generate Campaign'}
        </button>
      </form>
    </div>
  );
}
