import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// KẾT NỐI DOCKER MONGO
mongoose.connect('mongodb://127.0.0.1:27017/TreeShop', { family: 4 })
  .then(() => console.log('👉 ĐÃ KẾT NỐI THÀNH CÔNG TỚI DOCKER MONGO!'))
  .catch(err => console.error('❌ Lỗi kết nối database:', err.message));

// SCHEMA ĐỒNG BỘ CHUẨN THEO EJS CỦA BỒ
const treeSchema = new mongoose.Schema({
  treename: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' }
}, { collection: 'TreeCollection' });

const Tree = mongoose.model('Tree', treeSchema);

// 1. TRANG CHỦ
app.get('/', async (req, res) => {
  try {
    const trees = await Tree.find({});
    res.render('index', { trees, error: null, success: null, editTree: null });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 2. THÊM MỚI
app.post('/add', async (req, res) => {
  const { treename, description, image } = req.body;

  if (!treename || !treename.trim() || !description || !description.trim()) {
    try {
      const trees = await Tree.find({});
      return res.render('index', { 
        trees, 
        error: 'Vui lòng điền đầy đủ thông tin Tree Name và Description!', 
        editTree: null,
        oldData: req.body 
      });
    } catch (err) {
      return res.status(500).send(err.message);
    }
  }

  try {
    const newTree = new Tree({ treename: treename.trim(), description: description.trim(), image: image.trim() });
    await newTree.save();
    res.redirect('/');
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 3. ĐƯA DATA LÊN FORM ĐỂ SỬA
app.get('/edit/:id', async (req, res) => {
  try {
    const trees = await Tree.find({});
    const treeToEdit = await Tree.findById(req.params.id);
    res.render('index', { trees, error: null, success: null, editTree: treeToEdit });
  } catch (err) {
    res.redirect('/');
  }
});

// 4. LƯU DỮ LIỆU CẬP NHẬT
app.post('/update/:id', async (req, res) => {
  const { treename, description, image } = req.body;
  try {
    await Tree.findByIdAndUpdate(req.params.id, {
      treename: treename.trim(),
      description: description.trim(),
      image: image.trim()
    });
    res.redirect('/');
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 5. XÓA CÂY
app.all('/delete/:id', async (req, res) => {
  try {
    await Tree.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/about', (req, res) => { res.render('about'); });

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
