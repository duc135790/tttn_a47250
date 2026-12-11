// backend/seedBulkProducts.js
// Thêm ~200 sản phẩm giày mẫu CÓ ẢNH vào database hiện tại.
// KHÔNG xóa dữ liệu cũ. Chạy lại nhiều lần vẫn an toàn: mã BULK-xxxx đã có thì bỏ qua.
//
// Lệnh:  node backend/seedBulkProducts.js            (hoặc: npm run seed:bulk)
//        node backend/seedBulkProducts.js --count=120
//        node backend/seedBulkProducts.js --dry       (chỉ kiểm tra dữ liệu, không ghi DB)
//        node backend/seedBulkProducts.js --update-images   (đổi ảnh cho sản phẩm BULK- đã có)
//
// ẢNH: bỏ ảnh .jpg/.png/.webp (tên gì cũng được) vào frontend/public/products/.
// Script gán lần lượt cho các sản phẩm, ít ảnh hơn sản phẩm thì lặp lại từ đầu.
// Thư mục trống hoặc chưa có thì dùng ảnh placeholder.
import dotenv from 'dotenv';
import path from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { mongoConnectionOptions } from './config/mongoOptions.js';
import Product from './models/productModel.js';
import { applyVariantSummary } from './utils/productVariants.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(directory, '.env'), quiet: true });

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const UPDATE_IMAGES = args.includes('--update-images');
const COUNT = Number(args.find((arg) => arg.startsWith('--count='))?.split('=')[1]) || 200;

// ---------- Dữ liệu gốc ----------
// category phải nằm trong: Sneaker, Giày chạy bộ, Giày da, Sandal, Giày thể thao, Giày cao gót
const MODELS = [
  // Sneaker
  ['Nike', 'Air Force 1 Low', 'Sneaker', 2929000], ['Nike', 'Dunk Low', 'Sneaker', 3239000],
  ['Nike', 'Air Max 90', 'Sneaker', 3969000], ['Adidas', 'Samba OG', 'Sneaker', 2500000],
  ['Adidas', 'Gazelle', 'Sneaker', 2600000], ['Adidas', 'Stan Smith', 'Sneaker', 2400000],
  ['Adidas', 'Superstar', 'Sneaker', 2300000], ['Converse', 'Chuck Taylor All Star', 'Sneaker', 1450000],
  ['Converse', 'Chuck 70', 'Sneaker', 1950000], ['Vans', 'Old Skool', 'Sneaker', 1750000],
  ['Vans', 'Sk8-Hi', 'Sneaker', 1950000], ['New Balance', '550', 'Sneaker', 3200000],
  ['New Balance', '574', 'Sneaker', 2400000],
  // Giày chạy bộ
  ['Nike', 'Pegasus 41', 'Giày chạy bộ', 3829000], ['Nike', 'Vomero 17', 'Giày chạy bộ', 4409000],
  ['Nike', 'Invincible 3', 'Giày chạy bộ', 4909000], ['Adidas', 'Ultraboost Light', 'Giày chạy bộ', 4500000],
  ['Adidas', 'Adizero SL', 'Giày chạy bộ', 3200000], ['Adidas', 'Supernova Rise', 'Giày chạy bộ', 3500000],
  ['ASICS', 'Gel-Nimbus 26', 'Giày chạy bộ', 4800000], ['ASICS', 'Gel-Kayano 31', 'Giày chạy bộ', 4600000],
  ['New Balance', 'Fresh Foam 1080', 'Giày chạy bộ', 4200000], ['Brooks', 'Ghost 16', 'Giày chạy bộ', 3900000],
  ['Hoka', 'Clifton 9', 'Giày chạy bộ', 3800000], ['Puma', 'Velocity Nitro 3', 'Giày chạy bộ', 3300000],
  // Giày da
  ['Vascara', 'Oxford Công Sở', 'Giày da', 1290000], ['Bitis', 'Loafer Da Bò', 'Giày da', 990000],
  ['Pierre Cardin', 'Derby Da Bò', 'Giày da', 1590000], ['Vascara', 'Monk Strap Da', 'Giày da', 1490000],
  ['Bitis', 'Penny Loafer', 'Giày da', 1050000], ['Clarks', 'Chelsea Boot Da', 'Giày da', 2790000],
  // Sandal
  ['Bitis', 'Hunter Sandal Quai Ngang', 'Sandal', 350000], ['Teva', 'Hurricane XLT2', 'Sandal', 1450000],
  ['Birkenstock', 'Arizona', 'Sandal', 2290000], ['Crocs', 'Classic Clog', 'Sandal', 1090000],
  ['Adidas', 'Adilette Shower', 'Sandal', 650000], ['Nike', 'Victori One Slide', 'Sandal', 750000],
  // Giày thể thao
  ['Puma', 'Suede Classic', 'Giày thể thao', 2400000], ['Puma', 'RS-X', 'Giày thể thao', 2900000],
  ['Nike', 'Mercurial Vapor Sân Cỏ Nhân Tạo', 'Giày thể thao', 1850000], ['Nike', 'Phantom GX Academy', 'Giày thể thao', 2100000],
  ['Adidas', 'Predator League', 'Giày thể thao', 2200000], ['Adidas', 'Copa Pure', 'Giày thể thao', 1900000],
  ['Mizuno', 'Morelia Neo', 'Giày thể thao', 2700000], ['Nike', 'Court Vision Low', 'Giày thể thao', 2100000],
  // Giày cao gót
  ['Vascara', 'Cao Gót Mũi Nhọn 7cm', 'Giày cao gót', 690000], ['Juno', 'Sling Back Gót Thanh', 'Giày cao gót', 590000],
  ['Juno', 'Mary Jane Cao Gót', 'Giày cao gót', 650000], ['Vascara', 'Gót Vuông 5cm', 'Giày cao gót', 620000],
  ['Bitis', 'Cao Gót Quai Mảnh', 'Giày cao gót', 480000], ['Pedro', 'Cao Gót Mũi Vuông', 'Giày cao gót', 1290000],
];

// [tên màu, mã hex nền ảnh]
const COLORS = {
  'Trắng': 'F3F4F6', 'Đen': '1F2937', 'Xám': '9CA3AF', 'Xanh dương': '2563EB', 'Đỏ': 'DC2626',
  'Nâu': '78350F', 'Be': 'D6C3A5', 'Xanh rêu': '4D6B3A', 'Hồng': 'F472B6', 'Cam': 'EA580C',
  'Xanh navy': '1E3A8A', 'Vàng': 'EAB308', 'Kem': 'F3E9D2', 'Tím': '7C3AED',
};
const COLORS_BY_CATEGORY = {
  'Sneaker': ['Trắng', 'Đen', 'Xám', 'Xanh navy', 'Be', 'Đỏ'],
  'Giày chạy bộ': ['Đen', 'Xám', 'Xanh dương', 'Cam', 'Trắng', 'Vàng'],
  'Giày da': ['Đen', 'Nâu', 'Be', 'Xanh navy'],
  'Sandal': ['Đen', 'Xanh rêu', 'Be', 'Nâu', 'Xám'],
  'Giày thể thao': ['Đỏ', 'Cam', 'Xanh dương', 'Đen', 'Trắng', 'Vàng'],
  'Giày cao gót': ['Đen', 'Be', 'Hồng', 'Đỏ', 'Kem'],
};
const SIZES_BY_CATEGORY = {
  'Sneaker': [38, 39, 40, 41, 42, 43], 'Giày chạy bộ': [39, 40, 41, 42, 43, 44],
  'Giày da': [39, 40, 41, 42, 43], 'Sandal': [36, 37, 38, 39, 40, 41, 42],
  'Giày thể thao': [39, 40, 41, 42, 43, 44], 'Giày cao gót': [35, 36, 37, 38, 39],
};
const BLURB = {
  'Sneaker': 'Mẫu sneaker dễ phối đồ, đế êm, phù hợp đi học và đi chơi hằng ngày.',
  'Giày chạy bộ': 'Giày chạy bộ đệm êm, thoáng khí, hỗ trợ chạy đường dài và tập luyện hằng ngày.',
  'Giày da': 'Giày da kiểu dáng lịch sự, phù hợp đi làm và dự sự kiện.',
  'Sandal': 'Sandal nhẹ, quai chắc, đế chống trơn, hợp đi biển và dạo phố.',
  'Giày thể thao': 'Giày thể thao bám sân tốt, ôm chân, hỗ trợ di chuyển linh hoạt khi chơi thể thao.',
  'Giày cao gót': 'Giày cao gót thiết kế thanh lịch, form ôm chân, phù hợp đi làm và dự tiệc.',
};
const MATERIAL = {
  'Sneaker': 'Da tổng hợp và vải', 'Giày chạy bộ': 'Vải lưới thoáng khí', 'Giày da': 'Da bò',
  'Sandal': 'Cao su và vải dù', 'Giày thể thao': 'Da tổng hợp', 'Giày cao gót': 'Da tổng hợp',
};

// ---------- Tiện ích ----------
// Bộ sinh số ngẫu nhiên cố định (mulberry32) để mỗi lần chạy ra cùng một dữ liệu.
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const noAccent = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const textColorFor = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '1F2937' : 'FFFFFF';
};
// Ảnh minh họa: không cần file, luôn hiển thị khi có Internet. URL hợp lệ theo validProductImage (http/https, < 2000 ký tự).
const imageFor = (label, colorName) => {
  const bg = COLORS[colorName];
  const text = encodeURIComponent(noAccent(label)).replace(/%20/g, '+');
  return `https://placehold.co/600x600/${bg}/${textColorFor(bg)}/png?text=${text}`;
};

// Ảnh thật do bạn bỏ vào frontend/public/products (Vite phục vụ tại /products/...).
const IMAGE_DIRECTORY = path.join(directory, '..', 'frontend', 'public', 'products');
const localImages = existsSync(IMAGE_DIRECTORY)
  ? readdirSync(IMAGE_DIRECTORY).filter((file) => /\.(jpe?g|png|webp)$/i.test(file)).sort()
  : [];
const pickImage = (index, label, colorName) => localImages.length
  ? `/products/${encodeURIComponent(localImages[(index - 1) % localImages.length])}`
  : imageFor(label, colorName);

// ---------- Tạo danh sách sản phẩm ----------
const buildProducts = () => {
  const random = rng(20261208);
  const list = [];
  let colorRound = 0;
  while (list.length < COUNT) {
    for (const [modelIndex, [brand, model, category, price]] of MODELS.entries()) {
      if (list.length >= COUNT) break;
      const palette = COLORS_BY_CATEGORY[category];
      const color = palette[(modelIndex + colorRound) % palette.length];
      const index = list.length + 1;
      const name = `${brand} ${model} - ${color}`;
      const image = pickImage(index, `${brand} ${model}`, color);
      const variants = SIZES_BY_CATEGORY[category].map((size) => ({
        color, size, quantity: random() < 0.12 ? 0 : 3 + Math.floor(random() * 18),
      }));
      const discountPercent = [0, 0, 0, 5, 10, 15, 20][Math.floor(random() * 7)];
      const product = new Product({
        name, brand, category,
        description: `${brand} ${model} màu ${color.toLowerCase()}. ${BLURB[category]}`,
        price: Math.round(price * (0.95 + random() * 0.1) / 1000) * 1000,
        discountPercent,
        image, images: [image],
        material: MATERIAL[category], origin: 'Việt Nam', style: category,
        modelCode: `BULK-${String(index).padStart(4, '0')}`,
        gender: category === 'Giày cao gót' ? 'Nữ' : (modelIndex % 3 === 0 ? 'Nam' : 'Unisex'),
      });
      applyVariantSummary(product, variants); // tự tính countInStock, sizes, color
      list.push(product);
    }
    colorRound += 1;
  }
  return list;
};

// ---------- Chạy ----------
const run = async () => {
  const products = buildProducts();
  await Promise.all(products.map((product) => product.validate()));
  console.log(`Đã tạo và kiểm tra hợp lệ ${products.length} sản phẩm.`);
  if (DRY) {
    console.log('Chế độ --dry: không ghi database. Mẫu:', products[0].name, '|', products[0].image);
    return;
  }
  if (!process.env.MONGO_URI) throw new Error('Chưa cấu hình MONGO_URI trong backend/.env');
  await mongoose.connect(process.env.MONGO_URI, mongoConnectionOptions(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 }));
  console.log(localImages.length ? `Dùng ${localImages.length} ảnh trong frontend/public/products.` : 'Chưa có ảnh trong frontend/public/products, dùng ảnh placeholder.');
  if (UPDATE_IMAGES) {
    const result = await Product.bulkWrite(products.map((product) => ({
      updateOne: { filter: { modelCode: product.modelCode }, update: { $set: { image: product.image, images: [product.image] } } },
    })));
    console.log(`Đã cập nhật ảnh cho ${result.modifiedCount} sản phẩm.`);
    return;
  }
  const existing = new Set((await Product.find({ modelCode: /^BULK-/ }).select('modelCode').lean()).map((item) => item.modelCode));
  const fresh = products.filter((product) => !existing.has(product.modelCode));
  if (fresh.length) await Product.insertMany(fresh, { ordered: false });
  console.log(`Đã thêm ${fresh.length} sản phẩm mới, bỏ qua ${products.length - fresh.length} sản phẩm đã có.`);
};

try {
  await run();
} catch (error) {
  process.exitCode = 1;
  console.error('Không thêm được sản phẩm:', error.message);
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}