import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function CampaignView() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single();

    if (error) setError(error.message);
    else setCampaign(data);
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    downloadFile(
      JSON.stringify(campaign, null, 2),
      `${campaign.title || 'campaign'}.json`,
      'application/json'
    );
  }

  function exportMarkdown() {
    const md = buildMarkdown(campaign);
    downloadFile(md, `${campaign.title || 'campaign'}.md`, 'text/markdown');
  }

  if (error) return <p className="error-text">{error}</p>;
  if (!campaign) return <p>Loading…</p>;

  return (
    <div className="campaign-view">
      <div className="dashboard-header">
        <h1>{campaign.title}</h1>
        <div className="export-buttons">
          <button onClick={exportMarkdown}>Export Markdown</button>
          <button onClick={exportJSON}>Export JSON</button>
        </div>
      </div>

      <Section title="Buyer Personas">
        <div className="grid-3">
          {(campaign.generated_personas || []).map((p, i) => (
            <div key={i} className="card">
              <h4>{p.name}</h4>
              <p className="muted">{p.pain_point}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Viral / Short-Form Video Scripts">
        {(campaign.generated_viral_scripts || []).map((s, i) => (
          <div key={i} className="card">
            <p className="tag">{s.format}</p>
            <p><strong>Hook:</strong> {s.hook}</p>
            <p><strong>Audio:</strong> {s.audio_suggestion}</p>
            <p>{s.script_body}</p>
          </div>
        ))}
      </Section>

      <Section title="Localized Ad Copy">
        <div className="grid-2">
          {(campaign.generated_ad_copy || []).map((a, i) => (
            <div key={i} className="card">
              <p className="tag">{a.platform}</p>
              <h4>{a.headline}</h4>
              <p>{a.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Email Drip Sequence">
        {(campaign.generated_email_sequence || []).map((e, i) => (
          <div key={i} className="card">
            <p className="tag">Step {e.step}</p>
            <h4>{e.subject}</h4>
            <p>{e.body}</p>
          </div>
        ))}
      </Section>

      <Section title="Competitor Counter-Hooks">
        <ul>
          {(campaign.generated_counter_hooks || []).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </Section>

      <Section title="Budget Allocation">
        <div className="budget-bars">
          {Object.entries(campaign.budget_allocation || {}).map(([k, v]) => (
            <div key={k} className="budget-row">
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="7-Day Rollout Calendar">
        <div className="calendar-grid">
          {(campaign.rollout_calendar || []).map((d, i) => (
            <div key={i} className="card day-card">
              <p className="tag">Day {d.day}</p>
              <p><strong>{d.channel}</strong></p>
              <p>{d.action}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function buildMarkdown(c) {
  const lines = [`# ${c.title}`, ''];

  lines.push('## Buyer Personas');
  (c.generated_personas || []).forEach((p) => lines.push(`- **${p.name}** — ${p.pain_point}`));

  lines.push('', '## Viral Scripts');
  (c.generated_viral_scripts || []).forEach((s) =>
    lines.push(`- **${s.format}** — ${s.hook} (audio: ${s.audio_suggestion})\n  ${s.script_body}`)
  );

  lines.push('', '## Localized Ad Copy');
  (c.generated_ad_copy || []).forEach((a) =>
    lines.push(`- **${a.platform}: ${a.headline}** — ${a.body}`)
  );

  lines.push('', '## Email Sequence');
  (c.generated_email_sequence || []).forEach((e) =>
    lines.push(`- **Step ${e.step}: ${e.subject}** — ${e.body}`)
  );

  lines.push('', '## Counter-Hooks');
  (c.generated_counter_hooks || []).forEach((h) => lines.push(`- ${h}`));

  lines.push('', '## Budget Allocation');
  Object.entries(c.budget_allocation || {}).forEach(([k, v]) => lines.push(`- ${k}: ${v}`));

  lines.push('', '## 7-Day Rollout Calendar');
  (c.rollout_calendar || []).forEach((d) => lines.push(`- Day ${d.day} — ${d.channel}: ${d.action}`));

  return lines.join('\n');
}
