const router = require("express").Router();
const ctrl = require("../controllers/empresa.controller");
const { validate } = require("../middlewares/validate");
const { createEmpresaSchema, updateEmpresaSchema } = require("../schemas");

router.get("/", ctrl.listar);
router.get("/:id", ctrl.buscar);
router.post("/", validate(createEmpresaSchema), ctrl.criar);
router.put("/:id", validate(updateEmpresaSchema), ctrl.atualizar);
router.delete("/:id", ctrl.excluir);

module.exports = router;
