import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import Loading from "../loading/Loading.tsx";
import PostCard from "../postCard/PostCard.tsx";
import CreatePost from "../createPost/CreatePost.tsx";
import type { IPost } from "../../interface/PostInterface";

async function getAllPosts(): Promise<IPost[]> {
  const token = localStorage.getItem("userToken") || localStorage.getItem("token");

  const res = await axios.get("https://route-posts.routemisr.com/posts?sort=-createdAt", {
    headers: {
      token: token || "",
    },
  });

  const postsArray =
    res.data?.data?.posts ||
    res.data?.posts ||
    res.data?.data ||
    [];

  return Array.isArray(postsArray) ? postsArray : [];
}

export default function Home() {
  const { data: allPosts = [], isLoading, isError, error } = useQuery<IPost[]>({
    queryKey: ["posts"],
    queryFn: getAllPosts,
  });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="min-h-[80vh] flex justify-center items-center text-danger font-medium">
        Failed to load posts: {(error as Error).message}
      </div>
    );
  }

  return (
    <div className="container p-6 mx-auto my-6 max-w-4xl">
      {/* Create Post Card */}
      <CreatePost />

      {/* Feed List */}
      <div className="flex flex-col gap-4">
        {allPosts.map((post: IPost) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </div>
  );
}