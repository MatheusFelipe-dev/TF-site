export type QuizQuestionType = 'single' | 'multi' | 'email';

export interface QuizQuestion {
  id: string;
  title: string;
  summaryLabel: string;
  helper?: string;
  type: QuizQuestionType;
  options?: string[];
  exclusiveOption?: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'q01', title: 'Você tem 18 anos ou mais?', summaryLabel: 'Maior de 18 anos', type: 'single', options: ['Sim', 'Não'],
    helper: 'A plataforma é exclusiva para pessoas adultas.' },
  { id: 'q02', title: 'Você se identifica com o público feminino desta plataforma?', summaryLabel: 'Público', type: 'single', options: ['Sim', 'Prefiro não responder'] },
  { id: 'q03', title: 'Qual sua faixa etária?', summaryLabel: 'Faixa etária', type: 'single', options: ['18-25', '26-35', '36-45', '46-59', '60+', 'Prefiro não informar'] },
  { id: 'q04', title: 'Qual seu objetivo principal?', summaryLabel: 'Objetivo', type: 'single',
    options: ['Começar a treinar', 'Força e massa muscular', 'Condicionamento', 'Composição corporal', 'Mobilidade'] },
  { id: 'q05', title: 'Onde prefere treinar?', summaryLabel: 'Local', type: 'single', options: ['Casa', 'Academia', 'Condomínio', 'Alternar'] },
  { id: 'q06', title: 'Qual sua experiência com treino?', summaryLabel: 'Experiência', type: 'single',
    options: ['Nunca treinei', 'Retomando', 'Iniciante', 'Intermediária', 'Avançada'] },
  { id: 'q07', title: 'Quantos dias por semana você consegue treinar?', summaryLabel: 'Dias por semana', type: 'single', options: ['2', '3', '4', '5 ou mais'] },
  { id: 'q08', title: 'Quanto tempo por sessão?', summaryLabel: 'Tempo por sessão', type: 'single', options: ['15 min', '20 min', '30 min', '40 min', '60 min'] },
  { id: 'q09', title: 'Quais equipamentos você tem?', summaryLabel: 'Equipamentos', type: 'multi',
    options: ['Nenhum', 'Halteres', 'Elásticos', 'Banco', 'Máquinas', 'Outros'], exclusiveOption: 'Nenhum',
    helper: 'Selecione todos que se aplicam.' },
  { id: 'q10', title: 'Qual modalidade você prefere?', summaryLabel: 'Modalidade', type: 'single', options: ['Musculação', 'Funcional', 'Mobilidade', 'Misto'] },
  { id: 'q11', title: 'Qual horário costuma funcionar melhor?', summaryLabel: 'Horário', type: 'single', options: ['Manhã', 'Tarde', 'Noite', 'Variável'] },
  { id: 'q12', title: 'Qual sua maior dificuldade para treinar?', summaryLabel: 'Maior dificuldade', type: 'single',
    options: ['Tempo', 'Organização', 'Motivação', 'Não saber o que fazer', 'Outra'] },
  { id: 'q13', title: 'Como prefere acompanhar sua evolução?', summaryLabel: 'Acompanhamento', type: 'single',
    options: ['Frequência', 'Cargas', 'Desempenho', 'Bem-estar', 'Sem registro'] },
  { id: 'q14', title: 'Qual estilo de orientação você prefere?', summaryLabel: 'Orientação', type: 'single', options: ['Vídeo curto', 'Texto', 'Ambos'] },
  { id: 'q15', title: 'Quer receber lembretes de treino?', summaryLabel: 'Lembretes', type: 'single', options: ['Sim', 'Não'],
    helper: 'Consentimento separado e opcional. Você pode alterar a qualquer momento no seu perfil.' },
  { id: 'q16', title: 'Quando pretende começar?', summaryLabel: 'Início', type: 'single', options: ['Hoje', 'Esta semana', 'Mais adiante'] },
  { id: 'q17', title: 'Quer receber seu resumo por e-mail?', summaryLabel: 'Resumo por e-mail', type: 'email',
    helper: 'Opcional. Usaremos o e-mail apenas para enviar o resumo, a menos que você autorize comunicações de marketing.' },
];

export const TOTAL_QUESTIONS = QUIZ_QUESTIONS.length;
