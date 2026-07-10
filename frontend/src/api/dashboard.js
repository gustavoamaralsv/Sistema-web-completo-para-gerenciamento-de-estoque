import client from './client';

export const buscarResumo = () => client.get('/dashboard/resumo').then(r => r.data);
