# SHIBA — O legado dos muitos nomes

Arquivo histórico colaborativo de personagens fictícios de GTA RP. Versão 0.3.

Site estático em português, sem dependências, APIs ou banco de dados. Para publicar no GitHub Pages, selecione Settings → Pages → Deploy from a branch → main → / (root).

## Contribuições

Biografias, vínculos e imagens autorizadas podem ser adicionados ao arquivo `index.html` e à pasta `assets/`. As hipóteses narrativas não representam fatos confirmados da história.

## Decisões de interface

- **Pessoas primeiro:** a abertura situa visitantes que não conhecem a família. A árvore, os conhecidos e as memórias vêm antes do texto longo, que tem página própria.
- **Uma árvore, duas formas de explorar:** no desktop, o diagrama preserva a visão de conjunto. No celular, os mesmos retratos são organizados numa árvore vertical com linhas de parentesco, sem depender de rolagem lateral. A versão original permanece disponível se o JavaScript não rodar.
- **Movimento a serviço da leitura:** a barra indica o progresso; a cronologia acompanha o capítulo em leitura e, na árvore vertical, o vínculo do retrato selecionado é realçado. Os efeitos decorativos respeitam a preferência de movimento reduzido do navegador.

Para revisar localmente, sirva a raiz com `python -m http.server 8000` e abra `http://localhost:8000`. Confira navegação, leitura e biografias tanto em uma tela estreita quanto no desktop.

## Estudo de caso

[O antes e depois da Família Shiba](docs/case-familia-shiba.md) reúne as decisões de produto e design, capturas e testes reproduzíveis, além da medição local da abertura.
