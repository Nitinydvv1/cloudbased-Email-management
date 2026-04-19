import { useState } from 'react';
import api from '../../services/api';
import { Send, Users, FileText, Loader2, CheckCircle2, AlertCircle, Upload, Zap } from 'lucide-react';

export default function Compose() {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [bulkRecipients, setBulkRecipients] = useState<string[]>([]);
  const [isBulk, setIsBulk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isMockActive, setIsMockActive] = useState(false);

  // Fetch config on mount
  useState(() => {
    api.get('/analytics/config').then(res => {
      setIsMockActive(res.data.mockMode);
    }).catch(() => {});
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // Simple CSV/Text parsing: split by comma, newline, or space
      const emails = text.split(/[,\n\s]+/).map(e => e.trim()).filter(e => e.includes('@'));
      setBulkRecipients(emails);
      setIsBulk(true);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isBulk) {
        await api.post('/emails/bulk', { recipients: bulkRecipients, subject, body });
        setMessage({ type: 'success', text: `${bulkRecipients.length} emails added to the processing queue!` });
      } else {
        const res = await api.post('/emails/send', { recipient, subject, body });
        if (res.data.simulated) {
          setMessage({ 
            type: 'error', 
            text: `SIMULATED: ${res.data.details}. (Check console for info)` 
          });
        } else {
          setMessage({ type: 'success', text: 'Email sent successfully!' });
        }
      }
      
      // Reset form
      if (!isBulk) setRecipient('');
      setSubject('');
      setBody('');
      if (isBulk) {
        setBulkRecipients([]);
        setIsBulk(false);
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to send email' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Compose Email</h1>
          <p className="text-sm text-text-secondary">Send individual or high-volume bulk emails via Resend & BullMQ</p>
        </div>
        {isMockActive && (
          <div className="bg-success/10 border border-success/20 px-4 py-1.5 rounded-full flex items-center gap-2 group cursor-help transition-all hover:bg-success/20">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            <span className="text-[10px] font-bold text-success uppercase tracking-tighter">Sandbox Mode Active</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-bg-surface border border-bg-card rounded-2xl p-6 shadow-xl">
            {message && (
              <div className={`mb-6 p-4 rounded-xl flex flex-col gap-2 border ${
                message.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-danger/10 border-danger/20 text-danger'
              }`}>
                <div className="flex items-center gap-3">
                  {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  <span className="text-sm font-medium">{message.text.includes('TEST_MODE_LIMIT') ? 'Resend Account Restriction' : message.text}</span>
                </div>
                {message.text.includes('TEST_MODE_LIMIT') && (
                  <p className="text-xs pl-8 leading-relaxed">
                    {message.text.split(': ')[1]}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex items-center gap-4 mb-2">
                <button
                  type="button"
                  onClick={() => setIsBulk(false)}
                  className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${
                    !isBulk ? 'bg-accent border-accent text-bg-base' : 'bg-bg-base border-bg-card text-text-secondary hover:border-accent/50'
                  }`}
                >
                  Single Email
                </button>
                <button
                  type="button"
                  onClick={() => setIsBulk(true)}
                  className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${
                    isBulk ? 'bg-accent border-accent text-bg-base' : 'bg-bg-base border-bg-card text-text-secondary hover:border-accent/50'
                  }`}
                >
                  Bulk Campaign
                </button>
              </div>

              {!isBulk ? (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-text-secondary mb-2">Recipient Email</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                    <input
                      type="email"
                      required
                      className="w-full bg-bg-base border border-bg-card rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-accent transition-colors"
                      placeholder="customer@example.com"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-text-secondary mb-2">Bulk Recipients (CSV/Text)</label>
                  <div className="flex flex-col gap-3">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-bg-card rounded-xl cursor-pointer hover:bg-bg-card/20 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 text-text-secondary mb-2" />
                        <p className="text-sm text-text-secondary">Click to upload or drag and drop</p>
                        <p className="text-xs text-text-secondary/60 mt-1">CSV, TXT (one email per line)</p>
                      </div>
                      <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileUpload} />
                    </label>
                    {bulkRecipients.length > 0 && (
                      <div className="bg-bg-card/50 p-3 rounded-lg flex justify-between items-center">
                        <span className="text-xs font-medium text-accent">{bulkRecipients.length} recipients loaded</span>
                        <button type="button" onClick={() => setBulkRecipients([])} className="text-[10px] text-danger uppercase font-bold hover:underline">Clear</button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-text-secondary mb-2">Subject Line</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    required
                    className="w-full bg-bg-base border border-bg-card rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-accent transition-colors"
                    placeholder="Important Update Regarding Your Account"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-text-secondary mb-2">Message Body</label>
                <textarea
                  required
                  rows={8}
                  className="w-full bg-bg-base border border-bg-card rounded-lg p-4 text-sm focus:outline-none focus:border-accent transition-colors resize-none"
                  placeholder="Type your message here..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading || (isBulk && bulkRecipients.length === 0)}
                className="w-full bg-accent hover:bg-accent/90 text-bg-base font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-accent/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <Send className="w-4 h-4" />
                    {isBulk ? `Launch Campaign (${bulkRecipients.length} Emails)` : 'Send Email Now'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-bg-surface border border-bg-card rounded-xl p-5">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-warning" />
              Campaign Tips
            </h3>
            <ul className="space-y-3 text-xs text-text-secondary">
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                Use the Bulk Campaign mode for more than 10 recipients to avoid API timeouts.
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                BullMQ will handle retries automatically if Resend's API is busy.
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                You can monitor the progress of your campaign on the Dashboard.
              </li>
            </ul>
          </div>

          <div className="bg-accent/5 border border-accent/10 rounded-xl p-5">
            <h3 className="font-bold text-sm mb-2 text-accent">Queue Architecture</h3>
            <p className="text-[10px] text-text-secondary leading-relaxed">
              When you launch a campaign, emails are not sent immediately. They are pushed to a Redis-backed queue. 
              Our distributed workers pull these jobs and process them at a controlled rate, ensuring high deliverability 
              and system stability.
            </p>
          </div>

          <div className="bg-success/5 border border-success/20 rounded-xl p-5">
            <h3 className="font-bold text-sm mb-2 text-success flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Instant Mode Active
            </h3>
            <p className="text-[10px] text-text-secondary leading-relaxed mb-3">
              I have enabled <strong>Sandbox Mode</strong> for you. You can now send emails to <strong>anyone</strong> right now to test the dashboard, lists, and analytics.
            </p>
            <div className="pt-3 border-t border-success/10">
              <p className="text-[9px] font-bold text-success uppercase mb-1">To Send Real Emails:</p>
              <p className="text-[10px] text-text-secondary leading-relaxed">
                Add <code>SMTP_USER</code> and <code>SMTP_PASS</code> to <strong>Secrets</strong> to switch from Sandbox to Live.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
