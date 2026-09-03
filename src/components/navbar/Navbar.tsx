import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Navbar as HeroNavbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Avatar,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { AuthContext } from "../../context/AuthContext";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useContext(AuthContext);

  const isActive = (path: string) => location.pathname === path;

  function handleLogout() {
    if (auth?.logout) {
      auth.logout();
    } else if (auth?.setUserToken) {
      auth.setUserToken(null);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("userToken");
    }

    navigate("/login", { replace: true });
  }

  return (
    <HeroNavbar isBordered className="bg-background/70 backdrop-blur-md">
      {/* Brand / Logo */}
      <NavbarBrand>
        <Link to="/" className="font-bold text-xl text-primary tracking-wide">
          Social<span className="text-foreground">App</span>
        </Link>
      </NavbarBrand>

      {/* Navigation Tabs */}
      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        <NavbarItem isActive={isActive("/")}>
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${
              isActive("/")
                ? "text-primary font-semibold"
                : "text-default-600 hover:text-primary"
            }`}
          >
            Home
          </Link>
        </NavbarItem>
      </NavbarContent>

      {/* Right Side - Avatar Dropdown */}
      <NavbarContent justify="end">
        <NavbarItem>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                as="button"
                isBordered
                className="cursor-pointer transition-transform hover:scale-105"
                color="primary"
                name="User"
                size="sm"
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
              />
            </DropdownTrigger>

            <DropdownMenu aria-label="User Profile Actions" variant="flat">
              <DropdownItem key="user_info" className="h-14 gap-1 cursor-default" isReadOnly>
                <p className="text-xs text-default-500">Signed in as</p>
                <p className="font-semibold text-sm text-foreground">user@example.com</p>
              </DropdownItem>

              <DropdownItem key="profile" onPress={() => navigate("/profile")}>
                My Profile
              </DropdownItem>

              <DropdownItem
                key="logout"
                color="danger"
                className="text-danger font-medium hover:bg-danger-50"
                onPress={handleLogout}
              >
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </NavbarItem>
      </NavbarContent>
    </HeroNavbar>
  );
};

export default Navbar;