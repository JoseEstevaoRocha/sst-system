const router = require("express").Router();
const ctrl = require("../controllers/colaborador.controller");
const { validate } = require("../middlewares/validate");
const { createColaboradorSchema, updateColaboradorSchema } = require("../schemas");

router.get("/", ctrl.listar);
router.get("/:id", ctrl.buscar);
router.post("/", validate(createColaboradorSchema), ctrl.criar);
router.put("/:id", validate(updateColaboradorSchema), ctrl.atualizar);
router.delete("/:id", ctrl.excluir);

module.exports = router;
