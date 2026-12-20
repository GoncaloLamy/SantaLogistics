const elfService = require('../service/elfService');

async function getElfs(req, res) {
  const elfs = await elfService.getAllElfs();
  res.status(200).json(elfs);
}

async function getElfById(req, res) {
  const elf = await elfService.getElfById(req.params.id);
  res.status(200).json(elf);
}

module.exports = { getElfs, getElfById };
