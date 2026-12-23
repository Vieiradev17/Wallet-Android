# Wallet Android — Carteira Digital (React + Capacitor)

Aplicativo de carteira digital para Android com visual **OLED `#000000`** e experiência **edge-to-edge** (preenchendo até a barra de status e a barra de navegação), inspirado no Google Wallet com pilha interativa de cartões e passes.

> Projeto de portfólio focado em UI/UX mobile, gestos nativos na WebView, animações 3D e empacotamento híbrido com Capacitor.

## ✨ Funcionalidades

- **Pilha interativa de cartões e passes**: toque ou deslize para elevar qualquer cartão, ingresso ou passe de transporte ao foco.
- **Gestos nativos**: arraste horizontal para alternar o cartão principal e gavetas (drawers) que acompanham o dedo verticalmente para fechar.
- **Efeito 3D e reflexo especular**: inclinação dinâmica acompanhando o toque/mouse no cartão em foco.
- **Simulação de pagamento NFC & QR Code**:
  - Escolha de valor e estabelecimento
  - Confirmação biométrica simulada (Digital / Facial)
  - Feedback sonoro sutil via Web Audio API
  - Registro automático no histórico de movimentações
- **Gestão completa de passes**:
  - Adicionar cartões (Crédito, Débito, Múltiplo), **VR/VA**, transporte e ingressos
  - Bandeiras suportadas: Mastercard, Visa, Elo, Amex, Hipercard, Cabal, Alelo, Caju, Pluxee, entre outras
  - Edição inline de nome, emissor e cor/gradiente
  - Congelar/descongelar cartão temporariamente e definir cartão principal
- **Persistência local**: salvamento automático via `localStorage`.
- **Android Edge-to-Edge real**: integrado com Capacitor e `WindowCompat.setDecorFitsSystemWindows(false)` para fundo preto absoluto de ponta a ponta.

## 🛠️ Tecnologias

- **React** + **Vite**
- **Tailwind CSS v4**
- **Lucide React** (ícones)
- **Capacitor** (empacotamento nativo Android / APK)
- **Web Audio API** (feedback sonoro)

## 🚀 Como rodar localmente

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/wallet-android.git
cd wallet-android

# 2. Instale as dependências
npm install

# 3. Rode o servidor de desenvolvimento
npm run dev
```

## 📱 Como gerar o APK (Android)

```bash
npm run build
npx cap sync android
npx cap open android
```

No **Android Studio**: `Build → Build Bundle(s) / APK(s) → Build APK(s)`.

## 📸 Capturas de tela

*(Adicione aqui 2 ou 3 prints ou um GIF curto do app rodando no celular — ex.: tela principal, pagamento NFC e gaveta de adicionar cartão.)*

## 📄 Aviso

Todos os números de cartão, CVVs, saldos e QR Codes exibidos são **fictícios**, criados apenas para fins de demonstração visual e portfólio.
