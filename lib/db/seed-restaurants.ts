import fs from "fs";
import path from "path";
import { db } from "./index";

interface RawReview {
  id?: string;
  author?: string;
  country?: string;
  contributions?: string;
  groupType?: string;
  rating?: string | number;
  date?: string;
  title?: string;
  content?: string;
}

interface RawRestaurant {
  id: string;
  url?: string;
  locationName?: string;
  locationDesc?: string;
  openHours?: string;
  closeHours?: string;
  reviews?: RawReview[];
}

interface DistrictInfo {
  name: string;
  city: string;
  district: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

// Rich curated restaurant details with photos, coordinates, price ranges, and descriptions
const RESTAURANT_METADATA: Record<
  string,
  {
    name: string;
    city: string;
    district: string;
    address: string;
    lat: number;
    lng: number;
    price: string;
    openHours: string;
    closeHours: string;
    description: string;
    image: string;
    gallery: string[];
  }
> = {
  "93f6501d-e798-4f23-8f89-141ba39989a7": {
    name: "Phở Thìn (Lò Đúc)",
    city: "Hà Nội",
    district: "Hai Bà Trưng",
    address: "13 Lò Đúc, Phạm Đình Hổ, Hai Bà Trưng, Hà Nội",
    lat: 21.0189,
    lng: 105.8576,
    price: "70.000đ - 100.000đ",
    openHours: "06:00",
    closeHours: "20:30",
    description: "Quán phở bò tái lăn trứ danh Hà Nội với thịt bò xào lăn thơm phức cùng hành lá ngập bát và nước dùng béo ngậy đặc trưng.",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1576577445504-6af96477db52?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "8bbb53d7-1a83-4185-a83a-8550099df8ea": {
    name: "Phở Gia Truyền (Bát Đàn)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "49 Bát Đàn, Cửa Đông, Hoàn Kiếm, Hà Nội",
    lat: 21.0343,
    lng: 105.8475,
    price: "60.000đ - 85.000đ",
    openHours: "06:00",
    closeHours: "20:30",
    description: "Hàng phở gia truyền lâu đời nổi tiếng với cảnh xếp hàng văn minh, nước dùng trong veo ngọt thanh tự nhiên và thịt bò tươi ngon mềm ngọt.",
    image: "https://images.unsplash.com/photo-1576577445504-6af96477db52?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1576577445504-6af96477db52?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "a2568702-5c51-4a97-88b8-c81eaab6e2ca": {
    name: "Bún bò Huế O Xuân",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "5D Quang Trung, Tràng Tiền, Hoàn Kiếm, Hà Nội",
    lat: 21.0232,
    lng: 105.8512,
    price: "50.000đ - 80.000đ",
    openHours: "07:00",
    closeHours: "21:30",
    description: "Địa chỉ ẩm thực miền Trung trứ danh giữa lòng Hà Nội với bún bò Huế đậm đà thơm mùi sả mắm ruốc cùng nem lụi nướng than hoa thơm nức mũi.",
    image: "https://images.unsplash.com/photo-1594998893017-36147cbcae05?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1594998893017-36147cbcae05?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "1aad9f60-0d7e-454d-b07d-c3aa7f1a1b39": {
    name: "Bún bò Nam Bộ Bách Phương",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "67 Hàng Điếu, Cửa Đông, Hoàn Kiếm, Hà Nội",
    lat: 21.0336,
    lng: 105.8468,
    price: "65.000đ - 90.000đ",
    openHours: "07:30",
    closeHours: "22:30",
    description: "Quán bún bò trộn Nam Bộ trứ danh với thịt bò mềm xào chín tới, lạc rang giòn rụm, hành phi thơm lừng cùng nước mắm chua ngọt thanh vị.",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "77660f39-b00f-49ff-a463-9fb8227b1bb5": {
    name: "Noodle & Roll",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "39C Lý Quốc Sư, Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0298,
    lng: 105.8493,
    price: "80.000đ - 150.000đ",
    openHours: "09:30",
    closeHours: "22:00",
    description: "Không gian ẩm thực ấm cúng chuyên các món cuốn Việt Nam: phở cuốn, gỏi cuốn tôm thịt, nem rán giòn tan kết hợp nước chấm gia truyền độc đáo.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "e72c5a81-9b9f-4c66-af2b-3696f944c934": {
    name: "Bún Chả Ta",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "21 Nguyễn Hữu Huân, Hàng Bạc, Hoàn Kiếm, Hà Nội",
    lat: 21.0337,
    lng: 105.8541,
    price: "80.000đ - 120.000đ",
    openHours: "08:00",
    closeHours: "22:00",
    description: "Quán bún chả truyền thống chuẩn vị Bắc với chả viên nướng xém cạnh, chả miếng thơm đượm than hoa và nem cua bể giòn rụm nhiều thịt.",
    image: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1559847844-5315695dadae?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "75393e20-4c3a-46cc-b894-0c39eb3a8b89": {
    name: "Bún chả Hương Liên (Bún chả Obama)",
    city: "Hà Nội",
    district: "Hai Bà Trưng",
    address: "24 Lê Văn Hưu, Phan Chu Trinh, Hai Bà Trưng, Hà Nội",
    lat: 21.0182,
    lng: 105.8546,
    price: "60.000đ - 90.000đ",
    openHours: "08:00",
    closeHours: "20:30",
    description: "Nơi cựu Tổng thống Mỹ Barack Obama và đầu bếp Anthony Bourdain từng thưởng thức bữa tối bún chả bia Hà Nội huyền thoại.",
    image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "2f4f9bec-b9f3-4e16-aedd-af77a30113ef": {
    name: "Mộc Vietnamese Restaurant (Vegetarian)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "2A Lý Thái Tổ, Hoàn Kiếm, Hà Nội",
    lat: 21.0267,
    lng: 105.8569,
    price: "100.000đ - 250.000đ",
    openHours: "10:00",
    closeHours: "22:00",
    description: "Nhà hàng ẩm thực chay thanh tịnh với phong cách mộc mạc, chế biến từ rau củ quả hữu cơ tươi sạch và nấm thượng hạng.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "c7562735-6d6f-4124-a583-b6562dde9ab2": {
    name: "Gánh Hà Nội Restaurant",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "15 Chả Cá, Hàng Đào, Hoàn Kiếm, Hà Nội",
    lat: 21.0354,
    lng: 105.8496,
    price: "150.000đ - 300.000đ",
    openHours: "10:30",
    closeHours: "21:30",
    description: "Nhà hàng mang phong vị ẩm thực cổ truyền phố cổ, nổi tiếng với các món chả cá Lã Vọng, nem ốc và mâm cơm gia đình ấm áp.",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "590f5fa7-ef4e-49d4-a78b-81e249108fb0": {
    name: "Cỏ Vietnamese Restaurant (Vegan)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "11B Báo Khánh, Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0315,
    lng: 105.8509,
    price: "90.000đ - 180.000đ",
    openHours: "10:00",
    closeHours: "21:30",
    description: "Không gian thuần chay thanh bình ngay sát Hồ Hoàn Kiếm, phục vụ cơm tấm chay, lẩu nấm và các món súp bổ dưỡng thanh lành.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "f5fa49f2-9cb1-4fb1-96cd-1c7623788634": {
    name: "Mẹt Vietnamese Restaurant (Vegan)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "29 Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0305,
    lng: 105.8501,
    price: "85.000đ - 160.000đ",
    openHours: "10:00",
    closeHours: "22:00",
    description: "Chuỗi nhà hàng mẹt chay sáng tạo, bài trí đẹp mắt trên mẹt tre truyền thống với đầy đủ hương vị chua, cay, mặn, ngọt hài hòa.",
    image: "https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "9c0e4952-3b4f-4f2b-a5c2-45bf06d01180": {
    name: "Bánh Mì 1 Bon Mì",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "1 Bon Mì, Hàng Buồm, Hoàn Kiếm, Hà Nội",
    lat: 21.0361,
    lng: 105.8523,
    price: "35.000đ - 65.000đ",
    openHours: "06:30",
    closeHours: "23:00",
    description: "Tiệm bánh mì giòn tan trứ danh với nhân pate thơm béo, xá xíu, chả lụa và đồ chua giòn ngọt chuẩn vị ẩm thực đường phố Hà Nội.",
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "d0b857df-4893-49a1-a9c6-9aa0ee793e7d": {
    name: "Hanoi Ơi Kitchen",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "17 Nhà Thờ, Hàng Trống, Hoàn Kiếm, Hà Nội",
    lat: 21.0287,
    lng: 105.8489,
    price: "120.000đ - 250.000đ",
    openHours: "10:00",
    closeHours: "22:30",
    description: "Không gian ẩm thực hoài niệm nhìn ra Nhà thờ Lớn, chuyên các món mâm cơm gia đình Việt Nam ấm cúng và các món xào, kho đậm vị.",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "efcd4d77-88cc-4025-803b-1d842ae64cdd": {
    name: "Hanoi Food Culture",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "60 Ngõ Phất Lộc, Hàng Buồm, Hoàn Kiếm, Hà Nội",
    lat: 21.0348,
    lng: 105.8537,
    price: "90.000đ - 180.000đ",
    openHours: "09:00",
    closeHours: "21:30",
    description: "Nằm trong con ngõ ẩm thực Phất Lộc huyền thoại, giới thiệu tinh hoa ẩm thực đường phố và hương vị ẩm thực dân dã miền Bắc.",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "71a46aa7-ed38-4e75-97df-433c3f134864": {
    name: "Buffet Sen Tây Hồ",
    city: "Hà Nội",
    district: "Tây Hồ",
    address: "614 Lạc Long Quân, Nhật Tân, Tây Hồ, Hà Nội",
    lat: 21.0743,
    lng: 105.8192,
    price: "350.000đ - 450.000đ",
    openHours: "11:00",
    closeHours: "22:00",
    description: "Đại tiệc buffet ẩm thực lớn nhất miền Bắc bên bờ Hồ Tây với hơn 150 món ăn hội tụ tinh hoa 3 miền Bắc - Trung - Nam và hải sản tươi sống.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "bc2d3ede-dbc2-4740-8c55-dacdfdb1d133": {
    name: "Railway Cafe (Phố Đường Tàu)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "Đường Tàu Trần Phú, Cửa Đông, Hoàn Kiếm, Hà Nội",
    lat: 21.0312,
    lng: 105.8436,
    price: "40.000đ - 70.000đ",
    openHours: "08:00",
    closeHours: "23:00",
    description: "Điểm dừng chân độc nhất vô nhị để thưởng thức cà phê trứng nóng, ngắm không gian phố đường tàu và tận hưởng nhịp sống Hà Nội xưa.",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "2e13acef-40f9-48dd-a0fc-51ecf50f7ab4": {
    name: "Hanoi Coffee Culture (Cà phê trứng)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "45 Nguyễn Hữu Huân, Hàng Bạc, Hoàn Kiếm, Hà Nội",
    lat: 21.0345,
    lng: 105.8548,
    price: "45.000đ - 75.000đ",
    openHours: "07:00",
    closeHours: "22:30",
    description: "Thánh địa cà phê trứng trên con phố Nguyễn Hữu Huân, lớp kem trứng đánh bông mịn sánh quyện cùng cà phê phin đậm đặc thơm nồng.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "52500f0b-0dcc-4a4c-a971-710a9c258ef7": {
    name: "Bánh cuốn Gia Truyền (Thanh Vân)",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "12-14 Hàng Gà, Hàng Bồ, Hoàn Kiếm, Hà Nội",
    lat: 21.0348,
    lng: 105.8479,
    price: "45.000đ - 70.000đ",
    openHours: "06:30",
    closeHours: "21:00",
    description: "Bánh cuốn tráng tay nóng hổi với lớp vỏ mỏng mướt, nhân thịt băm mộc nhĩ giòn ngọt, ăn kèm chả quế và ruốc tôm thơm nức.",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "e7a40f17-1e56-4d6d-b3cb-54b976e7f9fa": {
    name: "Bánh cuốn Kỳ Đồng",
    city: "Hà Nội",
    district: "Hoàn Kiếm",
    address: "11 Tống Duy Tân, Hàng Bông, Hoàn Kiếm, Hà Nội",
    lat: 21.0309,
    lng: 105.8443,
    price: "40.000đ - 65.000đ",
    openHours: "06:00",
    closeHours: "23:00",
    description: "Nằm trên phố ẩm thực Tống Duy Tân đêm sôi động, phục vụ bánh cuốn nóng hổi, chả nướng thơm lừng và nước mắm cà cuống đặc sắc.",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "2f4121f5-eb6b-4ceb-9947-33d3c14ddbc2": {
    name: "Gạo Restaurant (Ninh Bình)",
    city: "Ninh Bình",
    district: "Tam Cốc - Hoa Lư",
    address: "Ninh Thắng, Hoa Lư, Ninh Bình",
    lat: 20.2248,
    lng: 105.9324,
    price: "150.000đ - 300.000đ",
    openHours: "10:00",
    closeHours: "21:30",
    description: "Nhà hàng ẩm thực cao cấp giữa cánh đồng Tam Cốc, chuyên đặc sản thịt dê núi tái chanh, cơm cháy sốt tim cật và các món đồng quê.",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "99948fd8-ada4-4454-8772-155bc33cc7cc": {
    name: "Forest Sunset Bar & Restaurant (Ninh Bình)",
    city: "Ninh Bình",
    district: "Tam Cốc - Hoa Lư",
    address: "Ninh Hải, Tam Cốc, Hoa Lư, Ninh Bình",
    lat: 20.2185,
    lng: 105.9389,
    price: "120.000đ - 250.000đ",
    openHours: "15:00",
    closeHours: "23:00",
    description: "Điểm ngắm hoàng hôn Tam Cốc đẹp mê hồn với đồ uống mocktail, thịt nướng than hoa và không gian núi non hùng vĩ thư thái.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "56f1df7d-b1ce-42ea-a6b8-b1e38926f4c4": {
    name: "Heo Say Xỉn Ninh Bình",
    city: "Ninh Bình",
    district: "Tam Cốc - Hoa Lư",
    address: "Đội 2 Tam Cốc, Ninh Hải, Hoa Lư, Ninh Bình",
    lat: 20.2212,
    lng: 105.9351,
    price: "120.000đ - 220.000đ",
    openHours: "10:30",
    closeHours: "22:00",
    description: "Quán ăn dân dã nức tiếng với heo mường nướng mẹt, lợn quay giòn bì và rượu ngô men lá thơm nồng nàn đậm chất Tây Bắc.",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "3d268a7f-ca7d-43d3-a225-b3742af71c5f": {
    name: "Chookie's Beer Garden (Ninh Bình)",
    city: "Ninh Bình",
    district: "Tam Cốc - Hoa Lư",
    address: "17 Lương Văn Tụy / Tam Cốc, Ninh Hải, Hoa Lư, Ninh Bình",
    lat: 20.2235,
    lng: 105.9332,
    price: "80.000đ - 200.000đ",
    openHours: "09:00",
    closeHours: "23:00",
    description: "Vườn bia và ẩm thực giao thoa Việt - Âu sôi động, nơi gặp gỡ giao lưu của du khách quốc tế và bạn bè với bia thủ công mát lạnh.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    ],
  },
  "cce17041-04d8-4294-8417-fb89b33bda9d": {
    name: "Tam Cốc Délices Restaurant",
    city: "Ninh Bình",
    district: "Tam Cốc - Hoa Lư",
    address: "Bến thuyền Tam Cốc, Ninh Hải, Hoa Lư, Ninh Bình",
    lat: 20.2198,
    lng: 105.9376,
    price: "100.000đ - 250.000đ",
    openHours: "09:00",
    closeHours: "21:30",
    description: "Nhà hàng ven sông ngay sát bến thuyền Tam Cốc, phục vụ các món ăn truyền thống gia đình và đặc sản cá lăng nướng thơm ngọt.",
    image: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=1000&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1559847844-5315695dadae?w=1000&auto=format&fit=crop&q=80",
    ],
  },
};

export async function seedRestaurants() {
  console.log("🍜 Starting Restaurants & Food Reviews Seeding...");

  const resJsonPath = "D:/Workspace/projects/recommender_project/reviews_res_data.json";
  const districtsJsonPath = "D:/Workspace/projects/recommender_project/restaurant_districts.json";

  if (!fs.existsSync(resJsonPath)) {
    throw new Error(`Cannot find file at ${resJsonPath}`);
  }

  const rawResData: RawRestaurant[] = JSON.parse(fs.readFileSync(resJsonPath, "utf-8"));
  let rawDistricts: Record<string, DistrictInfo> = {};
  if (fs.existsSync(districtsJsonPath)) {
    rawDistricts = JSON.parse(fs.readFileSync(districtsJsonPath, "utf-8"));
  }

  console.log(`📦 Loaded ${rawResData.length} restaurants from reviews_res_data.json`);

  let totalInsertedRestaurants = 0;
  let totalInsertedReviews = 0;

  for (let i = 0; i < rawResData.length; i++) {
    const res = rawResData[i];
    const locId = res.id;

    // Only process restaurants that have metadata or are in restaurant_districts
    const distInfo = rawDistricts[locId];
    const baseMeta = RESTAURANT_METADATA[locId] || (distInfo ? {
      name: distInfo.name,
      city: distInfo.city === "Hanoi" ? "Hà Nội" : distInfo.city === "Ninh Binh" ? "Ninh Bình" : distInfo.city,
      district: distInfo.district,
      address: distInfo.address,
      lat: distInfo.latitude ?? 21.0285,
      lng: distInfo.longitude ?? 105.8542,
      price: "60.000đ - 120.000đ",
      openHours: "08:00",
      closeHours: "22:00",
      description: `Quán ăn ẩm thực Việt Nam nổi tiếng tại ${distInfo.address}.`,
      image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80",
      gallery: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80"],
    } : null);

    if (!baseMeta) {
      continue;
    }

    const meta = {
      ...baseMeta,
      address: distInfo?.address || baseMeta.address,
      lat: distInfo?.latitude ?? baseMeta.lat,
      lng: distInfo?.longitude ?? baseMeta.lng,
    };

    // Calculate rating and count from reviews
    const reviews = res.reviews || [];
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
    const ratingAvg = validRatings > 0 ? Number((ratingSum / validRatings).toFixed(1)) : 4.6;

    // Upsert into locations table
    await db.execute({
      sql: `
        INSERT INTO locations (
          id, name, original_name, url, description, location_type,
          open_hours, close_hours, address, city, latitude, longitude,
          image_url, gallery, ticket_price, rating_avg, review_count,
          status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          description = excluded.description,
          location_type = 'restaurant',
          open_hours = excluded.open_hours,
          close_hours = excluded.close_hours,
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
        meta.name,
        res.locationName || meta.name,
        res.url || null,
        meta.description,
        "restaurant",
        meta.openHours,
        meta.closeHours,
        meta.address,
        meta.city,
        meta.lat,
        meta.lng,
        meta.image,
        JSON.stringify(meta.gallery),
        meta.price,
        ratingAvg,
        reviewCount,
      ],
    });

    totalInsertedRestaurants++;

    // Seed up to 30 top reviews per restaurant
    const reviewsToInsert = reviews.slice(0, 30);
    if (reviewsToInsert.length > 0) {
      const statements = reviewsToInsert.map((r, rIdx) => {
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
            r.author || "Thực khách sành ăn",
            r.country || "Việt Nam",
            r.contributions || "1",
            r.groupType || "Khám phá ẩm thực",
            rating,
            r.date || "2026-10-15",
            r.title || "Món ăn ngon và phục vụ chu đáo",
            r.content || "",
          ],
        };
      });

      await db.batch(statements);
      totalInsertedReviews += reviewsToInsert.length;
    }
  }

  console.log(`✅ Finished seeding restaurants! Inserted/Updated: ${totalInsertedRestaurants} restaurants, ${totalInsertedReviews} reviews.`);
}

if (process.argv[1]?.includes("seed-restaurants")) {
  seedRestaurants()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Restaurant seeding failed:", err);
      process.exit(1);
    });
}
