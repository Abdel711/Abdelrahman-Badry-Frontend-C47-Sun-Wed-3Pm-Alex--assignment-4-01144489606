import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Avatar,
  Button,
  Textarea,
  Divider,
} from "@heroui/react";

interface Post {
  id: string;
  authorName: string;
  authorAvatar: string;
  handle: string;
  content: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
  commentsCount: number;
  sharesCount: number;
}

export const Posts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostText, setNewPostText] = useState("");

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      authorName: "Current User",
      authorAvatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
      handle: "@me",
      content: newPostText,
      timestamp: "Just now",
      likes: 0,
      isLiked: false,
      commentsCount: 0,
      sharesCount: 0,
    };

    setPosts([newPost, ...posts]);
    setNewPostText("");
  };

  const handleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === id) {
          return {
            ...post,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            isLiked: !post.isLiked,
          };
        }
        return post;
      })
    );
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 py-6 px-4">
      {/* Create Post Box */}
      <Card className="border border-default-100 shadow-sm p-2 bg-background">
        <CardBody>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="flex gap-3 items-start">
              <Avatar
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                size="md"
                color="primary"
                isBordered
                className="transition-transform hover:scale-105"
              />
              <Textarea
                placeholder="What's on your mind?"
                variant="flat"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                minRows={2}
                className="flex-1 text-foreground"
              />
            </div>
            <div className="flex justify-end pt-2 border-t border-default-100">
              <Button
                color="primary"
                type="submit"
                isDisabled={!newPostText.trim()}
                className="font-medium shadow-sm hover:opacity-90 transition-opacity"
              >
                Post
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className="w-full border border-default-100 shadow-sm p-1">
            <CardHeader className="flex justify-between items-center pb-2">
              <div className="flex gap-3 items-center">
                <Avatar
                  isBordered
                  color="primary"
                  radius="full"
                  size="md"
                  src={post.authorAvatar}
                />
                <div className="flex flex-col">
                  <h2 className="text-sm font-semibold leading-none text-foreground">
                    {post.authorName}
                  </h2>
                  <span className="text-xs text-default-400 mt-1">
                    {post.handle} • {post.timestamp}
                  </span>
                </div>
              </div>
            </CardHeader>

            <Divider />

            <CardBody className="py-3 px-4 text-sm text-foreground">
              <p>{post.content}</p>
            </CardBody>

            <Divider />

            <CardFooter className="w-full flex items-center justify-between gap-2 py-1 px-2">
              {/* Like Button */}
              <Button
                variant="light"
                radius="lg"
                onClick={() => handleLike(post.id)}
                className={`flex-1 font-medium text-xs gap-2 transition-colors ${
                  post.isLiked
                    ? "text-danger bg-danger-50 hover:bg-danger-100"
                    : "text-default-600 hover:text-danger hover:bg-danger-50"
                }`}
              >
                <i className={`fa-solid fa-thumbs-up text-sm ${post.isLiked ? "text-danger" : ""}`}></i>
                <span>
                  {post.likes > 0 && `${post.likes} `}Like
                </span>
              </Button>

              {/* Comment Button */}
              <Button
                variant="light"
                radius="lg"
                className="flex-1 text-default-600 hover:text-primary hover:bg-primary-50 font-medium text-xs gap-2 transition-colors"
              >
                <i className="fa-solid fa-comment text-sm"></i>
                <span>
                  {post.commentsCount > 0 && `${post.commentsCount} `}Comment
                </span>
              </Button>

              {/* Share Button */}
              <Button
                variant="light"
                radius="lg"
                className="flex-1 text-default-600 hover:text-success hover:bg-success-50 font-medium text-xs gap-2 transition-colors"
              >
                <i className="fa-solid fa-share text-sm"></i>
                <span>
                  {post.sharesCount > 0 && `${post.sharesCount} `}Share
                </span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Posts;