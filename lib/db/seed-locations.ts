import fs from "fs";
import path from "path";
import { db } from "./index";

interface RawReview {
  author?: string;
  country?: string;
  contributions?: string;
  groupType?: string;
  rating?: string | number;
  date?: string;
  title?: string;
  content?: string;
  id?: string;
}

interface RawLocation {
  id: string;
  url?: string;
  locationName?: string;
  locationDesc?: string;
  openHours?: string;
  closeHours?: string;
  locationType?: string;
  reviews?: RawReview[];
}

// Landmark enrichment dictionary with exact Vietnamese names, cities, addresses, GPS, and high quality Unsplash photos
const ENRICHMENT_MAP: Record<
  string,
  {
    name: string;
    city: string;
    address: string;
    lat: number;
    lng: number;
    type: string;
    price: string;
    image: string;
    gallery?: string[];
  }
> = {
  "36cc7668-1bf5-418f-8886-d34623b2f300": {
    name: "Lăng Chủ tịch Hồ Chí Minh (Ho Chi Minh Mausoleum)",
    city: "Hà Nội",
    address: "2 Hùng Vương, Điện Bàn, Ba Đình, Hà Nội",
    lat: 21.0368,
    lng: 105.8346,
    type: "attraction",
    price: "Miễn phí (người Việt) / 25.000đ (khách quốc tế)",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "c23ab7d7-161e-465d-abb7-6182b64a222f": {
    name: "Phở Thìn Lò Đúc (Pho Thin)",
    city: "Hà Nội",
    address: "13 Lò Đúc, Ngô Thì Nhậm, Hai Bà Trưng, Hà Nội",
    lat: 21.0189,
    lng: 105.8576,
    type: "restaurant",
    price: "70.000đ - 100.000đ",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "afaccbfe-0703-4069-aef2-ba08c61965b5": {
    name: "Phố Cổ Hà Nội (Hanoi Old Quarter)",
    city: "Hà Nội",
    address: "Khu vực 36 phố phường, Hoàn Kiếm, Hà Nội",
    lat: 21.0333,
    lng: 105.85,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "aacea215-d17e-4940-af69-27d3e5dd4a53": {
    name: "Di tích Lịch sử Nhà tù Hỏa Lò (Hoa Lo Prison)",
    city: "Hà Nội",
    address: "1 Hoả Lò, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    lat: 21.0253,
    lng: 105.8465,
    type: "attraction",
    price: "30.000đ / người",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "2c596a36-1a81-4dee-b6c6-9ed38b453c89": {
    name: "Chợ Đêm Phố Cổ Hà Nội (Night Market)",
    city: "Hà Nội",
    address: "Phố Hàng Đào đến Đồng Xuân, Hoàn Kiếm, Hà Nội",
    lat: 21.0345,
    lng: 105.8512,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
  },
  "e35a6210-8406-476e-b3c8-e3c6ad992ab0": {
    name: "Bảo tàng Phụ nữ Việt Nam (Vietnamese Women's Museum)",
    city: "Hà Nội",
    address: "36 Lý Thường Kiệt, Hàng Bài, Hoàn Kiếm, Hà Nội",
    lat: 21.0238,
    lng: 105.852,
    type: "attraction",
    price: "40.000đ / người",
    image: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1000&auto=format&fit=crop&q=80",
  },
  "5feeac8c-8706-4c22-838b-595e2ba9681a": {
    name: "Nhà thờ Lớn Hà Nội (St. Joseph's Cathedral)",
    city: "Hà Nội",
    address: "40 Nhà Chung, Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0288,
    lng: 105.8496,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1000&auto=format&fit=crop&q=80",
  },
  "7b9e2a8d-95b2-4097-b3df-0bcc1ca4b3f8": {
    name: "Bảo tàng Lịch sử Quân sự Việt Nam (Vietnam Military History Museum)",
    city: "Hà Nội",
    address: "Đại lộ Thăng Long, Tây Mỗ, Nam Từ Liêm, Hà Nội",
    lat: 21.0322,
    lng: 105.8398,
    type: "attraction",
    price: "40.000đ / người",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1000&auto=format&fit=crop&q=80",
  },
  "54d55a0c-8081-4dbc-8d7f-079e6185b0fe": {
    name: "Phố Đường Tàu Hà Nội (Hanoi Train Street)",
    city: "Hà Nội",
    address: "Phố Phùng Hưng / Trần Phú, Hoàn Kiếm, Hà Nội",
    lat: 21.0285,
    lng: 105.8436,
    type: "attraction",
    price: "Miễn phí (chỉ cần gọi đồ uống)",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "2dd3f9b3-40b0-41c8-84da-9b54b40282ea": {
    name: "Hồ Tây Hà Nội (West Lake)",
    city: "Hà Nội",
    address: "Quận Tây Hồ, Hà Nội",
    lat: 21.0545,
    lng: 105.8239,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
  },
  "4e965634-605e-47ac-a9e5-0fe6e045f871": {
    name: "Phố Bia Tạ Hiện (Ta Hien Street)",
    city: "Hà Nội",
    address: "Phố Tạ Hiện, Hàng Buồm, Hoàn Kiếm, Hà Nội",
    lat: 21.034,
    lng: 105.8523,
    type: "attraction",
    price: "50.000đ - 200.000đ",
    image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1000&auto=format&fit=crop&q=80",
  },
  "5cfba075-5bb7-40fc-8c96-2a12775ff893": {
    name: "Chợ Đồng Xuân (Dong Xuan Market)",
    city: "Hà Nội",
    address: "Đồng Xuân, Hoàn Kiếm, Hà Nội",
    lat: 21.0381,
    lng: 105.8499,
    type: "attraction",
    price: "Miễn phí tham quan",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&auto=format&fit=crop&q=80",
  },
  "971b7608-afaa-44e4-b188-ed513e25014e": {
    name: "Hồ Hoàn Kiếm - Hồ Gươm (Hoan Kiem Lake)",
    city: "Hà Nội",
    address: "Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0285,
    lng: 105.8542,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "88ce1d0a-714b-452c-8bc3-e879e5da3dfb": {
    name: "Bảo tàng Dân tộc học Việt Nam (Museum of Ethnology)",
    city: "Hà Nội",
    address: "Nguyễn Văn Huyên, Quan Hoa, Cầu Giấy, Hà Nội",
    lat: 21.0406,
    lng: 105.7985,
    type: "attraction",
    price: "40.000đ / người",
    image: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1000&auto=format&fit=crop&q=80",
  },
  "e23875b0-7261-40f3-a2c8-71912bfe996c": {
    name: "Văn Miếu - Quốc Tử Giám (Temple of Literature)",
    city: "Hà Nội",
    address: "58 Quốc Tử Giám, Văn Miếu, Đống Đa, Hà Nội",
    lat: 21.0276,
    lng: 105.8355,
    type: "attraction",
    price: "30.000đ / người",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1000&auto=format&fit=crop&q=80",
  },
  "b79ebe3f-702c-4154-b19f-9ab328feeb52": {
    name: "Bún Chả Ta Hà Nội (Bun Cha Ta)",
    city: "Hà Nội",
    address: "21 Nguyễn Hữu Huân, Lý Thái Tổ, Hoàn Kiếm, Hà Nội",
    lat: 21.0342,
    lng: 105.8505,
    type: "restaurant",
    price: "70.000đ - 120.000đ",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
  },
  "2f3a4dd6-8033-498c-b33d-63b82a8751d9": {
    name: "Bún Bò Huế O Xuân (Bun Bo Hue O Xuan)",
    city: "Hà Nội",
    address: "5D Quang Trung, Tràng Tiền, Hoàn Kiếm, Hà Nội",
    lat: 21.0205,
    lng: 105.8525,
    type: "restaurant",
    price: "50.000đ - 80.000đ",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1000&auto=format&fit=crop&q=80",
  },
  "a4119680-63dd-44d4-aaa4-27c83dd2110e": {
    name: "Ivegan Supershop Old Quarter Hanoi",
    city: "Hà Nội",
    address: "38 Tô Tịch, Hàng Gai, Hoàn Kiếm, Hà Nội",
    lat: 21.0335,
    lng: 105.8495,
    type: "restaurant",
    price: "80.000đ - 180.000đ",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=80",
  },
  "92430028-2fda-4f88-bf2b-c2ce43001fae": {
    name: "Hanoi-Oi Kitchen (Nhà Hàng Hà Nội Ơi)",
    city: "Hà Nội",
    address: "18 Tạ Hiện, Hàng Buồm, Hoàn Kiếm, Hà Nội",
    lat: 21.0328,
    lng: 105.851,
    type: "restaurant",
    price: "60.000đ - 150.000đ",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&auto=format&fit=crop&q=80",
  },
  "ceae6e65-0edb-403e-a141-eba655fdd1e7": {
    name: "Kem Tràng Tiền (Trang Tien Ice Cream)",
    city: "Hà Nội",
    address: "35 Tràng Tiền, Hoàn Kiếm, Hà Nội",
    lat: 21.0248,
    lng: 105.8568,
    type: "restaurant",
    price: "15.000đ - 45.000đ",
    image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=1000&auto=format&fit=crop&q=80",
  },
  "f30df5d5-014d-4106-b432-15e5e591554c": {
    name: "Vườn Hoa Lý Thái Tổ (Ly Thai To Park)",
    city: "Hà Nội",
    address: "Đinh Tiên Hoàng, Tràng Tiền, Hoàn Kiếm, Hà Nội",
    lat: 21.0267,
    lng: 105.8548,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
  },
  "4656361a-9d7e-44ce-bf76-ed5fddac62db": {
    name: "Đài Quan Sát Lotte Center (Lotte Observation Deck)",
    city: "Hà Nội",
    address: "54 Liễu Giai, Cống Vị, Ba Đình, Hà Nội",
    lat: 21.0327,
    lng: 105.8126,
    type: "attraction",
    price: "180.000đ - 230.000đ",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&auto=format&fit=crop&q=80",
  },
  "c923f7c3-d272-4b2e-a31e-888b5140bdfd": {
    name: "Con Đường Gốm Sứ Hà Nội (Hanoi Ceramic Mosaic Mural)",
    city: "Hà Nội",
    address: "Đường Yên Phụ - Trần Nhật Duật, Hoàn Kiếm, Hà Nội",
    lat: 21.0375,
    lng: 105.853,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1000&auto=format&fit=crop&q=80",
  },
  "2ddc718a-1018-4d68-aef8-bf8664a9d454": {
    name: "Làng Lụa Vạn Phúc (Van Phuc Silk Village)",
    city: "Hà Nội",
    address: "Phố Lụa, Vạn Phúc, Hà Đông, Hà Nội",
    lat: 20.9785,
    lng: 105.7725,
    type: "attraction",
    price: "Miễn phí tham quan",
    image: "https://images.unsplash.com/photo-1607344645866-009c320b5ab8?w=1000&auto=format&fit=crop&q=80",
  },
  "0ffd741c-7cda-43d5-81f2-fc2a3d989feb": {
    name: "Làng Gốm Bát Tràng (Bat Trang Ceramic Village)",
    city: "Hà Nội",
    address: "Bát Tràng, Gia Lâm, Hà Nội",
    lat: 20.9765,
    lng: 105.9125,
    type: "attraction",
    price: "30.000đ - 50.000đ (học làm gốm)",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=1000&auto=format&fit=crop&q=80",
  },
  "9e4cd0c6-594e-4c43-8a73-be7075fc55c7": {
    name: "Chùa Quán Sứ (Ambassador's Pagoda)",
    city: "Hà Nội",
    address: "73 Quán Sứ, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    lat: 21.0242,
    lng: 105.8445,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?w=1000&auto=format&fit=crop&q=80",
  },
  "98be71a1-8f59-4e9f-8314-857115ada295": {
    name: "Vườn Quốc Gia Ba Vì (Ba Vi National Park)",
    city: "Hà Nội",
    address: "Xã Ba Vì, Huyện Ba Vì, Hà Nội",
    lat: 21.0815,
    lng: 105.362,
    type: "attraction",
    price: "60.000đ / người lớn",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop&q=80",
  },
  "f6477dd3-31d9-4f66-a026-c0694d99420f": {
    name: "Công Viên Nước Hồ Tây (Ho Tay Water Park)",
    city: "Hà Nội",
    address: "614 Lạc Long Quân, Nhật Tân, Tây Hồ, Hà Nội",
    lat: 21.0667,
    lng: 105.8185,
    type: "attraction",
    price: "120.000đ - 180.000đ",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "0eefcb92-efe7-4d88-93bc-29271409257c": {
    name: "Đền Ngọc Sơn (Ngoc Son Temple)",
    city: "Hà Nội",
    address: "Đinh Tiên Hoàng, Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0307,
    lng: 105.8524,
    type: "attraction",
    price: "30.000đ / người lớn",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "ef212c57-224d-45a0-a181-89a0a4e23e27": {
    name: "Nhà Hát Múa Rối Nước Thăng Long (Thang Long Water Puppet)",
    city: "Hà Nội",
    address: "57B Đinh Tiên Hoàng, Hàng Bạc, Hoàn Kiếm, Hà Nội",
    lat: 21.0315,
    lng: 105.8535,
    type: "attraction",
    price: "100.000đ - 200.000đ",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1000&auto=format&fit=crop&q=80",
  },
  "2b796bcf-94cb-4d28-9721-d750c4fb703b": {
    name: "Chùa Một Cột (One Pillar Pagoda)",
    city: "Hà Nội",
    address: "Chùa Một Cột, Đội Cấn, Ba Đình, Hà Nội",
    lat: 21.0358,
    lng: 105.8335,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?w=1000&auto=format&fit=crop&q=80",
  },
  "6e1fcddc-09f6-4b34-9e8f-876cf9034f3b": {
    name: "Quần Thể Danh Thắng Tràng An (Trang An Grottoes)",
    city: "Ninh Bình",
    address: "Tràng An, Trường Yên, Hoa Lư, Ninh Bình",
    lat: 20.2585,
    lng: 105.9142,
    type: "attraction",
    price: "250.000đ / vé thuyền",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "40eec5c6-3562-4513-bc37-6935713c5dfc": {
    name: "Hang Múa & Đỉnh Ngọa Long (Mua Caves)",
    city: "Ninh Bình",
    address: "Khê Đầu Hạ, Ninh Xuân, Hoa Lư, Ninh Bình",
    lat: 20.2312,
    lng: 105.9415,
    type: "attraction",
    price: "100.000đ / người",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
  },
  "d6ec39ed-bebc-4393-aa6a-c6dca8d2ac8b": {
    name: "Khu Bảo Tồn Thiên Nhiên Đầm Vân Long (Van Long Reserve)",
    city: "Ninh Bình",
    address: "Gia Vân, Gia Viễn, Ninh Bình",
    lat: 20.3665,
    lng: 105.8675,
    type: "attraction",
    price: "100.000đ / thuyền",
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop&q=80",
  },
  "ad8e5eb5-f7fd-4901-94bc-34fd63109129": {
    name: "Nhà Thờ Đá Phát Diệm (Phat Diem Cathedral)",
    city: "Ninh Bình",
    address: "Định Hoà, Kim Sơn, Ninh Bình",
    lat: 20.0925,
    lng: 106.0792,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?w=1000&auto=format&fit=crop&q=80",
  },
  "c5168377-2c12-4774-a12e-9905a1b4c218": {
    name: "Phố Cổ Hoa Lư Ninh Bình (Pho Co Hoa Lu)",
    city: "Ninh Bình",
    address: "Tân Thành, TP. Ninh Bình, Ninh Bình",
    lat: 20.2545,
    lng: 105.9752,
    type: "attraction",
    price: "Miễn phí (thuyền hồ Kỳ Lân 100k)",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&auto=format&fit=crop&q=80",
  },
  "97ea8ba0-0864-45a9-a381-0bb6b982c052": {
    name: "Tuyệt Tịnh Cốc - Động Am Tiên (Tuyet Tinh Coc)",
    city: "Ninh Bình",
    address: "Trường Yên, Hoa Lư, Ninh Bình",
    lat: 20.2795,
    lng: 105.9085,
    type: "attraction",
    price: "50.000đ / người",
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop&q=80",
  },
  "d4627e22-b08e-4233-b899-d45c7f200da9": {
    name: "Vườn Quốc Gia Cúc Phương (Cuc Phuong National Park)",
    city: "Ninh Bình",
    address: "Nho Quan, Ninh Bình",
    lat: 20.3167,
    lng: 105.6083,
    type: "attraction",
    price: "60.000đ / người lớn",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop&q=80",
  },
  "64820fe1-a269-4b05-98d5-37b754d5f197": {
    name: "Cố Đô Hoa Lư (Hoa Lu Ancient Capital)",
    city: "Ninh Bình",
    address: "Trường Yên, Hoa Lư, Ninh Bình",
    lat: 20.2835,
    lng: 105.9065,
    type: "attraction",
    price: "20.000đ / người",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1000&auto=format&fit=crop&q=80",
  },
  "9d57ff65-2123-4b42-9071-eb82edca6798": {
    name: "Đền Thờ Vua Đinh - Vua Lê (Hoa Lu Temples)",
    city: "Ninh Bình",
    address: "Trường Yên, Hoa Lư, Ninh Bình",
    lat: 20.2842,
    lng: 105.9055,
    type: "attraction",
    price: "20.000đ / người",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1000&auto=format&fit=crop&q=80",
  },
  "9a60ac12-3ee6-4d12-ae12-398b90671075": {
    name: "Cơ Sở Bảo Tồn Gấu Ninh Bình (Bear Sanctuary)",
    city: "Ninh Bình",
    address: "Kỳ Phú, Nho Quan, Ninh Bình",
    lat: 20.3015,
    lng: 105.7425,
    type: "attraction",
    price: "50.000đ / người",
    image: "https://images.unsplash.com/photo-1589656966895-2f33e7653819?w=1000&auto=format&fit=crop&q=80",
  },
  "18b04df5-1988-4336-a916-43434801e75e": {
    name: "Tam Cốc - Bích Động (Tam Coc Bich Dong)",
    city: "Ninh Bình",
    address: "Ninh Hải, Hoa Lư, Ninh Bình",
    lat: 20.2225,
    lng: 105.9325,
    type: "attraction",
    price: "250.000đ / tuyến đò",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "ac458037-ba82-4a51-8890-c84b32c7b9e8": {
    name: "Chùa Bích Động (Bich Dong Pagoda)",
    city: "Ninh Bình",
    address: "Ninh Hải, Hoa Lư, Ninh Bình",
    lat: 20.2185,
    lng: 105.9185,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?w=1000&auto=format&fit=crop&q=80",
  },
  "33ca1b56-9c87-4987-a4f2-178f1020e322": {
    name: "Quần Thể Chùa Bái Đính (Bai Dinh Pagoda)",
    city: "Ninh Bình",
    address: "Gia Sinh, Gia Viễn, Ninh Bình",
    lat: 20.2745,
    lng: 105.8565,
    type: "attraction",
    price: "60.000đ (xe điện khứ hồi)",
    image: "https://images.unsplash.com/photo-1548013146-72479768bbaa?w=1000&auto=format&fit=crop&q=80",
  },
  "b687c486-19c1-4af7-86aa-919aa61e2ae9": {
    name: "Vịnh Lan Hạ Cát Bà (Lan Ha Bay)",
    city: "Hải Phòng",
    address: "Quần đảo Cát Bà, Cát Hải, Hải Phòng",
    lat: 20.7335,
    lng: 107.0505,
    type: "attraction",
    price: "80.000đ (vé tham quan vịnh)",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "3fba6d46-a78c-4561-98ef-16475580a79e": {
    name: "Vườn Quốc Gia Cát Bà (Cat Ba National Park)",
    city: "Hải Phòng",
    address: "Trân Châu, Cát Hải, Hải Phòng",
    lat: 20.8015,
    lng: 106.9985,
    type: "attraction",
    price: "80.000đ / người lớn",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop&q=80",
  },
  "a7d14bf4-228f-4d26-aeb5-8a86581fa854": {
    name: "Động Thiên Long Cát Bà (Thien Long Cave)",
    city: "Hải Phòng",
    address: "Phù Long, Cát Hải, Hải Phòng",
    lat: 20.8425,
    lng: 106.9455,
    type: "attraction",
    price: "40.000đ / người",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80",
  },
  "81329788-1d23-4bd3-8054-04f3c4e12ee4": {
    name: "Hang Quân Y Cát Bà (Hospital Cave)",
    city: "Hải Phòng",
    address: "Trân Châu, Cát Hải, Hải Phòng",
    lat: 20.7815,
    lng: 106.9955,
    type: "attraction",
    price: "40.000đ / người",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1000&auto=format&fit=crop&q=80",
  },
  "e30eba33-a90c-4410-8b0a-f22c0ab0df94": {
    name: "Đảo Khỉ Cát Dứa (Monkey Island Cat Ba)",
    city: "Hải Phòng",
    address: "Vịnh Lan Hạ, Cát Hải, Hải Phòng",
    lat: 20.7185,
    lng: 107.0725,
    type: "attraction",
    price: "80.000đ / người",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "71bad641-9c84-42d6-8a3d-6c4685deb73b": {
    name: "Leo Núi Cát Bà (Cat Ba Climbing)",
    city: "Hải Phòng",
    address: "Vịnh Lan Hạ & Thung lũng Bến Bèo, Cát Bà, Hải Phòng",
    lat: 20.7255,
    lng: 107.0515,
    type: "attraction",
    price: "500.000đ - 1.200.000đ (tour leo núi)",
    image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?w=1000&auto=format&fit=crop&q=80",
  },
  "912a0fde-cc4f-4389-8580-ff592050a0ac": {
    name: "Kỳ Quan Thiên Nhiên Vịnh Hạ Long (Halong Bay)",
    city: "Quảng Ninh",
    address: "TP. Hạ Long, Quảng Ninh",
    lat: 20.9101,
    lng: 107.1839,
    type: "attraction",
    price: "290.000đ (vé tham quan theo tuyến)",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
  "4d56ad69-ae3c-4fd5-846b-c042b2bd4a68": {
    name: "Vịnh Bái Tử Long (Bai Tu Long Bay)",
    city: "Quảng Ninh",
    address: "Vân Đồn & Cẩm Phả, Quảng Ninh",
    lat: 21.05,
    lng: 107.4167,
    type: "attraction",
    price: "250.000đ / tuyến",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "809cd108-ddc2-41c5-9820-093db745bfab": {
    name: "Bãi Tắm Bãi Cháy (Bai Chay Beach)",
    city: "Quảng Ninh",
    address: "Bãi Cháy, TP. Hạ Long, Quảng Ninh",
    lat: 20.9585,
    lng: 107.0425,
    type: "attraction",
    price: "Miễn phí",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "724397a8-cc27-4702-867b-a59b4a98a3bc": {
    name: "Đảo Cô Tô (Co To Island)",
    city: "Quảng Ninh",
    address: "Huyện đảo Cô Tô, Quảng Ninh",
    lat: 20.9855,
    lng: 107.7655,
    type: "attraction",
    price: "250.000đ (vé tàu cao tốc)",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop&q=80",
  },
  "43cccf70-6344-415b-851d-1cd4b7d8053d": {
    name: "Bảo Tàng Quảng Ninh (Quang Ninh Museum)",
    city: "Quảng Ninh",
    address: "Trần Quốc Nghiễn, Hồng Gai, TP. Hạ Long, Quảng Ninh",
    lat: 20.9515,
    lng: 107.0945,
    type: "attraction",
    price: "40.000đ / người lớn",
    image: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1000&auto=format&fit=crop&q=80",
  },
  "825ff5bb-1a1f-48bc-b77e-81ecd53d04ae": {
    name: "Hòn Trống Mái - Hòn Gà Chọi (Hon Ga Choi Island)",
    city: "Quảng Ninh",
    address: "Vịnh Hạ Long, TP. Hạ Long, Quảng Ninh",
    lat: 20.8985,
    lng: 107.0855,
    type: "attraction",
    price: "Bao gồm trong vé tuyến Vịnh Hạ Long",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
  },
};

export async function seedLocationsAndReviews() {
  console.log("🚀 Starting Locations & Reviews seeding...");
  const jsonPath = path.resolve(
    "D:/Workspace/projects/recommender_project/reviews_data.json"
  );

  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Cannot find file at ${jsonPath}`);
  }

  let rawText = fs.readFileSync(jsonPath, "utf-8");
  if (rawText.charCodeAt(0) === 0xfeff) {
    rawText = rawText.slice(1);
  }
  const locations: RawLocation[] = JSON.parse(rawText);

  console.log(`📦 Loaded ${locations.length} locations from reviews_data.json.`);

  let totalInsertedLocations = 0;
  let totalInsertedReviews = 0;

  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i];
    const locId = loc.id; // PRESERVE EXACT ID!

    const enrichment = ENRICHMENT_MAP[locId] || {
      name: loc.locationName || `Địa điểm ${i + 1}`,
      city: "Hà Nội",
      address: "Việt Nam",
      lat: 21.0285,
      lng: 105.8542,
      type: loc.locationType || "attraction",
      price: "Miễn phí",
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80",
      gallery: [],
    };

    const finalName = enrichment.name;
    const finalCity = enrichment.city;
    const finalAddress = enrichment.address;
    const finalLat = enrichment.lat;
    const finalLng = enrichment.lng;
    const finalType = loc.locationType || enrichment.type || "attraction";
    const finalPrice = enrichment.price;
    const finalImage = enrichment.image;
    const finalGallery = JSON.stringify(enrichment.gallery || [enrichment.image]);

    // Calculate rating and count from reviews
    const reviews = loc.reviews || [];
    let ratingSum = 0;
    let validRatings = 0;

    for (const r of reviews) {
      const num = Number(r.rating);
      if (!isNaN(num) && num > 0) {
        ratingSum += num;
        validRatings++;
      }
    }

    const reviewCount = reviews.length;
    const ratingAvg = validRatings > 0 ? Number((ratingSum / validRatings).toFixed(1)) : 4.5;

    // Insert or update location
    await db.execute({
      sql: `
        INSERT INTO locations (
          id, name, original_name, url, description, location_type,
          open_hours, close_hours, address, city, latitude, longitude,
          image_url, gallery, ticket_price, status, rating_avg, review_count, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, datetime('now'))
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          address = excluded.address,
          city = excluded.city,
          latitude = excluded.latitude,
          longitude = excluded.longitude,
          image_url = excluded.image_url,
          gallery = excluded.gallery,
          ticket_price = excluded.ticket_price,
          rating_avg = excluded.rating_avg,
          review_count = excluded.review_count,
          updated_at = datetime('now');
      `,
      args: [
        locId,
        finalName,
        loc.locationName || null,
        loc.url || null,
        loc.locationDesc || `Điểm đến nổi tiếng tại ${finalCity}, thu hút đông đảo du khách trong nước và quốc tế.`,
        finalType,
        loc.openHours || "08:00",
        loc.closeHours || "18:00",
        finalAddress,
        finalCity,
        finalLat,
        finalLng,
        finalImage,
        finalGallery,
        finalPrice,
        ratingAvg,
        reviewCount,
      ],
    });

    totalInsertedLocations++;

    // Seed top reviews for this location (up to 40 reviews per location to keep fast & responsive, preserving review ID!)
    const reviewsToInsert = reviews.slice(0, 40);
    if (reviewsToInsert.length > 0) {
      const statements = reviewsToInsert.map((r, rIdx) => {
        // PRESERVE EXACT REVIEW ID IF EXISTS, otherwise fallback to deterministic ID
        const reviewId = r.id || `${locId}_rev_${rIdx}`;
        const rating = Number(r.rating) || 5;
        return {
          sql: `
            INSERT INTO location_reviews (
              id, location_id, author, country, contributions, group_type,
              rating, date, title, content
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO NOTHING;
          `,
          args: [
            reviewId,
            locId,
            r.author || "Khách du lịch",
            r.country || "Việt Nam",
            r.contributions || "1",
            r.groupType || "Du lịch tự do",
            rating,
            r.date || "2026-10-01",
            r.title || "Trải nghiệm tuyệt vời",
            r.content || "",
          ],
        };
      });

      await db.batch(statements);
      totalInsertedReviews += reviewsToInsert.length;
    }

    if ((i + 1) % 10 === 0 || i === locations.length - 1) {
      console.log(`[${i + 1}/${locations.length}] Seeded locations & reviews...`);
    }
  }

  console.log(`✅ Finished seeding! Total locations: ${totalInsertedLocations}, Seeded reviews: ${totalInsertedReviews}`);
}

// Direct execution support
if (process.argv[1]?.includes("seed-locations")) {
  seedLocationsAndReviews()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Seeding failed:", err);
      process.exit(1);
    });
}
