# Hero com revelação circular

## Objetivo

Criar a primeira seção de uma landing page visualmente intensa usando duas versões da mesma composição. A imagem `ualpape 2.jpg` permanece como plano de fundo principal, enquanto `image 19.jpg` aparece apenas dentro de uma área circular que acompanha o ponteiro.

Nesta etapa, a página contém somente a hero e a interação visual. Textos, navegação, botões e seções adicionais ficam fora do escopo.

## Estrutura visual

- A hero ocupa toda a área visível da janela.
- As duas imagens ficam em camadas, centralizadas e com o mesmo enquadramento.
- Ambas usam preenchimento do tipo `cover` para preservar a proporção e eliminar espaços vazios.
- `ualpape 2.jpg` é a camada-base sempre visível.
- `image 19.jpg` é a camada superior, revelada por uma máscara circular.
- A página não deve apresentar rolagem causada pela hero, margens ou bordas.

## Interação principal

- O centro da máscara acompanha a posição do ponteiro dentro da hero.
- O diâmetro visual principal é de aproximadamente 360 px.
- A borda usa uma faixa difusa para criar uma transição gradual entre as imagens, sem recorte rígido.
- Ao entrar na hero, a máscara cresce suavemente de zero até o tamanho final.
- Ao mover o ponteiro, a máscara segue com inércia discreta, sem deslocar ou animar as imagens.
- Ao sair, a máscara permanece na última coordenada e se contrai até desaparecer.
- O efeito deve responder continuamente sem criar novos elementos a cada movimento.

## Comportamento em dispositivos touch

- Um toque posiciona a revelação no ponto de contato.
- A máscara abre, permanece visível brevemente e fecha de forma suave.
- Novos toques reposicionam e reiniciam a animação.
- O gesto não deve bloquear a rolagem normal quando futuras seções forem adicionadas.

## Acessibilidade e preferências de movimento

- Com `prefers-reduced-motion: reduce`, o efeito elimina a inércia e reduz a duração das transições.
- A hero é decorativa e não introduz controles falsos ou elementos que exijam navegação por teclado.
- As imagens não carregam texto essencial para a compreensão da página.

## Arquitetura proposta

- Projeto web de rota única e compatível com o fluxo do Sites.
- Um componente cliente controla somente posição, presença do ponteiro e animação do foco.
- Variáveis CSS recebem as coordenadas e o raio atual.
- A camada superior usa `mask-image`/`-webkit-mask-image` com gradiente radial para revelar a segunda imagem.
- `requestAnimationFrame` interpola a posição visual em direção à posição real do ponteiro.
- As imagens ficam em `public` e são referenciadas localmente; não há dependências externas de imagem.

## Estados do efeito

1. **Inativo:** raio zero; apenas a imagem-base aparece.
2. **Entrada:** o raio anima até aproximadamente 180 px.
3. **Ativo:** o centro acompanha o ponteiro com suavização.
4. **Saída:** o centro fica na última posição e o raio retorna a zero.
5. **Touch:** abertura temporária no ponto tocado, seguida de fechamento.

## Compatibilidade e fallback

- Navegadores modernos usam máscara radial com borda difusa.
- `-webkit-mask-image` cobre navegadores baseados em WebKit.
- Caso máscaras CSS não sejam suportadas, a imagem-base continua cobrindo toda a hero; a página permanece visualmente íntegra.

## Validação

- Confirmar que as duas imagens mantêm o mesmo enquadramento em desktop e mobile.
- Confirmar que somente a máscara se move; nenhuma camada de imagem deve deslocar.
- Confirmar abertura, acompanhamento e fechamento sem saltos perceptíveis.
- Confirmar que a máscara mede visualmente cerca de 360 px no estado ativo.
- Confirmar comportamento touch e preferência de movimento reduzido.
- Executar o build de produção e corrigir qualquer falha antes da entrega.

## Critérios de aceite

- A hero ocupa toda a primeira tela.
- `ualpape 2.jpg` permanece fixa e totalmente visível.
- `image 19.jpg` aparece somente dentro do foco circular.
- O foco acompanha o mouse com fade suave e diâmetro médio.
- A saída do ponteiro fecha o foco sem mover as imagens.
- A interação funciona em diferentes proporções de tela e possui adaptação para touch.
