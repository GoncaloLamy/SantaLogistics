const elfRepository = require('../repository/elfRepository');

function getAllElfs() {
  return elfRepository.findAll();
}

module.exports = { getAllElfs };
