import client from './client';

export const listarMovimentacoes = () => client.get('/movimentacoes/listar').then(r => r.data);
export const buscarMovimentacao = (id) => client.get(`/movimentacoes/buscar/${id}`).then(r => r.data);
export const salvarMovimentacao = (data) => client.post('/movimentacoes/salvar', data).then(r => r.data);
export const deletarMovimentacao = (id) => client.delete(`/movimentacoes/deletar/${id}`).then(r => r.data);
