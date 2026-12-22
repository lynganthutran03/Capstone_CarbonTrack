import type { Messages } from "../../types";

const notifications: Pick<Messages, "notifications"> = {
  notifications: {
    title: "Thông báo",
    titleUnread: "Thông báo ({n} chưa đọc)",
    markAllRead: "Đánh dấu đã đọc tất cả",
    empty: "Chưa có thông báo nào. Lượt thích, bình luận và thử thách hoàn thành sẽ hiện ở đây.",
    POST_LIKED: "{name} đã thích bài viết của bạn",
    POST_COMMENTED: "{name} đã bình luận bài viết của bạn",
    COMMENT_REPLIED: "{name} đã trả lời bình luận của bạn",
    COMMENT_LIKED: "{name} đã thích bình luận của bạn",
    CHALLENGE_COMPLETED: "Bạn đã hoàn thành “{title}” · +{points} điểm",
  },
};

export default notifications;
