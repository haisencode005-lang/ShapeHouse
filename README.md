# ShapeHouse

Site pronto para uso. Enquanto as imagens reais não forem adicionadas, o site
já funciona normalmente com fundos em gradiente (hero) e ícones (produtos)
como reserva visual.

## Imagens a adicionar

Coloque os arquivos exatamente nestes caminhos para que substituam os
fallbacks automaticamente:

- `images/banner/hero.jpg` — foto grande do hero da Home
- `images/produtos/barra-porta.jpg`
- `images/produtos/barra-parede.jpg`
- `images/produtos/superband.jpg`
- `images/produtos/paralela-alta.jpg`
- `images/produtos/paralela-baixa.jpg`
- `images/logo/` — se quiser trocar o texto "ShapeHouse" do header por uma logo em imagem

## Estrutura

```
ShapeHouse/
  index.html      → Home
  dieta.html      → Formulário + gerador de dieta
  treino.html     → Treino Personalizado (PPL) + Treino TAF
  loja.html       → Loja com links de afiliado
  style.css       → Design system completo
  script.js       → Funções compartilhadas (menu, scroll reveal, header)
  dieta.js        → Cálculo de TMB/GET/macros e geração de refeições
  treino.js       → Geração do treino PPL e do plano TAF progressivo
  loja.js         → Destaque de categoria ativa na loja
  images/
```
