import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Home, Compass, Video, User, LogOut, Menu, Info } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function Header() {
  const { identity, clear, loginStatus } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const navItems = [
    { to: '/', label: 'Inicio', icon: Home },
    { to: '/explorar', label: 'Explorar', icon: Compass },
    { to: '/videollamada', label: 'Videollamada', icon: Video },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 glass-effect">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-infinity-purple/30 via-infinity-blue/30 to-infinity-orange/30 blur-lg rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative h-12 w-12 rounded-2xl bg-gradient-to-br from-infinity-purple via-infinity-blue to-infinity-orange flex items-center justify-center shadow-infinity transition-transform group-hover:scale-105">
                <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z" />
                </svg>
              </div>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange bg-clip-text text-transparent">
              LuxMeet
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to}>
                {({ isActive }) => (
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    className={`gap-2 transition-all ${
                      isActive 
                        ? 'shadow-infinity bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange' 
                        : 'hover:bg-infinity-blue/10'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated && userProfile && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-11 w-11 rounded-full hover:ring-2 hover:ring-infinity-blue/50 transition-all">
                  <Avatar className="h-11 w-11 border-2 border-infinity-blue/30 shadow-infinity">
                    <AvatarImage src={userProfile.profilePicture} alt={userProfile.name} />
                    <AvatarFallback className="bg-gradient-to-br from-infinity-purple via-infinity-blue to-infinity-orange text-primary-foreground font-semibold">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 glass-effect">
                <div className="flex items-center gap-3 p-3">
                  <Avatar className="h-12 w-12 border-2 border-infinity-blue/30">
                    <AvatarImage src={userProfile.profilePicture} alt={userProfile.name} />
                    <AvatarFallback className="bg-gradient-to-br from-infinity-purple via-infinity-blue to-infinity-orange text-primary-foreground">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <p className="text-sm font-semibold">{userProfile.name}</p>
                    <p className="text-xs text-muted-foreground">Creador Premium</p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: '/perfil' })} className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  Mi Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: '/info' })} className="cursor-pointer">
                  <Info className="mr-2 h-4 w-4" />
                  Información de la App
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} disabled={disabled} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="hover:bg-infinity-blue/10">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 glass-effect">
              <nav className="flex flex-col gap-2 mt-8">
                {navItems.map((item) => (
                  <Link key={item.to} to={item.to}>
                    {({ isActive }) => (
                      <Button
                        variant={isActive ? 'default' : 'ghost'}
                        className={`w-full justify-start gap-3 ${
                          isActive ? 'shadow-infinity bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange' : ''
                        }`}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.label}
                      </Button>
                    )}
                  </Link>
                ))}
                <Link to="/info">
                  {({ isActive }) => (
                    <Button
                      variant={isActive ? 'default' : 'ghost'}
                      className={`w-full justify-start gap-3 ${
                        isActive ? 'shadow-infinity bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange' : ''
                      }`}
                    >
                      <Info className="h-5 w-5" />
                      Información de la App
                    </Button>
                  )}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
