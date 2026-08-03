# Marcas das plataformas monitoradas

Estes arquivos alimentam a órbita da seção de transição (`SignalWatch`) e os
chips de fontes da seção "A entrega" (`AlertShowcase`).

## O que é fiel e o que não é

`youtube.svg`, `instagram.svg`, `facebook.svg` e `tiktok.svg` são as formas
monocromáticas oficiais — versão monocromática é permitida pelas diretrizes
das quatro plataformas, desde que a geometria não seja alterada e nenhum
efeito seja aplicado sobre o glifo.

`mercadolivre.svg` e `shopee.svg` **NÃO são os logos oficiais.** São glifos
genéricos (uma caixa e uma sacola) usados como marcador de posição, porque
reproduzir essas marcas de memória produziria uma versão errada — pior que
um placeholder honesto.

`canais.svg` também não é uma marca: é um glifo próprio (um ponto com duas
ondas de transmissão) para a categoria "Sites e canais" no chip de fontes de
`AlertShowcase`, que não corresponde a nenhuma plataforma específica.

## Como trocar

Baixe o SVG monocromático oficial de cada marca e substitua o arquivo
mantendo o mesmo nome. Nada no código precisa mudar. Requisitos:

- `viewBox="0 0 24 24"`, sem largura/altura fixas;
- preenchimento `#f7f5ff` (a cor de tinta da página);
- sem gradiente, sem sombra, sem efeito tridimensional sobre o glifo — o
  tratamento visual fica no chip que o sustenta, nunca na marca.
