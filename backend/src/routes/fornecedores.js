const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/fornecedoresController');

router.get('/listar', ctrl.listar);
router.get('/buscar/:id', ctrl.buscar);
router.post('/salvar', ctrl.salvar);
router.put('/editar/:id', ctrl.editar);
router.delete('/deletar/:id', ctrl.deletar);

module.exports = router;
