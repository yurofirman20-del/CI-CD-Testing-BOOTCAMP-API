#mulai dari image resemi yang sudah berisi node.js 26
FROM node:26-alpine

#semua perintah bberikutnya berjalan di folder/app
WORKDIR /app

#copy daftar page dulu, supaya hasil install bisa di chache
COPY package*json ./

# install package yang dipaki di procuction saja
RUN npm ci --omit=dev

# baru kpi kode aplikasnya
COPY . .

#jalankan sebagai user biasa, bukan root
ENV NODER-ENV=production
USER node

# catatan: aplikasi mendegarkan di port 3000
EXPOSE 3000

#Perintah yang jalan saat container dinyalakan
CMD ["node", "app.js"]