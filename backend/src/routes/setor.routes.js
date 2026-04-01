const router = require("express").Router();
const ctrl = require("../controllers/setor.controller");
const { validate } = require("../middlewares/validate");
const { createSetorSchema, updateSetorSchema } = require("../schemas");

router.get("/", ctrl.listar);
router.get("/:id", ctrl.buscar);
router.post("/", validate(createSetorSchema), ctrl.criar);
router.put("/:id", validate(updateSetorSchema), ctrl.atualizar);
router.delete("/:id", ctrl.excluir);

module.exports = router;
