import client from './client';

export const listarItens = () => client.get('/itens/listar').then(r => r.data);
export const buscarItem = (id) => client.get(`/itens/buscar/${id}`).then(r => r.data);
export const salvarItem = (data) => client.post('/itens/salvar', data).then(r => r.data);
export const editarItem = (id, data) => client.put(`/itens/editar/${id}`, data).then(r => r.data);
export const deletarItem = (id) => client.delete(`/itens/deletar/${id}`).then(r => r.data);
