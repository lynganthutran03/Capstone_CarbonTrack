import type { Messages } from "../../types";

const recommendations: Pick<Messages, "recommendations"> = {
  recommendations: {
    title: "Gợi ý",
    subtitle: "Những cách giảm dấu chân carbon dành riêng cho bạn, dựa trên hoạt động {period}.",
    periodMonth: "tháng này",
    periodAll: "từ trước đến nay",
    optMonth: "Tháng này",
    optAll: "Mọi thời gian",
    sortSaving: "Tiết kiệm nhiều nhất",
    sortEasy: "Dễ làm trước",
    loading: "Đang tải gợi ý...",
    viewAllTime: "Xem mọi thời gian",
    empty: "Không có hoạt động nào {period}. Hãy ghi vài hoạt động để nhận gợi ý dành riêng cho bạn.",
    actionPlan: "Kế hoạch hành động",
    footprint: "Dấu chân carbon {period}",
    canBeSaved: "Có thể giảm",
    biggestSource: "Nguồn lớn nhất",
    mostly: "{percent}% · chủ yếu là {sub}",
    actionsForYou: "Hành động cho bạn",
    unitRecs: "gợi ý",
    driversTitle: "Nguồn gây phát thải",
    driversSubYou: "Phát thải của bạn theo danh mục",
    driversSubNamed: "Phát thải của {name} theo danh mục",
    now: "Hiện tại {kg} kg",
    afterPlan: "Sau kế hoạch {kg} kg",
    seeAll: "Xem toàn bộ dữ liệu →",
    top: "TOP",
    difficulty: {
      EASY: "DỄ",
      MEDIUM: "VỪA",
      HARD: "KHÓ",
    },
    basedOn: "Dựa trên hoạt động {source} của bạn",
    challengeDone: "Đã hoàn thành thử thách",
    challengeProgress: "Thử thách: {progress}/{target} {value}",
    saveUpTo: "Giảm tới",
    inChallenges: "Đang trong thử thách",
    starting: "Đang bắt đầu...",
    start: "Bắt đầu thử thách",
    started: "Đã bắt đầu thử thách: {title}",
    startFailed: "Không bắt đầu được thử thách",
    rules: {
      "car-to-bus": {
        title: "Đi xe buýt thay vì lái ô tô",
        description: "Xe buýt thải 0.08 kg/km, còn ô tô tới 0.20 kg/km. Hãy chuyển một nửa số chuyến đi ô tô sang xe buýt.",
      },
      "motorbike-to-bus": {
        title: "Đi xe buýt cho một số chuyến hằng ngày",
        description: "Xe buýt thải 0.08 kg/km, xe máy 0.10 kg/km. Thử đi xe buýt cho một nửa số chuyến.",
      },
      "fewer-flights": {
        title: "Bớt một chuyến bay chặng ngắn",
        description: "Máy bay là cách di chuyển thải nhiều carbon nhất. Hãy thay chuyến bay ngắn bằng xe khách hoặc tàu hoả.",
      },
      "red-to-veg": {
        title: "Thay thịt đỏ bằng bữa ăn chay",
        description: "Thịt đỏ thải 27 kg CO₂ mỗi kg, đồ chay chỉ 2 kg. Hãy thay một nửa lượng thịt đỏ.",
      },
      "red-to-white": {
        title: "Chọn gà hoặc cá thay cho thịt bò",
        description: "Thịt trắng thải 6 kg CO₂ mỗi kg, thịt đỏ tới 27 kg.",
      },
      "white-to-veg": {
        title: "Thêm vài ngày ăn chay",
        description: "Đồ chay thải 2 kg CO₂ mỗi kg, thịt trắng 6 kg.",
      },
      "save-electricity": {
        title: "Giảm điện chờ và chuyển sang đèn LED",
        description: "Rút phích thiết bị không dùng, dùng bóng LED và để máy lạnh 26°C để tiết kiệm khoảng 15% điện.",
      },
      "save-gas": {
        title: "Nấu ăn và sưởi tiết kiệm hơn",
        description: "Đậy nắp nồi khi nấu và giảm sưởi 1°C để tiết kiệm khoảng 10% gas.",
      },
      "save-water": {
        title: "Tắm nhanh hơn",
        description: "Bớt vài phút tắm giúp tiết kiệm khoảng 20% nước và cả năng lượng để bơm nước.",
      },
      "secondhand-clothes": {
        title: "Mua quần áo cũ",
        description: "Quần áo cũ hoặc sửa lại giúp tránh phần lớn lượng phát thải khi sản xuất.",
      },
      "repair-electronics": {
        title: "Sửa hoặc mua đồ điện tử tân trang",
        description: "Sản xuất một thiết bị mới thải khoảng 60 kg CO₂. Dùng lâu hơn là cách hiệu quả nhất.",
      },
      "secondhand-furniture": {
        title: "Chọn đồ nội thất cũ",
        description: "Đồ nội thất đã qua sử dụng giúp tránh khoảng 40 kg CO₂ mỗi món.",
      },
    },
  },
};

export default recommendations;
