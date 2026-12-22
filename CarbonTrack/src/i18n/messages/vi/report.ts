import type { Messages } from "../../types";

const report: Pick<Messages, "report"> = {
  report: {
    title: "Báo cáo phát thải carbon tháng",
    generated: "Tạo ngày {date}",
    total: "Tổng phát thải",
    vsLastMonth: "so với tháng trước",
    vsSamePeriod: "so với cùng kỳ tháng trước",
    lower: "giảm {pct}%",
    higher: "tăng {pct}%",
    noComparison: "Tháng trước chưa có dữ liệu",
    goal: "Đã dùng mục tiêu tháng",
    goalOf: "trên {kg} kg",
    activities: "Hoạt động",
    daysLogged: "trong {n} ngày",
    empty: "Tháng này chưa ghi hoạt động nào.",
    dailyTitle: "Phát thải theo ngày",
    dailyGoalLine: "Đường nét đứt: mục tiêu mỗi ngày ({kg} kg)",
    byCategory: "Theo danh mục",
    topActivities: "Nguồn phát thải lớn nhất",
    times: "{n} lần",
    recommendations: "Cách giảm phát thải tháng sau",
    allActivities: "Tất cả hoạt động ({n})",
    footer: "CarbonTrack · Theo dõi, giảm và chia sẻ dấu chân carbon của bạn",
  },
};

export default report;
