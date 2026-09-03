import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Button,
  Avatar,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Textarea,
  useDisclosure,
  addToast,
} from "@heroui/react";
import type { IPost } from "../../interface/PostInterface";

interface PostCardProps {
  post: IPost;
  onCommentClick?: () => void;
}

// API: Delete Post
async function deletePost(postId: string) {
  const token = localStorage.getItem("token") || localStorage.getItem("userToken");
  const res = await axios.delete(`https://route-posts.routemisr.com/posts/${postId}`, {
    headers: { token: token || "" },
  });
  return res.data;
}

// API: Update Post
async function updatePost({ postId, body, image }: { postId: string; body: string; image: File | null }) {
  const token = localStorage.getItem("token") || localStorage.getItem("userToken");

  if (image) {
    const formData = new FormData();
    formData.append("body", body || " ");
    formData.append("image", image);

    const res = await axios.put(`https://route-posts.routemisr.com/posts/${postId}`, formData, {
      headers: { token: token || "" },
    });
    return res.data;
  }

  const res = await axios.put(
    `https://route-posts.routemisr.com/posts/${postId}`,
    { body: body || " " },
    {
      headers: {
        token: token || "",
        "Content-Type": "application/json",
      },
    }
  );
  return res.data;
}

export default function PostCard({ post, onCommentClick }: PostCardProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [editBody, setEditBody] = useState(post.body || "");
  const [editImage, setEditImage] = useState<File | null>(null);

  const commentCount = post.comments?.length ?? post.commentsCount ?? 0;
  const likesCount = post.likes?.length ?? post.likesCount ?? 0;

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      addToast({
        title: "Posted",
        description: "Post deleted successfully.",
        color: "success",
      });
    },
    onError: (err: Error) => {
      addToast({
        title: "Failed",
        description: err.message || "Failed to delete post.",
        color: "danger",
      });
    },
  });

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: updatePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", post._id] });
      onClose();
      addToast({
        title: "Posted",
        description: "Post updated successfully.",
        color: "success",
      });
    },
    onError: (err: Error) => {
      addToast({
        title: "Failed",
        description: err.message || "Failed to update post.",
        color: "danger",
      });
    },
  });

  const handleCardClick = () => {
    navigate(`/post/${post._id}`);
  };

  const handleCommentBtn = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCommentClick) {
      onCommentClick();
    } else {
      navigate(`/post/${post._id}`);
    }
  };

  const handleEditSubmit = () => {
    if (!editBody.trim() && !editImage && !post.image) return;
    updateMutation.mutate({ postId: post._id, body: editBody, image: editImage });
  };

  return (
    <>
      <Card className="w-full shadow-sm hover:shadow-md transition-shadow cursor-pointer">
        <div onClick={handleCardClick}>
          <CardHeader className="flex justify-between items-center">
            <div className="flex gap-3 items-center">
              <Avatar
                src={post.user?.photo || "https://avatars.githubusercontent.com/u/86160567?s=200&v=4"}
                name={post.user?.name || "User"}
              />
              <div className="flex flex-col">
                <p className="text-md font-bold">{post.user?.name || "Anonymous"}</p>
                <p className="text-small text-default-500">
                  {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                </p>
              </div>
            </div>

            {/* 3-Dots Dropdown Menu available to all users */}
            <div onClick={(e) => e.stopPropagation()}>
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Button isIconOnly variant="light" size="sm" className="text-default-500">
                    <i className="fa-solid fa-ellipsis text-lg"></i>
                  </Button>
                </DropdownTrigger>
                <DropdownMenu aria-label="Post actions">
                  <DropdownItem
                    key="update"
                    startContent={<i className="fa-regular fa-pen-to-square"></i>}
                    onPress={onOpen}
                  >
                    Update
                  </DropdownItem>
                  <DropdownItem
                    key="delete"
                    className="text-danger"
                    color="danger"
                    startContent={<i className="fa-regular fa-trash-can"></i>}
                    onPress={() => deleteMutation.mutate(post._id)}
                  >
                    Delete
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </CardHeader>

          <CardBody className="px-3 py-0 text-small text-default-600">
            <p className="mb-3">{post.body}</p>
            {post.image && (
              <img
                src={post.image}
                alt="Post content"
                className="w-full h-auto object-cover rounded-lg max-h-[500px]"
              />
            )}
          </CardBody>
        </div>

        <CardFooter className="flex justify-center gap-6">
          <Button variant="light" size="sm" onClick={(e) => e.stopPropagation()}>
            <i className="fa-regular fa-thumbs-up me-1"></i> Like
            {likesCount > 0 && <span className="ms-1">({likesCount})</span>}
          </Button>

          <Button variant="light" size="sm" onClick={handleCommentBtn}>
            <i className="fa-regular fa-comment me-1"></i> Comment
            <span className="ms-1">({commentCount})</span>
          </Button>

          <Button variant="light" size="sm" onClick={(e) => e.stopPropagation()}>
            <i className="fa-regular fa-share-from-square me-1"></i> Share
          </Button>
        </CardFooter>
      </Card>

      {/* Edit Post Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
        <ModalContent>
          {(handleClose) => (
            <>
              <ModalHeader className="text-center font-bold">Update Post</ModalHeader>
              <ModalBody className="gap-4">
                <Textarea
                  autoFocus
                  placeholder="Update your post..."
                  variant="bordered"
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  minRows={3}
                />

                <div className="flex flex-col gap-2">
                  <label htmlFor="edit-post-image" className="text-sm font-medium text-default-700">
                    Change Image (Optional)
                  </label>
                  <input
                    id="edit-post-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditImage(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-default-500 file:me-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary hover:file:bg-primary-100 cursor-pointer"
                  />
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={handleClose}>
                  Cancel
                </Button>
                <Button
                  color="primary"
                  isLoading={updateMutation.isPending}
                  onPress={handleEditSubmit}
                  isDisabled={!editBody.trim() && !editImage && !post.image}
                >
                  Save Changes
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}