import { lang } from '../lib/i18n';

/** Project names that are plain descriptions get a Portuguese version; brands stay as they are. */
const portuguese: Record<string, string> = {
  'Local Business Sites': 'Sites de Negócios Locais',
  'Business Sites': 'Sites de Negócios',
  'This site': 'Este site',
  Algorithms: 'Algoritmos',
  'Algorithms & Data Structures': 'Algoritmos e Estruturas de Dados',
  'Bank Account Simulator': 'Simulador de Conta Bancária',
  'Binary To-Do': 'Lista de Tarefas Binária',
  'Car Rental': 'Aluguel de Carros',
  'Competitive Programming': 'Programação Competitiva',
  'Expense Receipt': 'Recibo de Despesas',
  'File Name Standardizer': 'Padronizador de Arquivos',
  'Health Management': 'Gestão de Saúde',
  'Inventory Manager': 'Controle de Estoque',
  'Memory Game': 'Jogo da Memória',
  'Movie Catalog': 'Catálogo de Filmes',
  'People Management': 'Cadastro de Pessoas',
  'Products API': 'API de Produtos',
  'Water Reminder': 'Lembrete de Água',
  'Weather Report': 'Previsão do Tempo',
  'WhatsApp Dispatcher': 'Disparador de WhatsApp',
  'Workout Tracker': 'Registro de Treinos',
};
export const nameOf = (name: string) => (lang === 'pt' ? (portuguese[name] ?? name) : name);
