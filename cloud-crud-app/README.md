# Cloud CRUD App

Aplikasi CRUD fullstack sederhana dengan **Node.js + Express** (Backend) dan **React + Vite** (Frontend), menggunakan **MySQL** sebagai database. Siap deploy ke **AWS EC2 + RDS**.

---

## 📁 Struktur Project

```
cloud-crud-app/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   │   └── items.js
│   ├── controllers/
│   │   └── itemsController.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js
│       └── components/
│           └── Items.jsx
├── database/
│   └── init.sql
└── README.md
```

---

## 🛠️ Local Development

### 1. Setup Database MySQL

Jalankan file SQL untuk membuat database dan tabel:

```bash
mysql -u root -p < database/init.sql
```

Atau buka MySQL client dan jalankan isi file `database/init.sql` secara manual.

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy env file dan sesuaikan
cp .env.example .env

# Edit file .env sesuai credential MySQL lokal kamu
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=password_kamu
# DB_NAME=cloud_crud_db

# Jalankan server (development)
npm run dev
```

Backend akan berjalan di `http://localhost:3000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

### 4. Test API

```bash
# Get semua items
curl http://localhost:3000/api/items

# Tambah item baru
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Item Baru","description":"Deskripsi","price":10000}'

# Update item
curl -X PUT http://localhost:3000/api/items/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Item Updated","description":"Deskripsi baru","price":20000}'

# Hapus item
curl -X DELETE http://localhost:3000/api/items/1
```

---

## 🏗️ Production Build

### Build Frontend

```bash
cd frontend
npm run build
```

Hasil build ada di folder `frontend/dist/`. File inilah yang di-deploy sebagai static file.

---

## ☁️ Deploy ke AWS

### A. Setup Amazon RDS (MySQL)

1. **Buka AWS Console** → RDS → Create Database
2. **Pilih konfigurasi:**
   - Engine: **MySQL**
   - Template: **Free Tier**
   - DB instance identifier: `cloud-crud-db`
   - Master username: `admin`
   - Master password: (buat password yang kuat)
   - DB instance class: `db.t3.micro`
   - Storage: 20 GB (General Purpose SSD)
   - Public access: **Yes** (untuk testing, **No** untuk production)
3. **Configure Security Group:**
   - Tambahkan inbound rule: **MySQL/Aurora (3306)** dari IP EC2 instance
4. **Setelah RDS aktif**, catat:
   - **Endpoint** (contoh: `cloud-crud-db.xxxx.us-east-1.rds.amazonaws.com`)
   - **Port**: `3306`
5. **Connect ke RDS dan buat tabel:**
   ```bash
   mysql -h <RDS_ENDPOINT> -u admin -p < database/init.sql
   ```

### B. Setup AWS EC2

1. **Buka AWS Console** → EC2 → Launch Instance
2. **Konfigurasi:**
   - AMI: **Amazon Linux 2023** atau **Ubuntu 22.04**
   - Instance type: `t2.micro` (Free Tier)
   - Key pair: Buat atau pilih yang sudah ada
   - Security Group inbound rules:
     - SSH (22) — dari IP kamu
     - HTTP (80) — dari anywhere
     - Custom TCP (3000) — dari anywhere (untuk backend)
     - Custom TCP (5173) — dari anywhere (opsional, untuk dev)
3. **Connect ke EC2:**
   ```bash
   ssh -i "your-key.pem" ec2-user@<EC2_PUBLIC_IP>
   ```

### C. Deploy Backend ke EC2

```bash
# 1. Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs      # Amazon Linux
# atau
sudo apt install -y nodejs npm  # Ubuntu

# 2. Install PM2 (process manager)
sudo npm install -g pm2

# 3. Clone/upload project
# Opsi 1: Git clone
git clone <repository-url> /home/ec2-user/cloud-crud-app
# Opsi 2: SCP upload
scp -i "your-key.pem" -r ./backend ec2-user@<EC2_PUBLIC_IP>:/home/ec2-user/cloud-crud-app/backend

# 4. Setup backend
cd /home/ec2-user/cloud-crud-app/backend
npm install

# 5. Buat file .env
cat > .env << EOF
PORT=3000
DB_HOST=<RDS_ENDPOINT>
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=<RDS_PASSWORD>
DB_NAME=cloud_crud_db
EOF

# 6. Jalankan dengan PM2
pm2 start server.js --name "cloud-crud-api"
pm2 save
pm2 startup    # Auto-start saat reboot
```

### D. Deploy Frontend ke EC2

```bash
# 1. Build frontend (di local)
cd frontend
VITE_API_URL=http://<EC2_PUBLIC_IP>:3000 npm run build

# 2. Install Nginx di EC2
sudo yum install -y nginx    # Amazon Linux
# atau
sudo apt install -y nginx    # Ubuntu

# 3. Upload build files ke EC2
scp -i "your-key.pem" -r ./frontend/dist/* ec2-user@<EC2_PUBLIC_IP>:/tmp/frontend/

# 4. Di EC2, pindahkan ke Nginx
sudo mkdir -p /var/www/html
sudo cp -r /tmp/frontend/* /var/www/html/

# 5. Konfigurasi Nginx
sudo tee /etc/nginx/conf.d/cloud-crud.conf > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;

    root /var/www/html;
    index index.html;

    # Frontend (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API request ke backend
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# 6. Restart Nginx
sudo systemctl enable nginx
sudo systemctl restart nginx
```

> **Tips:** Jika menggunakan Nginx proxy untuk API, ubah `VITE_API_URL` menjadi kosong atau sama dengan domain frontend (karena Nginx akan proxy `/api/` ke backend).
>
> ```bash
> # Build tanpa explicit API URL (akan menggunakan relative path)
> cd frontend
> VITE_API_URL= npm run build
> ```

### E. Verifikasi Deployment

```bash
# Cek backend
curl http://<EC2_PUBLIC_IP>:3000/api/items

# Cek frontend
# Buka browser → http://<EC2_PUBLIC_IP>

# Cek PM2 status
pm2 status
pm2 logs cloud-crud-api
```

---

## 📋 Environment Variables

### Backend (.env)

| Variable      | Deskripsi              | Contoh                                    |
| ------------- | ---------------------- | ----------------------------------------- |
| `PORT`        | Port server            | `3000`                                    |
| `DB_HOST`     | Host database          | `localhost` atau RDS endpoint             |
| `DB_PORT`     | Port database          | `3306`                                    |
| `DB_USER`     | Username database      | `root` atau `admin`                       |
| `DB_PASSWORD` | Password database      | `your_password`                           |
| `DB_NAME`     | Nama database          | `cloud_crud_db`                           |

### Frontend (.env)

| Variable        | Deskripsi         | Contoh                           |
| --------------- | ----------------- | -------------------------------- |
| `VITE_API_URL`  | Base URL API      | `http://localhost:3000` atau `http://<EC2_IP>:3000` |

---

## 📌 API Endpoints

| Method | Endpoint          | Deskripsi          |
| ------ | ----------------- | ------------------ |
| GET    | `/api/items`      | Ambil semua items  |
| GET    | `/api/items/:id`  | Ambil item by ID   |
| POST   | `/api/items`      | Tambah item baru   |
| PUT    | `/api/items/:id`  | Update item        |
| DELETE | `/api/items/:id`  | Hapus item         |

---

## 🔧 Tech Stack

- **Backend:** Node.js, Express.js, mysql2, dotenv
- **Frontend:** React 18, Vite, Axios
- **Database:** MySQL
- **Deployment:** AWS EC2 + Amazon RDS + Nginx + PM2
