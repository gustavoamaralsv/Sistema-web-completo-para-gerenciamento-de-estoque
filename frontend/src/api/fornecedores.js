import client from './client';

export const listarFornecedores = () => client.get('/fornecedores/listar').then(r => r.data);
export const buscarFornecedor = (id) => client.get(`/fornecedores/buscar/${id}`).then(r => r.data);
export const salvarFornecedor = (data) => client.post('/fornecedores/salvar', data).then(r => r.data);
export const editarFornecedor = (id, data) => client.put(`/fornecedores/editar/${id}`, data).then(r => r.data);
export const deletarFornecedor = (id) => client.delete(`/fornecedores/deletar/${id}`).then(r => r.data);
