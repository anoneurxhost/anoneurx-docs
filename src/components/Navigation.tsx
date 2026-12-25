import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X, LogOut, User, Bell } from "lucide-react";
import { useNavigation } from "@/contexts/NavigationContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { toast } from "@/components/ui/sonner";
import { Badge } from "@/components/ui/badge";
import NotificationPanel from "@/components/NotificationPanel";
import { DASHBOARDS_URL } from "@/lib/site";
import logoImg from "@/assets/logo.jpeg";

const Navigation = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const { user, logout } = useAuth();
  const { setDirection } = useNavigation();
  const { unreadCount } = useNotifications();

  const isActive = (path: string) => location.pathname === path;

  const navLinkClasses = (path: string) =>
    `relative px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${isActive(path)
      ? "text-white bg-white/10 shadow-lg shadow-black/20"
      : "text-white/80 hover:text-white hover:bg-white/5"
    }`;

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const navItems = [
    { name: "Docs", path: "/docs" },
    { name: "Getting started", path: "/docs/getting-started" },
    { name: "API reference", path: "/docs/api-reference" },
    { name: "Deployment", path: "/docs/deployment" },
    { name: "Support", path: "/support" },
  ];

  const pageOrder = navItems.map(item => item.path);

  const handleNavClick = (targetPath: string) => {
    const currentIndex = pageOrder.indexOf(location.pathname);
    const targetIndex = pageOrder.indexOf(targetPath);

    if (targetIndex > currentIndex) {
      setDirection(1);
    } else {
      setDirection(-1);
    }
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    toast("Logged out successfully");
    setIsMobileMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return DASHBOARDS_URL;
    const primaryRole = Array.isArray(user.roles) ? user.roles[0] : 'client';
    switch (primaryRole) {
      case "ceo":
        return DASHBOARDS_URL;
      case "hr":
        return `${DASHBOARDS_URL}/hr`;
      case "hod":
        return `${DASHBOARDS_URL}/hod`;
      case "employee":
        return `${DASHBOARDS_URL}/employee`;
      case "student":
        return `${DASHBOARDS_URL}/student`;
      default:
        return DASHBOARDS_URL;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-black/20 backdrop-blur-xl">
      <div className="container-custom py-4 flex justify-between items-center px-4 lg:px-0">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center space-x-3"
          onClick={() => handleNavClick("/")}
        >
          <img src={logoImg} alt="Logo" className="h-10 w-10 object-contain" />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex space-x-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={`relative px-6 py-3 text-sm font-semibold transition-all duration-300 rounded-xl ${isActive(item.path)
                  ? "text-white shadow-lg"
                  : "text-white/90 hover:text-white hover:shadow-lg"
                } group`}
              onClick={() => handleNavClick(item.path)}
            >
              {item.name}
              {!isActive(item.path) && (
                <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-fuchsia-600 to-blue-700 transition-all duration-300 group-hover:w-full"></span>
              )}
            </Link>
          ))}
        </div>

        {/* Auth Buttons & Notifications */}
        <div className="hidden lg:flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-2">
              {/* Notification Bell */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-white hover:bg-white/20"
                onClick={() => setIsNotificationOpen(true)}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-red-600 border-0">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>

              <Link
                to={getDashboardPath()}
                className="relative group text-white px-4 py-2 rounded-lg transition-all duration-300 flex items-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <User className="w-6 h-6 mr-2" />
                <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-fuchsia-600 to-blue-700 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </div>
          ) : (
            <>
              <Link
                  to="/auth?mode=login"
                  className="relative group text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300"
                >
                  Login
                  <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-fuchsia-600 to-blue-700 transition-all duration-300 group-hover:w-full"></span>
                </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 rounded-lg text-gray-300 hover:bg-white/20"
          aria-label="Toggle mobile menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[72px] bg-black/60 backdrop-blur-3xl border-t border-white/10 z-50">
          <nav className="flex flex-col p-4 space-y-3">

            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`${navLinkClasses(item.path)} block relative pl-6 group`}
                  onClick={() => handleNavClick(item.path)}
                >
                  {item.name}
                  {isActive(item.path) && (
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-5 bg-gradient-to-b from-fuchsia-600 to-blue-700 rounded-full transition-all duration-300"></span>
                  )}
                </Link>
              ))}
            </div>

            {user ? (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center space-x-3 text-white/70 px-4 py-2 text-sm font-medium">
                  <User size={18} className="text-blue-400" />
                  <span>{user.name}</span>
                </div>
                <Link
                  to={getDashboardPath()}
                  className="block w-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Button className="w-full h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center justify-center border border-white/5 transition-all">
                    <User className="w-4 h-4 mr-2" /> Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full h-11 rounded-lg border-white/10 text-white/90 hover:bg-red-500/10 hover:text-red-400 bg-white/5 backdrop-blur font-semibold transition-all"
                >
                  <LogOut className="mr-2 w-4 h-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <Link to="/auth" className="block" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="w-full h-12 rounded-xl bg-white/10 text-white font-bold border border-white/10 active:scale-[0.98] transition-all relative group overflow-hidden">
                      <span className="relative z-10 text-white">Login</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-fuchsia-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </Link>
              </div>
            )}
          </nav>
        </div>
      )}

      {/* Notification Panel */}
      {user && (
        <NotificationPanel
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
        />
      )}
    </header>
  );
};

export default Navigation;
