import { Link, useRouterState } from '@tanstack/react-router';
import { Home, Video, Compass, MessageCircle, Users } from 'lucide-react';

export default function BottomNav() {
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const navItems = [
    { to: '/', label: 'Novedades', icon: Home },
    { to: '/videollamada', label: 'Llamadas', icon: Video },
    { to: '/explorar', label: 'Explorar', icon: Compass },
    { to: '/chats', label: 'Chats', icon: MessageCircle },
    { to: '/contactos', label: 'Contactos', icon: Users },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = currentPath === item.to || 
            (item.to === '/chats' && currentPath.startsWith('/chats')) ||
            (item.to === '/contactos' && currentPath.startsWith('/contactos'));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors"
            >
              <Icon 
                className={`h-6 w-6 ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`} 
              />
              <span 
                className={`text-xs ${
                  isActive ? 'text-primary font-medium' : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
