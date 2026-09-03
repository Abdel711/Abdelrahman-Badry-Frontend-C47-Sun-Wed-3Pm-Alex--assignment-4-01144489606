import { useState } from "react";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
} from "@heroui/react";

interface CreateCommentProps {
  postId: string;
  isOpen: boolean;
  onOpenChange: () => void;
}

async function addComment({ postId, content }: { postId: string; content: string }) {
  const token = localStorage.getItem("userToken") || localStorage.getItem("token");

  const res = await axios.post(
    `https://route-posts.routemisr.com/posts/${postId}/comments`,
    { content },
    {
      headers: { token: token || "" },
    }
  );

  return res.data;
}

export default function CreateComment({ postId, isOpen, onOpenChange }: CreateCommentProps) {
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: addComment,
    onSuccess: () => {
      // Refresh comments and post details instantly
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      setContent("");
      onOpenChange(); // Close modal
    },
  });

  const handleSubmit = (onClose: () => void) => {
    if (!content.trim()) return;
    mutation.mutate({ postId, content }, { onSuccess: () => onClose() });
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Add Comment</ModalHeader>
            <ModalBody>
              <Textarea
                autoFocus
                label="Your Comment"
                placeholder="Write your thoughts..."
                variant="bordered"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                minRows={3}
              />
              {mutation.isError && (
                <p className="text-danger text-xs">
                  {(mutation.error as Error)?.message || "Failed to add comment"}
                </p>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="flat" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                isLoading={mutation.isPending}
                onPress={() => handleSubmit(onClose)}
              >
                Post Comment
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}