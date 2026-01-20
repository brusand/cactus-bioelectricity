# 🌵 Cactus Bioelectricity Monitor

Système de monitoring en temps réel des signaux bioélectriques des plantes (cactus) avec interface web et détection automatique des potentiels d'action.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.9+](https://img.shields.io/badge/python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![Arduino](https://img.shields.io/badge/Arduino-Uno-00979D.svg)](https://www.arduino.cc/)

## ✨ Fonctionnalités

- 🔌 **Acquisition haute précision** : Amplification différentielle (AD620/INA128) pour signaux microvolts
- 📊 **Dashboard temps réel** : Interface web responsive avec WebSocket
- ⚡ **Détection automatique** : Classification AP et SWP
- ⏱️ **Horodatage précis** : Synchronisation multi-niveaux
- 🌐 **WiFi** : Accès mobile
- 🔋 **Portable** : 15h autonomie powerbank

## 🚀 Quick Start

```bash
git clone https://github.com/brusand/cactus-bioelectricity.git
cd cactus-bioelectricity
chmod +x scripts/install_raspberry.sh
./scripts/install_raspberry.sh
```

Voir [QUICKSTART.md](QUICKSTART.md) pour guide détaillé.

## 📖 Documentation

- [Guide démarrage rapide](QUICKSTART.md)
- [Hardware](docs/HARDWARE.md)  
- [Setup Raspberry Pi](docs/RASPBERRY_SETUP.md)
- [Alimentation Mac](docs/MAC_POWER.md)

## 🛠️ Matériel

- Raspberry Pi 4 (4GB)
- Arduino Uno
- AD620/INA128 amplificateur
- Électrodes ECG FIAB F301
- Résistances, breadboard
- Powerbank 26800mAh

Prix total: ~150-180€

## 📊 Architecture

```
Cactus → Électrodes → AD620 → Arduino → Raspberry Pi → Dashboard Web
```

## 🔬 Signaux

**Action Potential (AP)**: 40-100mV, 2-30s
**Slow Wave (SWP)**: 10-50mV, minutes-heures

## 📈 Roadmap

- [x] Acquisition + détection
- [x] Interface web temps réel
- [ ] Export CSV/JSON
- [ ] Génération MIDI
- [ ] Multi-plantes

## 📄 Licence

MIT - voir [LICENSE](LICENSE)

## 👤 Auteur

**Bruno** ([@brusand](https://github.com/brusand)) - EEG background, jazz guitarist

## 🙏 Références

Barbosa-Caro & Wudick (2024). "Revisiting plant electric signaling"
