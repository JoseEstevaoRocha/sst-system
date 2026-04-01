const { z } = require("zod");

// ─── EMPRESA ───────────────────────────────────────────────────────────────
const createEmpresaSchema = z.object({
  razao_social: z.string().min(3, "Razão social deve ter ao menos 3 caracteres"),
  nome_fantasia: z.string().optional(),
  cnpj: z.string().length(14, "CNPJ deve ter 14 dígitos (sem pontuação)"),
  endereco: z.string().optional(),
  telefone: z.string().optional(),
  email: z.string().email("E-mail inválido").optional(),
  status: z.enum(["Ativa", "Inativa"]).default("Ativa"),
});

const updateEmpresaSchema = createEmpresaSchema.partial();

// ─── SETOR ─────────────────────────────────────────────────────────────────
const createSetorSchema = z.object({
  empresa_id: z.number({ required_error: "empresa_id é obrigatório" }).int().positive(),
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  descricao: z.string().optional(),
});

const updateSetorSchema = createSetorSchema.partial();

// ─── FUNÇÃO ────────────────────────────────────────────────────────────────
const createFuncaoSchema = z.object({
  setor_id: z.number({ required_error: "setor_id é obrigatório" }).int().positive(),
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  descricao: z.string().optional(),
  periodicidade_aso_dias: z.number().int().positive().optional(),
});

const updateFuncaoSchema = createFuncaoSchema.partial();

// ─── COLABORADOR ───────────────────────────────────────────────────────────
const createColaboradorSchema = z.object({
  empresa_id: z.number({ required_error: "empresa_id é obrigatório" }).int().positive(),
  setor_id: z.number({ required_error: "setor_id é obrigatório" }).int().positive(),
  funcao_id: z.number({ required_error: "funcao_id é obrigatório" }).int().positive(),
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  cpf: z.string().length(11, "CPF deve ter 11 dígitos (sem pontuação)"),
  data_nascimento: z.string().refine((d) => !isNaN(Date.parse(d)), "Data de nascimento inválida"),
  sexo: z.enum(["M", "F"], { errorMap: () => ({ message: 'Sexo deve ser "M" ou "F"' }) }),
  data_admissao: z.string().refine((d) => !isNaN(Date.parse(d)), "Data de admissão inválida"),
  status: z.enum(["Contratado", "Demitido", "INSS"]).default("Contratado"),
  jovem_aprendiz: z.boolean().default(false),
  data_ultimo_aso: z
    .string()
    .refine((d) => !isNaN(Date.parse(d)), "Data do último ASO inválida")
    .optional(),
});

const updateColaboradorSchema = createColaboradorSchema.partial();

module.exports = {
  createEmpresaSchema,
  updateEmpresaSchema,
  createSetorSchema,
  updateSetorSchema,
  createFuncaoSchema,
  updateFuncaoSchema,
  createColaboradorSchema,
  updateColaboradorSchema,
};
