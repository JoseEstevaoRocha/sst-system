import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error || err.message || "Erro de conexão";
    toast.error(msg);
    return Promise.reject(err);
  }
);

// ─── EMPRESAS ─────────────────────────────────────────────────────────────
export const empresasAPI = {
  listar: (params) => api.get("/empresas", { params }),
  buscar: (id) => api.get(`/empresas/${id}`),
  criar: (data) => api.post("/empresas", data),
  atualizar: (id, data) => api.put(`/empresas/${id}`, data),
  excluir: (id) => api.delete(`/empresas/${id}`),
};

// ─── SETORES ──────────────────────────────────────────────────────────────
export const setoresAPI = {
  listar: (params) => api.get("/setores", { params }),
  buscar: (id) => api.get(`/setores/${id}`),
  criar: (data) => api.post("/setores", data),
  atualizar: (id, data) => api.put(`/setores/${id}`, data),
  excluir: (id) => api.delete(`/setores/${id}`),
};

// ─── FUNÇÕES ──────────────────────────────────────────────────────────────
export const funcoesAPI = {
  listar: (params) => api.get("/funcoes", { params }),
  buscar: (id) => api.get(`/funcoes/${id}`),
  criar: (data) => api.post("/funcoes", data),
  atualizar: (id, data) => api.put(`/funcoes/${id}`, data),
  excluir: (id) => api.delete(`/funcoes/${id}`),
};

// ─── COLABORADORES ────────────────────────────────────────────────────────
export const colaboradoresAPI = {
  listar: (params) => api.get("/colaboradores", { params }),
  buscar: (id) => api.get(`/colaboradores/${id}`),
  criar: (data) => api.post("/colaboradores", data),
  atualizar: (id, data) => api.put(`/colaboradores/${id}`, data),
  excluir: (id) => api.delete(`/colaboradores/${id}`),
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────
export const dashboardAPI = {
  stats: (params) => api.get("/dashboard", { params }),
};

// ─── IMPORTAÇÃO ───────────────────────────────────────────────────────────
export const importacaoAPI = {
  importar: (formData) =>
    api.post("/importacao/colaboradores", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  baixarModelo: () =>
    api.get("/importacao/modelo", { responseType: "blob" }),
};

export default api;
