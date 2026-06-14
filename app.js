const express = require('express');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = 'russtech2026'; // сюда вставьте нужный пароль

// Настройки
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '50mb' }));
app.use(session({
  secret: 'rustech-super-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // для http (на Render обычно https, но secure ставим false)
}));

// Папка для данных
const dataDir = path.join(__dirname, 'data');
const contentFile = path.join(dataDir, 'content.json');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Загрузка или инициализация контента
let content = {};
function loadContent() {
  if (fs.existsSync(contentFile)) {
    content = JSON.parse(fs.readFileSync(contentFile, 'utf8'));
  } else {
    // Данные по умолчанию (содержание из задания)
    content = {
      logo: null, // base64 или путь, пока null
      mission: "Обеспечить каждого жителя России доступом к передовым технологиям по честным ценам. Мы создаём полный цикл: от материалов до готовых устройств.",
      whyLowPrices: "Сырьё — переработанный пластик (25 рублей за килограмм). Энергия — собственная солнечная генерация. Производство — полностью роботизированное (98% автоматизации). Никаких посредников, маркетологов, лишних менеджеров. Мы не платим дивиденды акционерам — мы вкладываем в технологии.",
      contactPhone: "8-800-РУСЬТЕХ",
      plants: [
        { name: "Завод №1 «Основа»", description: "Перерабатывает ПЭТ-отходы, синтезирует углеродные нанотрубки и графен, печатает кузова автомобилей и планеры самолётов. Мощность: 500 000 кузовов и 2 000 планеров в год. Особенность: безотходное производство, солнечная ферма 200 МВт.", image: null },
        { name: "Завод №2 «Кристалл»", description: "Выпускает процессоры и электронику. Мощность: 10 миллионов процессоров в год. Особенность: чистые комнаты ISO 1, не требует EUV-литографии.", image: null },
        { name: "Завод №3 «Терем»", description: "Финальная сборка автомобилей, автодомов, самолётов. Мощность: 1 автомобиль каждые 2 минуты. Особенность: «Тёмная фабрика» (lights-out manufacturing).", image: null }
      ],
      cars: [
        { id: "sputnik", name: "Спутник", price: "50 000", description: "Семиместный компактный вездеход. 4 мотор-колеса, запас хода 400 км, разгон 0-100 за 6,5 сек. Идеальный автомобиль для семьи и экспедиций.", image: null },
        { id: "strizh", name: "Стриж", price: "100 000", description: "Городской хэтчбек. Задний привод, запас хода 350 км, разгон 0-100 за 7,5 сек. Панорамная крыша, двери-ножницы (опция).", image: null },
        { id: "strizh-light", name: "Стриж Лайт", price: "50 000", description: "Микро-хэтчбек для города. 4 места, запас хода 250 км, разгон 0-100 за 8,0 сек. Помещается в любой гараж.", image: null },
        { id: "strizh-cross", name: "Стриж Кросс", price: "250 000", description: "Универсал повышенной проходимости. Полный привод, запас хода 450 км, разгон 0-100 за 6,0 сек. Встроенный пылесос, компрессор.", image: null },
        { id: "sokol", name: "Сокол", price: "500 000", description: "Спортивное купе. Полный привод, 340 л.с., разгон 0-100 за 2,8 сек, максималка 300 км/ч. Двери-крылья бабочки.", image: null },
        { id: "istok", name: "Исток", price: "600 000", description: "Минивэн-трансформер. 7-9 мест, запас хода 500 км. Все сиденья убираются в пол, режим «Офис на колёсах».", image: null },
        { id: "vityaz", name: "Витязь", price: "800 000", description: "Неубиваемый пикап. Грузоподъёмность 1,5 т, полный привод, запас хода 550 км. Розетка 380В, лебёдка.", image: null },
        { id: "shtorm", name: "Шторм", price: "150 000", description: "Семиместный суперкар. 1500 л.с., разгон до 100 за 2,0 сек, запас хода 800 км. Дизайн в стиле Lamborghini, сдвижные двери.", image: null },
        { id: "molniya", name: "Молния", price: "1 000 000", description: "Гиперкар. 3500 л.с., максималка 600 км/ч, разгон до 100 за 1,4 сек. Самый быстрый автомобиль в мире.", image: null }
      ],
      gallery: [] // дополнительные фото для галереи (объекты {imageBase64, caption})
    };
    saveContent();
  }
}
function saveContent() {
  fs.writeFileSync(contentFile, JSON.stringify(content, null, 2));
}
loadContent();

// Маршруты
app.get('/', (req, res) => {
  res.render('index', { content });
});

app.get('/admin-login', (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin');
  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>Вход для владельца</title><link rel="stylesheet" href="/css/style.css"><style>body{display:flex;justify-content:center;align-items:center;min-height:100vh;}.login-card{background:#111;padding:2rem;border-radius:1rem;max-width:400px;}</style></head>
    <body>
      <div class="login-card">
        <h2>Вход в панель управления</h2>
        <form method="POST" action="/admin-login">
          <input type="password" name="password" placeholder="Пароль" required style="width:100%;padding:0.8rem;margin:1rem 0;">
          <button type="submit" class="btn">Войти</button>
        </form>
      </div>
    </body>
    </html>
  `);
});

app.post('/admin-login', (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    res.redirect('/admin');
  } else {
    res.send('Неверный пароль. <a href="/admin-login">Попробовать снова</a>');
  }
});

app.get('/admin', (req, res) => {
  if (!req.session.isAdmin) return res.redirect('/admin-login');
  res.render('admin', { content });
});

app.post('/admin/update-text', (req, res) => {
  if (!req.session.isAdmin) return res.status(401).json({ error: 'Unauthorized' });
  const { field, value, plantIndex, carId } = req.body;
  if (field === 'mission') content.mission = value;
  else if (field === 'whyLowPrices') content.whyLowPrices = value;
  else if (field === 'contactPhone') content.contactPhone = value;
  else if (field === 'plantDesc' && plantIndex !== undefined) content.plants[parseInt(plantIndex)].description = value;
  else if (field === 'carPrice' && carId) {
    const car = content.cars.find(c => c.id === carId);
    if (car) car.price = value;
  } else if (field === 'carDesc' && carId) {
    const car = content.cars.find(c => c.id === carId);
    if (car) car.description = value;
  }
  saveContent();
  res.json({ success: true });
});

app.post('/admin/upload-image', (req, res) => {
  if (!req.session.isAdmin) return res.status(401).json({ error: 'Unauthorized' });
  const { target, index, carId, imageBase64 } = req.body;
  if (!imageBase64) return res.json({ error: 'Нет изображения' });
  
  if (target === 'logo') {
    content.logo = imageBase64;
  } else if (target === 'plant' && index !== undefined) {
    content.plants[parseInt(index)].image = imageBase64;
  } else if (target === 'car' && carId) {
    const car = content.cars.find(c => c.id === carId);
    if (car) car.image = imageBase64;
  } else if (target === 'gallery') {
    const { caption } = req.body;
    content.gallery.push({ imageBase64, caption: caption || '' });
  }
  saveContent();
  res.json({ success: true });
});

app.post('/admin/delete-gallery', (req, res) => {
  if (!req.session.isAdmin) return res.status(401).json({ error: 'Unauthorized' });
  const { index } = req.body;
  if (index !== undefined && content.gallery[index]) {
    content.gallery.splice(index, 1);
    saveContent();
  }
  res.json({ success: true });
});

app.post('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));