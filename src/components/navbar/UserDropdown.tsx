import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Avatar,
} from "@heroui/react";
import { AuthContext } from "../../context/AuthContext";

interface UserDropdownProps {
  userEmail?: string;
  avatarSrc?: string;
}

export default function UserDropdown({
  userEmail = "user@example.com",
  avatarSrc,
}: UserDropdownProps) {
  const navigate = useNavigate();
  const auth = useContext(AuthContext);

  function handleLogout() {
    if (auth?.logout) {
      auth.logout();
    } else if (auth?.setUserToken) {
      auth.setUserToken(null);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("userToken");
    }

    // Redirect to login page
    navigate("/login", { replace: true });
  }

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <Avatar
          as="button"
          isBordered
          color="primary"
          className="transition-transform cursor-pointer"
          size="sm"
          src={avatarSrc || "https://i.pravatar.cc/150?u=a042581f4e29026704d"}
        />
      </DropdownTrigger>

      <DropdownMenu aria-label="Profile Actions" variant="flat">
        <DropdownItem key="profile" className="h-14 gap-1 cursor-default" isReadOnly>
          <p className="text-xs text-default-500">Signed in as</p>
          <p className="font-semibold text-sm text-foreground">{userEmail}</p>
        </DropdownItem>

        <DropdownItem
          key="logout"
          color="danger"
          className="text-danger border-none focus:bg-danger-100 hover:bg-danger-100 dark:hover:bg-danger-900/40"
          onPress={handleLogout}
        >
          Log Out
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}