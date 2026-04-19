import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Activity, Zap, Users, AlertCircle, RefreshCw } from 'lucide-react';

export default function Overview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/analytics');
      setData(res.data.data);
    } catch (err: any) {
      console.error('Failed to fetch analytics:', err);
      setError(err.response?.data?.error || 'Failed to fetch analytics. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  const stats = [
    { label: 'Total Sent', value: data?.summary?.sent || 0, trend: `Success Rate: ${data?.summary?.successRate}%`, icon: Activity },
    { label: 'Pending Jobs', value: data?.summary?.pending || 0, trend: 'In Redis Queue', icon: Zap },
    { label: 'Failed Emails', value: data?.summary?.failed || 0, trend: `Failure Rate: ${data?.summary?.failureRate}%`, icon: AlertCircle, warning: (data?.summary?.failed || 0) > 0 },
    { label: 'Total Volume', value: data?.summary?.total || 0, trend: 'Lifetime activity', icon: Users },
  ];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Overview</h1>
          <p className="text-sm text-text-secondary">Real-time infrastructure and delivery metrics</p>
        </div>
        <button 
          onClick={fetchAnalytics}
          className="bg-bg-card hover:bg-bg-card/80 text-text-primary p-2 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {error && (
        <div className="bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-bg-surface border border-bg-card p-5 rounded-xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] text-text-secondary uppercase tracking-wider font-bold">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.warning ? 'text-danger' : 'text-accent'}`} />
            </div>
            <div className="text-2xl font-bold mb-1">{stat.value.toLocaleString()}</div>
            <div className={`text-[10px] ${stat.warning ? 'text-danger' : 'text-success'}`}>{stat.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-bg-surface border border-bg-card rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-bg-card flex justify-between items-center">
            <h2 className="font-semibold">Recent Email Activity</h2>
            <span className="text-[10px] text-text-secondary uppercase tracking-wider font-bold">Last 10 Jobs</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-text-secondary border-b border-bg-card">
                  <th className="px-5 py-3 font-medium">Recipient</th>
                  <th className="px-5 py-3 font-medium">Subject</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bg-card">
                {data?.recentActivity?.map((email: any) => (
                  <tr key={email._id} className="hover:bg-bg-card/30 transition-colors">
                    <td className="px-5 py-4 truncate max-w-[200px]">{email.recipient}</td>
                    <td className="px-5 py-4 text-text-secondary truncate max-w-[200px]">{email.subject}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                        email.status === 'sent' ? 'bg-success' : 
                        email.status === 'failed' ? 'bg-danger' : 'bg-bg-card'
                      }`}>
                        {email.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-text-secondary text-xs">
                      {new Date(email.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {(!data?.recentActivity || data.recentActivity.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-text-secondary">No recent activity found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-bg-surface border border-bg-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-bg-card">
            <h2 className="font-semibold">Infrastructure Health</h2>
          </div>
          <div className="p-5 flex flex-col gap-4">
            {[
              { name: 'Resend API', sub: 'Primary SMTP Gateway', status: 'healthy' },
              { name: 'Redis Instance', sub: 'BullMQ Queue Active', status: 'healthy' },
              { name: 'MongoDB Atlas', sub: 'Logs Cluster Active', status: 'healthy' },
              { name: 'Worker Replicas', sub: 'Auto-scaling enabled', status: 'healthy' },
            ].map((item) => (
              <div key={item.name} className="flex justify-between items-center pb-4 border-b border-bg-card last:border-0 last:pb-0">
                <div>
                  <div className="text-sm font-medium">{item.name}</div>
                  <div className="text-[10px] text-text-secondary">{item.sub}</div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
              </div>
            ))}
          </div>
          <div className="p-5 pt-0">
            <div className="bg-bg-card p-3 rounded-lg border border-bg-card/50">
              <span className="block text-[10px] font-bold uppercase mb-1 text-accent">Queue Status</span>
              <div className="flex justify-between items-center">
                <span className="text-xs">Active Jobs</span>
                <span className="text-xs font-bold">{data?.summary?.pending || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
