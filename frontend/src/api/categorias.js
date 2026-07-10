import client from './client';

export const listarCategorias = () => client.get('/categorias/listar').then(r => r.data);
export const buscarCategoria = (id) => client.get(`/categorias/buscar/${id}`).then(r => r.data);
export const salvarCategoria = (data) => client.post('/categorias/salvar', data).then(r => r.data);
export const editarCategoria = (id, data) => client.put(`/categorias/editar/${id}`, data).then(r => r.data);
export const deletarCategoria = (id) => client.delete(`/categorias/deletar/${id}`).then(r => r.data);
