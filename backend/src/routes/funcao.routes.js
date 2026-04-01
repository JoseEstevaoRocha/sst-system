const router = require("express").Router();
const ctrl = require("../controllers/funcao.controller");
const { validate } = require("../middlewares/validate");
const { createFuncaoSchema, updateFuncaoSchema } = require("../schemas");

router.get("/", ctrl.listar);
router.get("/:id", ctrl.buscar);
router.post("/", validate(createFuncaoSchema), ctrl.criar);
router.put("/:id", validate(updateFuncaoSchema), ctrl.atualizar);
router.delete("/:id", ctrl.excluir);

module.exports = router;
