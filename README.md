# 📓 CadernoUni — Caderno Digital Universitário

Um caderno digital universitário com visual hiper-realista de caderno físico espiralado, construído com React 18 + TypeScript + Vite.

## ✨ Funcionalidades

### Core
- **Editor rico** com fonte manuscrita (Caveat) alinhada às linhas pautadas
- **Desenho livre** com caneta, marca-texto e borracha sobre as páginas
- **Navegação de páginas** com animações suaves
- **Busca global** em todos os cadernos e páginas
- **Auto-save** a cada 2 segundos

### Universitário
- **Múltiplos cadernos** organizados por matéria com cores
- **Seções/Capítulos** dentro de cada caderno
- **Índice automático** gerado a partir dos títulos das páginas
- **Marcadores** (estrela) e **tags** (Exame, Leitura, Importante, Revisão)
- **Equações LaTeX** via KaTeX
- **Flashcards** com flip 3D e exportação Anki-compatible JSON
- **Tarefas/Agenda** com datas de entrega
- **Anexos** (imagens, áudio via MediaRecorder)
- **Modo Apresentação** (slideshow de páginas)
- **Exportar/Importar** dados em JSON
- **Modo escuro** para estudo noturno

### Design
- Textura de papel amarelado envelhecido
- Espiral metálica 3D
- Linhas pautadas azuis + margem vermelha
- Efeito de dobra nas bordas
- Zoom (Ctrl + scroll)

## 🛠️ Tecnologias

- **React 18** + **TypeScript**
- **Vite** — Build ultrarrápido
- **Tailwind CSS 4** — Estilos utilitários
- **Zustand** — State management
- **IndexedDB** (via idb) — Persistência offline
- **Tiptap** — Editor rich text
- **KaTeX** — Renderização de fórmulas LaTeX
- **Lucide React** — Ícones
- **PWA** — Instalável em mobile/desktop

## 🚀 Como usar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
|--------|------|
| `Ctrl + →` | Próxima página |
| `Ctrl + ←` | Página anterior |
| `Ctrl + D` | Alternar modo desenho/texto |
| `Ctrl + K` | Busca global |
| `Ctrl + Z` | Desfazer |
| `Ctrl + Y` | Refazer |
| `Ctrl + Scroll` | Zoom in/out |

## 📦 Deploy

O projeto está pronto para deploy no **Vercel** ou **Netlify**:

```bash
npm run build
# A pasta `dist/` contém o build estático
```

## 📄 Licença

MIT
