import type { Messages } from "../../types";

const home: Pick<Messages, "home" | "logActivity"> = {
  home: {
    greeting: {
      morning: "Chào buổi sáng",
      noon: "Chào buổi trưa",
      afternoon: "Chào buổi chiều",
      evening: "Chào buổi tối",
      night: "Chúc ngủ ngon",
    },
    there: "bạn",
    logActivity: "Ghi hoạt động mới",
    totalThisMonth: "Tổng tháng này",
    highestActivity: "Phát thải nhiều nhất",
    overGoal: "Vượt mục tiêu tháng",
    remainingGoal: "Mục tiêu còn lại",
    changeGoal: "Đổi mục tiêu trong Cài đặt → Theo dõi",
    goalLine: "Mục tiêu {month} kg/tháng · {year} kg/năm",
    score: "Điểm",
    sourcesTitle: "Nguồn phát thải",
    sourcesSubtitle: "Theo danh mục · {month}",
    trendTitle: "Xu hướng phát thải",
    trendSubtitle: "CO₂ mỗi ngày trong {month}",
    noData: "Tháng này chưa có dữ liệu",
    day: "Ngày {day}",
    recentTitle: "Hoạt động gần đây",
    noActivities: "Chưa có hoạt động nào. Ghi hoạt động đầu tiên nhé!",
    ecoTip: "Mẹo xanh",
    photo: "Ảnh: {author} / Unsplash",
    anotherTip: "Mẹo khác",
    tips: {
      bus: {
        title: "Đi xe buýt",
        text: "Đi xe buýt thay cho ô tô giảm khoảng 0,12 kg CO₂ mỗi km — tức 1,2 kg cho quãng đường 10 km.",
      },
      meatFree: {
        title: "Hôm nay ăn chay",
        text: "1 kg thịt đỏ thải ra ~27 kg CO₂, đồ chay chỉ ~2 kg. Một ngày ăn chay tạo khác biệt rõ rệt.",
      },
      unplug: {
        title: "Rút điện thiết bị không dùng",
        text: "Điện chờ có thể chiếm ~10% điện trong nhà. Tắt hẳn ở ổ cắm — mỗi kWh tiết kiệm được là ~0,5 kg CO₂.",
      },
      renewable: {
        title: "Chọn năng lượng tái tạo",
        text: "Nếu nhà cung cấp có gói điện xanh, chuyển sang dùng là cách giảm phát thải trong nhà hiệu quả nhất.",
      },
      secondHand: {
        title: "Mua đồ cũ",
        text: "Một món quần áo mới thải ra ~10 kg CO₂. Đồ cũ hoặc đồ sửa lại tránh được gần hết lượng đó.",
      },
      shower: {
        title: "Tắm nhanh hơn",
        text: "Tắm ngắn đi 2 phút tiết kiệm nước và năng lượng đun nóng — thói quen nhỏ, lợi ích mỗi ngày.",
      },
      walk: {
        title: "Đi bộ quãng ngắn",
        text: "Quãng đường dưới 2 km rất hợp để đi bộ hoặc đạp xe: không phát thải mà còn được tập thể dục.",
      },
      electronics: {
        title: "Dùng đồ điện tử lâu hơn",
        text: "Sản xuất một điện thoại hay laptop mới thải ra ~60 kg CO₂. Sửa và dùng thêm một năm là lựa chọn xanh nhất.",
      },
    },
  },
  logActivity: {
    title: "Ghi hoạt động mới",
    subtitle: "Ghi lại việc bạn đã làm và xem lượng CO₂ của nó.",
    category: "Danh mục",
    subCategory: "Loại hoạt động",
    submit: "Tính & Lưu",
    success: "Đã ghi hoạt động!",
    invalidAmount: "Vui lòng nhập số lượng hợp lệ",
    failed: "Lưu thất bại",
    editTitle: "Sửa hoạt động",
    editSubtitle: "Sửa số lượng, loại hoặc ngày. CO₂ sẽ được tính lại.",
    update: "Tính lại & Cập nhật",
    updated: "Đã cập nhật hoạt động!",
    categoryLocked: "Không đổi được danh mục. Hãy xóa và ghi hoạt động mới.",
    date: "Ngày",
    dateHint: "Bạn có thể ghi bù hoạt động trong {days} ngày gần nhất.",
    invalidDate: "Chọn ngày trong {days} ngày gần nhất (không chọn ngày tương lai)",
  },
};

export default home;
