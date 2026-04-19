import { ReactNode } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Mail, FileText, BarChart3, Key, Settings, Box, LogOut } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Mail, label: 'Compose', path: '/compose' },
    { icon: Box, label: 'Queue Monitor', path: '/queue' },
    { icon: FileText, label: 'Templates', path: '/templates' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-bg-base text-text-primary">
      {/* Sidebar */}
      <nav className="w-64 bg-bg-surface border-r border-bg-card p-6 flex flex-col fixed h-full">
        <div className="flex items-center gap-3 text-accent font-bold text-xl mb-10">
          <Mail className="w-6 h-6" />
          <span>CloudMail Pro</span>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                location.pathname === item.path
                  ? 'bg-bg-card text-text-primary border-l-4 border-accent'
                  : 'text-text-secondary hover:bg-bg-card/50 hover:text-text-primary'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-bg-card space-y-2">
          <Link
            to="#"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-text-secondary hover:bg-bg-card/50 hover:text-text-primary transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-danger hover:bg-danger/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
