import type { TriageQuestion, TriageSubmission } from '../types';
import { addDays } from '../utils/format';

export const TRIAGE_QUESTIONS: TriageQuestion[] = [
  { id: 't01', category: 'Histórico de atividade física', short: 'Pratica atividade física', risk: 'info',
    label: 'Você pratica atividade física regularmente atualmente?' },
  { id: 't02', category: 'Condições médicas', short: 'Condição médica diagnosticada', risk: 'condition',
    label: 'Você tem alguma condição médica diagnosticada (ex.: cardíaca, hipertensão, diabetes, respiratória)?' },
  { id: 't03', category: 'Medicamentos', short: 'Medicamento relevante', risk: 'condition',
    label: 'Você usa algum medicamento contínuo que possa interferir na prática de exercícios?' },
  { id: 't04', category: 'Lesões ou dores', short: 'Lesão ou dor atual', risk: 'condition',
    label: 'Você tem alguma lesão ou dor atual (articular, muscular ou na coluna)?' },
  { id: 't05', category: 'Cirurgias', short: 'Cirurgia recente', risk: 'condition',
    label: 'Você passou por alguma cirurgia nos últimos 12 meses?' },
  { id: 't06', category: 'Gestação e pós-parto', short: 'Gestação ou pós-parto', risk: 'condition',
    label: 'Você está gestante ou em pós-parto (até 12 meses)?' },
  { id: 't07', category: 'Restrições', short: 'Restrição médica/profissional', risk: 'condition',
    label: 'Algum médico ou profissional de saúde já restringiu sua prática de exercícios?' },
  { id: 't08', category: 'Sintomas de alerta', short: 'Dor no peito', risk: 'urgent',
    label: 'Você sente dor ou desconforto no peito, em repouso ou durante esforço?' },
  { id: 't09', category: 'Sintomas de alerta', short: 'Tontura ou desmaio', risk: 'urgent',
    label: 'Você tem episódios de tontura intensa, perda de equilíbrio ou desmaio?' },
  { id: 't10', category: 'Sintomas de alerta', short: 'Falta de ar incomum', risk: 'urgent',
    label: 'Você sente falta de ar incomum em esforços leves ou em repouso?' },
];

const no = { value: 'nao' as const };
const daysAgo = (d: number) => addDays(new Date(), -d).toISOString();

export const SEED_TRIAGES: TriageSubmission[] = [
  {
    id: 'tr-1001', userId: 'u-carla', userName: 'Carla Menezes', userEmail: 'carla@exemplo.com', submittedAt: daysAgo(0),
    status: 'review', alerts: ['Lesão ou dor atual'],
    answers: { t01: { value: 'sim', details: 'Caminhada 2x por semana' }, t02: no, t03: no,
      t04: { value: 'sim', details: 'Dor no joelho direito ao subir escadas há 2 meses.' }, t05: no, t06: no, t07: no, t08: no, t09: no, t10: no },
  },
  {
    id: 'tr-1002', userId: 'u-daniela', userName: 'Daniela Rocha', userEmail: 'daniela@exemplo.com', submittedAt: daysAgo(1),
    status: 'review', alerts: ['Gestação ou pós-parto', 'Cirurgia recente'],
    answers: { t01: { value: 'nao' }, t02: no, t03: no, t04: no,
      t05: { value: 'sim', details: 'Cesárea há 5 meses.' }, t06: { value: 'sim', details: 'Pós-parto, 5 meses. Liberada pela obstetra.' },
      t07: no, t08: no, t09: no, t10: no },
  },
  {
    id: 'tr-1003', userId: 'u-elaine', userName: 'Elaine Prado', userEmail: 'elaine@exemplo.com', submittedAt: daysAgo(2),
    status: 'urgent', alerts: ['Tontura ou desmaio', 'Medicamento relevante'],
    answers: { t01: { value: 'nao_sei' }, t02: { value: 'nao_sei' }, t03: { value: 'sim', details: 'Anti-hipertensivo.' }, t04: no, t05: no, t06: no,
      t07: no, t08: no, t09: { value: 'sim', details: 'Tontura ao levantar rápido.' }, t10: no },
  },
];
