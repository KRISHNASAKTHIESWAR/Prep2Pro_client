import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, FileText, MessageCircle, User, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/ats-checker", label: "ATS Checker", icon: FileText },
    { path: "/ai-interview", label: "AI Interview", icon: MessageCircle },
    { path: "/dashboard", label: "Dashboard", icon: User },
  ];

  return (
    <nav className="bg-background/95 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover-lift">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <span className="text-xl font-bold text-gradient">Prep2Pro</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? "text-primary bg-primary-light"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link to="/login">Sign In</Link>
            </Button>
            <Button size="sm" className="btn-gradient" asChild>
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>

          {/* Mobile menu drawer */}
          <div className="md:hidden">
            <Drawer open={isOpen} onOpenChange={setIsOpen} direction="left">
              <DrawerTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="h-full w-80 rounded-r-lg border-r">
                <div className="flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-lg">P</span>
                      </div>
                      <span className="text-xl font-bold text-gradient">Prep2Pro</span>
                    </div>
                    <DrawerClose asChild>
                      <Button variant="ghost" size="sm" className="p-2">
                        <X className="h-5 w-5" />
                      </Button>
                    </DrawerClose>
                  </div>

                  {/* Navigation Items */}
                  <div className="flex-1 p-4">
                    <div className="flex flex-col space-y-2">
                      {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <DrawerClose asChild key={item.path}>
                            <Link
                              to={item.path}
                              className={`flex items-center space-x-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                                isActive(item.path)
                                  ? "text-primary bg-primary-light"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                              <span>{item.label}</span>
                            </Link>
                          </DrawerClose>
                        );
                      })}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col space-y-3 pt-6 mt-6 border-t border-border">
                      <DrawerClose asChild>
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/login">Sign In</Link>
                        </Button>
                      </DrawerClose>
                      <DrawerClose asChild>
                        <Button size="sm" className="btn-gradient" asChild>
                          <Link to="/signup">Get Started</Link>
                        </Button>
                      </DrawerClose>
                    </div>
                  </div>
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;