# A Vida Em Versos

Site pessoal de poesias e contos em HTML, CSS e JavaScript puro, pronto para hospedagem na Vercel.

## IMPORTANTE: raiz correta do projeto

**Envie o conteúdo desta pasta diretamente para a raiz do repositório GitHub.** A raiz do repositório precisa conter `index.html`, `app.js`, `styles.css`, `vercel.json`, `data/` e `assets/` lado a lado. Não crie uma pasta extra `a-vida-em-versos/` dentro do repositório e não selecione a pasta-pai como Root Directory na Vercel.

A estrutura esperada é:

```text
/
├── index.html
├── app.js
├── styles.css
├── vercel.json
├── data/
│   ├── obras.json
│   └── obras-fallback.js
├── assets/
│   └── images/
│       ├── casinha.jpg
│       ├── cogumelo.jpg
│       ├── playground.jpg
│       ├── melancia.jpg
│       └── portao.jpg
└── prompts/
    └── higgsfield-prompts.md
```

O `obras.json` é a fonte principal dos textos. O arquivo `obras-fallback.js` é uma cópia automática de segurança usada para que o site continue exibindo o catálogo caso uma hospedagem ou cache impeça o carregamento do JSON. Ao adicionar ou editar obras, atualize os dois arquivos (ou gere novamente o fallback a partir do JSON).

## Publicar na Vercel

1. Extraia o ZIP desta entrega.
2. Abra a pasta extraída. Você deve ver `index.html` imediatamente, sem entrar em outra pasta.
3. Envie todos os arquivos e pastas para a raiz de um repositório GitHub.
4. Na Vercel, escolha **Add New → Project** e importe esse repositório.
5. Configure **Framework Preset: Other**. Não precisa de Build Command. Use a raiz do repositório como Root Directory e deixe os arquivos estáticos na raiz publicada (Output Directory `.` se a interface solicitar).
6. Faça o Deploy.

O `vercel.json` encaminha URLs diretas como `/jardim`, `/dedicatoria` e `/obra/amar` para `index.html`; os arquivos reais em `/assets/` e `/data/` continuam sendo servidos como arquivos estáticos.

## Adicionar ou editar uma obra

Edite `data/obras.json`. Cada item usa:

```json
{
  "slug": "nome-da-obra",
  "title": "Nome da obra",
  "type": "poema",
  "text": "Texto completo, com\\nquebras de linha.",
  "image": "/assets/images/casinha.jpg",
  "gardenPosition": { "scene": "casinha", "x": 50, "y": 45 }
}
```

Valores de `type`: `poema`, `prosa` ou `conto`. Para `gardenPosition.scene`, use `casinha`, `cogumelo`, `playground`, `melancia` ou `portao`. `x` e `y` são posições em porcentagem dentro da fotografia, entre 0 e 100. Cada `slug` deve ser único.

Quando editar o JSON, mantenha o arquivo `data/obras-fallback.js` sincronizado. O fallback pode ser recriado copiando a lista JSON para `window.AVE_OBRAS_FALLBACK`.

## Imagens do Higgsfield AI

Salve novas ilustrações em `assets/images/` e atualize o campo `image` da obra correspondente. As cinco fotografias originais do moodboard permanecem no projeto como imagens principais e referências de fidelidade visual.

Os prompts em inglês estão em `prompts/higgsfield-prompts.md`.

## Áudio

O player usa Web Audio API para sintetizar uma paisagem sonora original e discreta: vento filtrado, notas suaves e pequenos sons agudos inspirados em pássaros e sinos. O áudio só começa após o clique da pessoa visitante e possui controle de volume.

## Acessibilidade

- Navegação por teclado e foco visível.
- Link para pular direto ao conteúdo.
- Texto de leitura grande e espaçamento confortável.
- Imagens com texto alternativo.
- Respeito a `prefers-reduced-motion`.
- Áudio opcional, sem reprodução automática.

## Conteúdo inicial

O catálogo contém 32 obras. Algumas obras com passagens emocionalmente muito delicadas foram reservadas para revisão antes da publicação pública.
