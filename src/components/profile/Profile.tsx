import {
  Card,
  CardHeader,
  CardBody,
  Avatar,
  Button,
  Divider,
  Chip,
} from "@heroui/react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
      <Card className="p-4 shadow-sm border border-default-100">
        <CardHeader className="flex flex-col sm:flex-row gap-5 items-center text-center sm:text-left">
          <Avatar
            isBordered
            color="primary"
            src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
            className="w-24 h-24 text-large"
          />
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-foreground">User Name</h1>
            <p className="text-sm text-default-500">@username</p>
            <div className="flex gap-2 mt-2 justify-center sm:justify-start">
              <Chip size="sm" color="primary" variant="flat">
                Active Member
              </Chip>
            </div>
          </div>
        </CardHeader>

        <Divider className="my-4" />

        <CardBody className="gap-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 bg-default-50 rounded-lg">
              <p className="text-xs text-default-500 font-medium">Email Address</p>
              <p className="font-semibold text-foreground mt-0.5">user@example.com</p>
            </div>
            <div className="p-3 bg-default-50 rounded-lg">
              <p className="text-xs text-default-500 font-medium">Account Status</p>
              <p className="font-semibold text-success mt-0.5">Verified</p>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <Button
              color="primary"
              variant="flat"
              className="font-medium"
              onPress={() => navigate("/posts")}
            >
              View Posts
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}