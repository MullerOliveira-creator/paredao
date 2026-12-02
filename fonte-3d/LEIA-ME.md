# Motor 3D do Paredão (fonte)

Este é o código legível do `pd3d.js` que fica na raiz do site. A página não usa esta pasta: ela carrega o `pd3d.js` compactado, gerado a partir daqui.

## O que ele faz
- Mostra os modelos 3D do Paredão (`paredao3d.glb`, `unicornio3d.glb`) com three.js.
- Efeito "Crina viva": a crina, os olhos e o letreiro acendem na cor do tema (ou em arco-íris) e respiram no ritmo da música; o resto fica com a cor da textura.
- Fumaça saindo do nariz, giro automático e arrastar para girar.
- Uso pela página: `PD3D.mount(elemento, { url, playing, beat, ... })`; `PD3D.ok` diz se o aparelho tem 3D.

## Como recompilar
1. Instale o Node.js: https://nodejs.org
2. Nesta pasta: `npm install`
3. `npm run build` — gera um `../pd3d.js` novo.

## Licença
Inclui three.js (licença MIT, © autores do three.js) — texto completo em `LICENCA-three.txt`.

Hoje (Rodada 31) o logo 3D está desligado no site, a pedido do dono do projeto; a fonte fica guardada para uso futuro.
