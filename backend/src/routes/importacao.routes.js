const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const ctrl = require("../controllers/importacao.controller");

const upload = multer({
  dest: path.join(__dirname, "../../uploads/"),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".xlsx" && ext !== ".xls") {
      return cb(new Error("Apenas arquivos Excel (.xlsx, .xls) são aceitos"));
    }
    cb(null, true);
  },
});

router.post("/colaboradores", upload.single("arquivo"), ctrl.importar);
router.get("/modelo", ctrl.baixarModelo);

module.exports = router;
