import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button, Spinner, useDisclosure } from "@heroui/react";
import Loading from "../loading/Loading.tsx";
import PostCard from "../postCard/PostCard.tsx";
import CommentItem from "../commentItem/CommentItem.tsx";
import CreateComment from "../createComment/CreateComment.tsx";
import type { IPost } from "../../interface/PostInterface";
import type { IComment } from "../../interface/CommentInterface";

async function getSinglePost(id: string): Promise<IPost> {
  const token = localStorage.getItem("userToken") || localStorage.getItem("token");
  const res = await axios.get(`https://route-posts.routemisr.com/posts/${id}`, {
    headers: { token: token || "" },
  });
  return res.data?.data?.post || res.data?.post || res.data?.data || res.data;
}

async function getPostComments(id: string): Promise<IComment[]> {
  const token = localStorage.getItem("userToken") || localStorage.getItem("token");
  const res = await axios.get(
    `https://route-posts.routemisr.com/posts/${id}/comments?page=1&limit=10`,
    {
      headers: { token: token || "" },
    }
  );

  const commentsArray =
    res.data?.comments ||
    res.data?.data?.comments ||
    res.data?.data ||
    [];

  return Array.isArray(commentsArray) ? commentsArray : [];
}

export default function PostDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const { data: post, isLoading: isPostLoading, isError: isPostError, error: postError } = useQuery<IPost>({
    queryKey: ["post", id],
    queryFn: () => getSinglePost(id!),
    enabled: !!id,
  });

  const { data: comments = [], isLoading: isCommentsLoading } = useQuery<IComment[]>({
    queryKey: ["comments", id],
    queryFn: () => getPostComments(id!),
    enabled: !!id,
  });

  if (isPostLoading) return <Loading />;

  if (isPostError || !post) {
    return (
      <div className="min-h-[80vh] flex flex-col justify-center items-center gap-4 text-danger font-medium">
        <p>Failed to load post: {(postError as Error)?.message || "Post not found"}</p>
        <Button color="primary" variant="flat" onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </div>
    );
  }

  const displayComments = comments.length > 0 ? comments : (post.comments || []);

  return (
    <div className="container p-6 mx-auto my-6 max-w-4xl flex flex-col gap-6">
      <div className="w-full">
        <Button color="default" variant="light" className="gap-2" onClick={() => navigate("/")}>
          <i className="fa-solid fa-arrow-left"></i> Back to Feed
        </Button>
      </div>

      {/* Post Card */}
      <div className="w-full">
        <PostCard post={post} onCommentClick={onOpen} />
      </div>

      {/* Comments Section */}
      <div className="w-full flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-default-800">
            Comments ({displayComments.length})
          </h3>
          <Button color="primary" size="sm" onPress={onOpen} className="gap-2">
            <i className="fa-solid fa-plus"></i> Add Comment
          </Button>
        </div>

        {isCommentsLoading ? (
          <div className="flex justify-center my-6">
            <Spinner size="md" color="primary" label="Loading comments..." />
          </div>
        ) : displayComments.length > 0 ? (
          <div className="flex flex-col gap-3">
            {displayComments.map((comment) => (
              <CommentItem key={comment._id} comment={comment} />
            ))}
          </div>
        ) : (
          <p className="text-default-500 text-center py-4 bg-default-50 rounded-lg border border-default-100">
            No comments yet.
          </p>
        )}
      </div>

      {/* HeroUI Create Comment Modal */}
      {id && (
        <CreateComment
          postId={id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
        />
      )}
    </div>
  );
}