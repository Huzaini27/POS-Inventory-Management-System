require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./models");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend jalan");
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/barang", require("./routes/barangRoutes"));
app.use("/api/supplier", require("./routes/supplierRoutes"));
app.use("/api/penjualan", require("./routes/transaksiRoutes"));
app.use("/api/pembelian", require("./routes/pembelianRoutes"));
app.use("/api/laporan", require("./routes/laporanRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/warung", require("./routes/warungRoutes"));
app.use("/api/kategori", require("./routes/kategoriRoutes"));

const PORT = process.env.PORT || 3000;

db.sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error("Gagal konek database:", err.message);
});