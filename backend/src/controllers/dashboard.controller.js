const dashboardService = require("../services/dashboard.service");

async function stats(req, res, next) {
  try {
    const { empresa_id } = req.query;
    const data = await dashboardService.getDashboardStats(empresa_id);
    res.json(data);
  } catch (err) { next(err); }
}

module.exports = { stats };
