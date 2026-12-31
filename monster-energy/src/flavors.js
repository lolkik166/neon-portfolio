export const drinks = [
  {
    key:'green', name:'Original Green', line:'Monster Energy', split:['Original','Green'],
    intro:'Сладкий вкус с лёгкой солёной нотой.', short:'Сладкий и солёный',
    copy:'Классический Monster в чёрной банке с зелёными следами когтей. Сначала чувствуется сладость, а в послевкусии проступает лёгкая солоноватая нота.',
    colors:['#a8fd21','#c1fb56','#b3fa2e','#8fc71a','#384524'], caffeine:160, sugar:55,
    path:'monster-energy/original-green'
  },
  {
    key:'white', name:'Ultra White', line:'Monster Ultra', split:['Ultra','White'],
    intro:'Лёгкий цитрусовый вкус без сахара.', short:'Цитрус',
    copy:'Лёгкая цитрусовая кислинка без сахара. При повороте белой банки на свету видны серебристые завитки и голубые буквы.',
    colors:['#b4e9ff','#c3ebee','#b5e6f5','#90b7cb','#39434a'], caffeine:150, sugar:0,
    path:'monster-ultra/zero-sugar-ultra'
  },
  {
    key:'loco', name:'Mango Loco', line:'Monster Juiced', split:['Mango','Loco'],
    intro:'Спелое манго и тропические соки.', short:'Сочное манго',
    copy:'В основе Mango Loco — сладкий вкус спелого манго и смесь тропических соков. На голубой банке вокруг оранжевых следов когтей танцуют скелеты.',
    colors:['#fb9f32','#f7b654','#f89d33','#cc7f28','#463629'], caffeine:160, sugar:56,
    path:'juiced-monster/mango-loco'
  },
  {
    key:'punch', name:'Pipeline Punch', line:'Monster Juiced', split:['Pipeline','Punch'],
    intro:'Маракуйя, апельсин и розовая гуава.', short:'Маракуйя, апельсин, гуава',
    copy:'В Pipeline Punch сочетаются маракуйя, апельсин и розовая гуава. На ярко-розовой банке под разными углами проступают цветы гибискуса.',
    colors:['#fb83ab','#f6a3b1','#f784a6','#ce6a8a','#47333b'], caffeine:160, sugar:43,
    path:'juiced-monster/pipeline-punch'
  },
  {
    key:'fiesta', name:'Ultra Fiesta Mango', line:'Monster Ultra', split:['Ultra Fiesta','Mango'],
    intro:'Прохладное манго без сахара.', short:'Прохладное манго',
    copy:'Лёгкий вкус манго без сахара. Бирюзовый узор на банке Ultra Fiesta Mango оттеняет серебристые следы когтей с оранжевой окантовкой.',
    colors:['#36f0da','#67f0d3','#40ead3','#2cc0ad','#244344'], caffeine:150, sugar:0,
    path:'monster-ultra/zero-sugar-ultra-fiesta'
  }
]
export const external = d => 'https://www.monsterenergy.com/en-gb/energy-drinks/' + d.path + '/'
