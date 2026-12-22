"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useShare } from "@/hooks/useShare";
import { getStoredUser } from "@/services/session";
import { errorMessage } from "@/utils/error";
import type { Post } from "../types";
import { deletePost, getFeed, getPost, sharePost, togglePostLike } from "../services/community.service";
import { tStatic, useT } from "@/i18n/I18nProvider";

interface FirstPage {
  posts: Post[];
  hasMore: boolean;
  highlightId: string | null;
}

async function fetchFirstPage(): Promise<FirstPage> {
  const feed = await getFeed(0);
  const sharedId = new URLSearchParams(window.location.search).get("post");
  if (!sharedId) return { posts: feed.posts, hasMore: feed.hasMore, highlightId: null };
  try {
    const shared = await getPost(sharedId);
    return { posts: [shared, ...feed.posts.filter((p) => p.id !== sharedId)], hasMore: feed.hasMore, highlightId: sharedId };
  } catch {
    return { posts: feed.posts, hasMore: feed.hasMore, highlightId: null };
  }
}

export const postShareUrl = (id: string) => `${window.location.origin}/community?post=${id}`;

export function useFeed() {
  const t = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const share = useShare();
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const applyFirstPage = useCallback((r: FirstPage) => {
    setPosts(r.posts);
    setPage(0);
    setHasMore(r.hasMore);
    if (r.highlightId) setHighlightId(r.highlightId);
    setLoading(false);
  }, []);

  const failFirstPage = useCallback((e: unknown) => {
    setError(errorMessage(e, tStatic("community.loadFeedFailed")));
    setLoading(false);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    await fetchFirstPage().then(applyFirstPage, failFirstPage);
  }, [applyFirstPage, failFirstPage]);

  useEffect(() => {
    fetchFirstPage().then(applyFirstPage, failFirstPage);
  }, [applyFirstPage, failFirstPage]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const feed = await getFeed(page + 1);
      setPosts((prev) => [...prev, ...feed.posts.filter((p) => !prev.some((x) => x.id === p.id))]);
      setPage(feed.page);
      setHasMore(feed.hasMore);
    } catch (e) {
      toast.error(errorMessage(e, t("community.loadMoreFailed")));
    } finally {
      setLoadingMore(false);
    }
  };

  const updatePost = (id: string, patch: Partial<Post>) =>
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const addPost = (p: Post) => setPosts((prev) => [p, ...prev]);

  const adjustCommentCount = (id: string, delta: number) =>
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, commentCount: Math.max(0, p.commentCount + delta) } : p)));

  const removeByAuthor = (authorId: string) => setPosts((prev) => prev.filter((p) => p.author.id !== authorId));

  const remove = async (p: Post) => {
    const ok = await confirm({
      title: t("community.deletePostTitle"),
      message: t("community.cannotUndo"),
      confirmText: t("common.delete"),
      danger: true,
    });
    if (!ok) return;
    try {
      await deletePost(p.id);
      setPosts((prev) => prev.filter((x) => x.id !== p.id));
      toast.success(t("community.postDeleted"));
    } catch (e) {
      toast.error(errorMessage(e, t("community.deleteFailed")));
    }
  };

  const toggleLike = async (p: Post) => {
    const prev = { likeCount: p.likeCount, likedByMe: p.likedByMe, recentLikers: p.recentLikers };
    const me = getStoredUser();
    const recentLikers = p.likedByMe
      ? p.recentLikers.filter((a) => a.id !== me?.id)
      : me
        ? [{ id: me.id, name: me.name, avatarUrl: me.avatarUrl ?? null }, ...p.recentLikers].slice(0, 3)
        : p.recentLikers;
    updatePost(p.id, { likedByMe: !p.likedByMe, likeCount: p.likeCount + (p.likedByMe ? -1 : 1), recentLikers });
    try {
      updatePost(p.id, await togglePostLike(p.id));
    } catch {
      updatePost(p.id, prev);
      toast.error(t("community.likeFailed"));
    }
  };

  const sharePostLink = async (p: Post) => {
    if (await share(postShareUrl(p.id), `${p.author.name} on CarbonTrack`)) {
      updatePost(p.id, await sharePost(p.id).catch(() => ({ shareCount: p.shareCount, sharedByMe: p.sharedByMe })));
    }
  };

  return {
    posts,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
    highlightId,
    reload,
    addPost,
    adjustCommentCount,
    removeByAuthor,
    remove,
    toggleLike,
    share: sharePostLink,
  };
}
