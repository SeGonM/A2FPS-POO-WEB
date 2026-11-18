const router = require("express").Router();
const {
  createRental,
  listActiveRentals,
  createReturn,
} = require("../controllers/alquileres");
const { verifyToken, requireRole } = require("../middleware/auth");
const auditarEscriturasEmpleado = require("../middleware/auditarEscriturasEmpleado");

router.use(verifyToken, requireRole("EMPLEADO"));
router.use(auditarEscriturasEmpleado);
router.get("/", listActiveRentals);
router.post("/", createRental);
router.post("/:id/devoluciones", createReturn);

module.exports = router;
