import { useState } from "react";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardBody,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
  Avatar,
  useDisclosure,
  addToast,
} from "@heroui/react";

async function addPost({ body, image }: { body: string; image: File | null }) {
  const token = localStorage.getItem("token") || localStorage.getItem("userToken");
  const postBody = body.trim() ? body : " ";

  if (image) {
    const formData = new FormData();
    formData.append("body", postBody);
    formData.append("image", image);

    const res = await axios.post("https://route-posts.routemisr.com/posts", formData, {
      headers: {
        token: token || "",
      },
    });
    return res.data;
  }

  const res = await axios.post(
    "https://route-posts.routemisr.com/posts",
    { body: postBody },
    {
      headers: {
        token: token || "",
        "Content-Type": "application/json",
      },
    }
  );
  return res.data;
}

export default function CreatePost() {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const resetForm = () => {
    setBody("");
    setImage(null);
    mutation.reset();
  };

  const mutation = useMutation({
    mutationFn: addPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      resetForm();
      onClose();
      
      // Success Toast (Green)
      addToast({
        title: "Posted",
        description: "Your post has been created successfully.",
        color: "success",
      });
    },
    onError: (err: Error) => {
      // Failure Toast (Red)
      addToast({
        title: "Failed",
        description: err.message || "Failed to create post.",
        color: "danger",
      });
    },
  });

  const handleSubmit = () => {
    if (!body.trim() && !image) return;
    mutation.mutate({ body, image });
  };

  const handleModalChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    onOpenChange();
  };

  return (
    <>
      <Card className="w-full shadow-sm mb-6">
        <CardBody className="flex flex-row items-center gap-3 p-4">
          <Avatar
            src="https://avatars.githubusercontent.com/u/86160567?s=200&v=4"
            name="User"
          />
          <button
            type="button"
            onClick={onOpen}
            className="w-full text-left bg-default-100 hover:bg-default-200 text-default-500 rounded-full py-2.5 px-4 transition-colors text-sm"
          >
            What's on your mind?
          </button>
        </CardBody>
      </Card>

      <Modal isOpen={isOpen} onOpenChange={handleModalChange} placement="center">
        <ModalContent>
          {(handleClose) => (
            <>
              <ModalHeader className="text-center font-bold">Create Post</ModalHeader>
              <ModalBody className="gap-4">
                <Textarea
                  autoFocus
                  placeholder="What's on your mind?"
                  variant="bordered"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  minRows={3}
                />

                {image ? (
                  <div className="relative w-full rounded-lg overflow-hidden border border-default-200 max-h-60 flex justify-center bg-default-100">
                    <img
                      src={URL.createObjectURL(image)}
                      alt="Selected preview"
                      className="object-contain max-h-60 w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full w-7 h-7 flex items-center justify-center transition-colors shadow-md"
                    >
                      <i className="fa-solid fa-xmark text-sm"></i>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <label htmlFor="post-image" className="text-sm font-medium text-default-700">
                      Add Image (Optional)
                    </label>
                    <input
                      id="post-image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImage(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-default-500 file:me-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary hover:file:bg-primary-100 cursor-pointer"
                    />
                  </div>
                )}
              </ModalBody>

              <ModalFooter>
                <Button color="danger" variant="flat" onPress={handleClose}>
                  Cancel
                </Button>
                <Button
                  color="primary"
                  isLoading={mutation.isPending}
                  onPress={handleSubmit}
                  isDisabled={!body.trim() && !image}
                >
                  Post
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}