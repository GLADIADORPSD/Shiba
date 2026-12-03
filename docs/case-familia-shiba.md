# Família Shiba: de página de história a acervo interativo

Arquivo colaborativo de uma família fictícia de GTA RP. A direção do projeto foi priorizar quem vem encontrar uma pessoa ou lembrança, sem tirar a história de quem quer lê-la do começo ao fim.

## O problema

A página original colocava a história longa antes da árvore. Em celulares, o diagrama precisava de rolagem horizontal. Uma tentativa com ramos recolhíveis resolveu a largura, mas perdeu o que tornava a seção uma árvore: enxergar os vínculos sem abrir pastas.

## Decisões de design e produto

1. **Pessoas primeiro.** Uma abertura curta situa novos visitantes. A árvore vem antes de conhecidos, memórias e um convite para ler a história em sua própria página.
2. **Duas leituras, mesmos vínculos.** No celular, um diagrama vertical mantém as linhas visíveis. No desktop, o mapa mostra o conjunto. Um modelo de relações alimenta os dois desenhos; os retratos do HTML continuam sendo a base e o diagrama permanece legível se não houver JavaScript.
3. **Movimento como resposta.** Selecionar alguém realça seu vínculo; ampliar uma fotografia parte da miniatura; fechar devolve o foco ao ponto de entrada. A história tem sumário e indicação de capítulo. O movimento decorativo é desligado quando a pessoa pede movimento reduzido.
4. **Acervo de família, não vitrine genérica.** A paleta e o retrato de abertura continuam. O álbum usa a própria coleção, com enquadramentos e legendas de arquivo, e os conhecidos ficam fora da genealogia. O vídeo de Fury permanece na biografia de Demiurgo.

## Antes e depois

A comparação abaixo parte da versão pública aprovada antes da etapa 3. Não confunde essa referência com a página original, que ainda mostrava a história na abertura.

| Árvore de celular antes | Árvore integrada depois |
| --- | --- |
| ![Árvore vertical dentro de um quadro](shiba-antes-depois/arvore-antes.webp) | ![Árvore sobre o fundo da própria página, com os vínculos preservados](shiba-antes-depois/arvore-depois.webp) |

| Álbum antes | Álbum editorial depois |
| --- | --- |
| ![Fotos em cartões de tamanho semelhante](shiba-antes-depois/album-antes.webp) | ![Retrato principal ao lado de memórias com legendas numeradas](shiba-antes-depois/album-depois.webp) |

## Evidências

A imagem principal passou de 395.154 para 120.940 bytes no cenário **390 px com DPR 2** (69% menos), sem substituir o JPEG original do acervo. O ensaio local, com Chromium, CPU desacelerada em 4×, 1,6 Mbps e 150 ms de latência, alternou três carregamentos frios de cada versão. A mediana do LCP foi de **2,70 s para 1,37 s**; não foi detectado deslocamento de layout no carregamento nessas rodadas. São medições controladas, não dados de visitantes nem promessa para todo dispositivo. [Resultados das rodadas](shiba-antes-depois/medicao-chromium.json).

Os testes de interface passaram em Chromium e WebKit em quatro larguras e verificam, árvore e parentesco, navegação, foco ao voltar das biografias e do álbum, barra fixa, movimento reduzido, texto ampliado e fallback sem JavaScript. O Safari/WebView em um iPhone real fica como última revisão humana antes da publicação.

## Evolução posterior

A versão 0.4 levou a navegação por retratos à página inicial, com passagem direta entre parentes e páginas próprias para História e Galeria. As capturas e medições acima descrevem a etapa 3 anterior; para repetir o ensaio com o mesmo código, use a revisão `5ee3d7c`.

## Reproduzir

O site não precisa de build nem de bibliotecas de execução. Para os testes, use Python com Playwright:

```sh
pip install playwright
playwright install chromium webkit
python tests/site_smoke.py
python tests/site_smoke.py --engine webkit
```

Para reproduzir a comparação de desempenho, extraia a versão-base (commit `8f100f8`) para um diretório separado e execute `python tests/perf_lab.py CAMINHO_DA_BASE`.
