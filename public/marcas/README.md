# Marcas das plataformas monitoradas

Estes arquivos alimentam a órbita da seção de transição (`SignalWatch`) e os
chips de fontes da seção "A entrega" (`AlertShowcase`).

## O que é fiel e o que não é

`youtube.svg` e `facebook.svg` são fiéis à forma monocromática oficial — a
geometria não foi alterada, só redesenhada em traço/preenchimento único
conforme as diretrizes de cada marca permitem para versão monocromática.

`tiktok.svg` e `instagram.svg` **NÃO são os logos oficiais**, ainda que
pareçam mais próximos do que `mercadolivre.svg`/`shopee.svg` abaixo.
`tiktok.svg` é um caminho de 9 comandos simplificado à mão — a nota
musical real da marca tem curvas bem mais complexas que isto. `instagram.svg`
é um redesenho (retângulo arredondado + círculo + ponto), não o traçado
vetorial oficial. Os dois foram feitos de memória, sem o arquivo vetorial
da marca à mão — reproduzi-los com fidelidade real exigiria o SVG oficial de
cada uma.

`mercadolivre.svg` e `shopee.svg` **NÃO são os logos oficiais.** São glifos
genéricos (uma caixa e uma sacola) usados como marcador de posição, porque
reproduzir essas marcas de memória produziria uma versão errada — pior que
um placeholder honesto.

Antes de publicar: substitua `tiktok.svg`, `instagram.svg`,
`mercadolivre.svg` e `shopee.svg` pelos ativos vetoriais oficiais de cada
marca (baixados do kit de imprensa/diretrizes de marca do fornecedor), não
por reconstruções feitas de memória. `youtube.svg` e `facebook.svg` já
podem ir para produção como estão.

`canais.svg` também não é uma marca: é um glifo próprio (um ponto com duas
ondas de transmissão) para a categoria "Sites e canais" no chip de fontes de
`AlertShowcase`, que não corresponde a nenhuma plataforma específica.

`caixa.svg` também não é uma marca: é a mesma caixa isométrica de
`mercadolivre.svg`, mas usada por `AlertShowcase` para o rótulo genérico
"Catálogos e lojas" — que não é Mercado Livre, é uma categoria. Os dois
arquivos existem separados de propósito: `mercadolivre.svg` representa a
plataforma Mercado Livre especificamente (usado na órbita de
`SignalWatch`), e só ele deve virar o logo oficial. Se os dois apontassem
para o mesmo arquivo, publicar o logo real do Mercado Livre faria a marca
aparecer sob o rótulo genérico do chip.

## Como trocar

Baixe o SVG monocromático oficial da marca e substitua o arquivo mantendo o
mesmo nome. Isso vale para `youtube.svg`, `facebook.svg`, `tiktok.svg`,
`instagram.svg`, `mercadolivre.svg` e `shopee.svg` — nada no código precisa
mudar para essas seis. `canais.svg` e `caixa.svg` não têm marca vendor
correspondente (são glifos genéricos de categoria) e não devem ser trocados
por logos de plataforma. Requisitos para qualquer substituição:

- `viewBox="0 0 24 24"`, sem largura/altura fixas;
- preenchimento `#f7f5ff` (a cor de tinta da página);
- sem gradiente, sem sombra, sem efeito tridimensional sobre o glifo — o
  tratamento visual fica no chip que o sustenta, nunca na marca.
