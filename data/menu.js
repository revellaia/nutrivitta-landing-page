const bowls = [
  {
    name: 'Fitness de Frango', category: 'Frango', price: 25,
    subtitle: 'Frango em cubos',
    ingredients: 'Frango grelhado em cubos (150 g), batata doce (80 g), base de salada e molho à escolha (60 g).',
  },
  {
    name: 'Caesar Fit', category: 'Frango', price: 25,
    subtitle: 'Frango em cubos',
    ingredients: 'Frango grelhado em cubos (150 g), macarrão integral (80 g), queijo parmesão (20 g), base de salada e molho Caesar (60 g).',
  },
  {
    name: 'Tropical de Frango', category: 'Frango', price: 25,
    subtitle: 'Frango em cubos',
    ingredients: 'Frango em cubos (150 g), abacaxi (70 g), manga (70 g), feijão fradinho (80 g), base de salada e molho de iogurte com ervas (60 g).',
  },
  {
    name: 'Proteica de Ovos', category: 'Vegetariana', price: 20,
    subtitle: 'Vegetariana',
    ingredients: 'Ovos cozidos temperados (150 g), batata doce (80 g), base de salada e molho de mostarda e mel (60 g).',
  },
  {
    name: 'Mediterrânea Veg', category: 'Vegetariana', price: 20,
    subtitle: 'Vegetariana',
    ingredients: 'Grão de bico (80 g), azeitonas (30 g), queijo branco (40 g), base de salada e molho de iogurte com ervas (60 g).',
  },
  {
    name: 'Tilápia Grelhada', category: 'Peixe', price: 30,
    subtitle: 'Peixe grelhado',
    ingredients: 'Tilápia grelhada (150 g), macarrão integral (80 g), base de salada e molho de mostarda e mel (60 g).',
  },
  {
    name: 'Carne Desfiada Premium', category: 'Carne', price: 28,
    subtitle: 'Carne desfiada',
    ingredients: 'Carne desfiada premium (150 g), feijão fradinho (80 g), base de salada e vinagrete especial (60 g).',
  },
  {
    name: 'Brasileira Fit', category: 'Frango', price: 28,
    subtitle: 'Frango desfiado',
    ingredients: 'Frango desfiado (150 g), batata doce (80 g), farofa fit (30 g), base de salada e vinagrete especial (60 g).',
  },
  {
    name: 'Fresh Green', category: 'Vegetariana', price: 20,
    subtitle: 'Vegetariana',
    ingredients: 'Grão de bico (80 g), pepino (50 g), mix de folhas, base de salada e molho de iogurte com ervas (60 g).',
  },
].map((item) => ({ ...item, size: 'Bowl 750 ml' }));

const extras = [
  { name: 'Macarrão Crocante', price: 6 },
  { name: 'Mix de Sementes', price: 4 },
  { name: 'Molho Extra (60 g)', price: 4 },
]; 

const base = [
  { name: 'Alface americana', weight: '100 g' },
  { name: 'Mix de repolho (roxo e branco)', weight: '70 g' },
  { name: 'Cenoura ralada', weight: '50 g' },
  { name: 'Tomate cereja', weight: '60 g' },
  { name: 'Pepino', weight: '60 g' },
  { name: 'Milho', weight: '50 g' },
];

const sauces = [
  'Mostarda e Mel',
  'Caesar',
  'Iogurte com Ervas',
  'Vinagrete Especial',
].map((name) => ({ name, price: null }));

const juices = [
  { name: 'Acerola com Laranja', description: 'Acerola com laranja' },
  { name: 'Limão com Hortelã', description: 'Limão com hortelã' },
  { name: 'Laranja com Cenoura', description: 'Laranja com cenoura' },
  { name: 'Uva com Maçã', description: 'Uva com maçã' },
  { name: 'Maracujá', description: 'Maracujá' },
  { name: 'Detox Verde', description: 'Abacaxi, couve, limão e hortelã' },
].map((juice) => ({ ...juice, size: 'Suco natural 300 ml', price: 8 }));

const menuCategories = ['Todos', ...new Set(bowls.map((item) => item.category))];

function buildWhatsAppUrl(itemName = '') {
  const safeItem = String(itemName).trim();
  const message = safeItem
    ? `Olá, Nutrivitta! Gostaria de pedir ${safeItem}.`
    : 'Olá, Nutrivitta! Gostaria de conhecer o cardápio.';
  return `https://wa.me/5563991027116?text=${encodeURIComponent(message)}`;
}

const menuData = { bowls, base, extras, sauces, juices, menuCategories, buildWhatsAppUrl };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = menuData;
} else {
  window.NutrivittaMenu = menuData;
}
