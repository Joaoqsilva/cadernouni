
# 🏗️ Guia de Acompanhamento do Build (CadernoUni)

Para que o aplicativo funcione no seu Windows, ele precisa passar por 4 etapas. 
Acompanhe no seu terminal e compare com este guia:

### 1️⃣ Etapa: Compilação do Site
* **O que acontece:** O Vite transforma seu código em arquivos legíveis pelo navegador.
* **No terminal:** `✓ built in X.Xs`
* **Status:** 🟢 Rápido.

### 2️⃣ Etapa: Download do "Motor" (Electron)
* **O que acontece:** O computador baixa o núcleo do programa (138MB).
* **No terminal:** Uma barra de progresso como esta: `[=======---] 70%`
* **ATENÇÃO:** **Não aperte Ctrl+C nesta etapa!** Se cancelar, o arquivo corrompe e dá o erro de "Zip Inválido".
* **Status:** 🔵 Depende da sua internet.

### 3️⃣ Etapa: Empacotamento
* **O que acontece:** O site e o motor são unidos em um só programa.
* **No terminal:** `packaging  platform=win32 arch=x64`
* **Status:** 🟡 Médio.

### 4️⃣ Etapa: Finalização
* **O que acontece:** Os arquivos aparecem na pasta `dist_electron`.
* **No terminal:** O prompt volta a ficar livre para digitar.
* **Status:** ✅ Concluído!

---
**Dica:** Se a barra de progresso parar por muito tempo, pode ser apenas a sua internet. Espere pelo menos 2 minutos antes de decidir que travou.
