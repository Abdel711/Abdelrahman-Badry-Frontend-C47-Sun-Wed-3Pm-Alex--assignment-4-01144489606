import { Avatar, Card, CardBody } from "@heroui/react";
import type { IComment } from "../interface/CommentInterface";

interface CommentItemProps {
  comment: IComment;
}

export default function CommentItem({ comment }: CommentItemProps) {
  return (
    <Card className="bg-default-50 shadow-sm border border-default-100">
      <CardBody className="flex flex-row items-start gap-3 p-3">
        <Avatar
          size="sm"
          src={comment.commentCreator?.photo || "https://avatars.githubusercontent.com/u/86160567?s=200&v=4"}
          name={comment.commentCreator?.name || "User"}
        />
        <div className="flex flex-col flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-default-800">
              {comment.commentCreator?.name || "Anonymous"}
            </span>
            {comment.createdAt && (
              <span className="text-xs text-default-400">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>
          <p className="text-sm text-default-700 mt-1">{comment.content}</p>
        </div>
      </CardBody>
    </Card>
  );
}