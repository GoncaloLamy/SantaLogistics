const elfService = require('../service/elfService');

async function getElfs(req, res) {
  const elfs = await elfService.getAllElfs();
  res.status(200).json(elfs);
}

module.exports = { getElfs };
