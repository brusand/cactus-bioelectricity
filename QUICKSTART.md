# ⚡ Guide Démarrage Rapide

## 🎯 En 5 étapes

### 1️⃣ Prépare Raspberry Pi (15 min)

```bash
# Sur Mac : Flashe carte SD avec Raspberry Pi Imager
# OS : Raspberry Pi OS Lite (64-bit)
# Active SSH, configure user/password

# Boot Raspberry Pi
ssh pi@raspberrypi.local

# Install dépendances
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip git
pip3 install -r requirements.txt
sudo usermod -a -G dialout pi
sudo reboot
```

### 2️⃣ Upload firmware Arduino (5 min)

```bash
# Sur Mac
# 1. Ouvre Arduino IDE
# 2. Ouvre firmware/acquisition/acquisition.ino
# 3. Board : Arduino Uno
# 4. Upload (Cmd+U)
```

### 3️⃣ Monte circuit (10 min)

```
AD620 sur breadboard :
• Pin 1-8 : Résistance 1kΩ (gain 50)
• Pin 2 : Électrode 2 cactus (IN-)
• Pin 3 : Électrode 1 cactus + 10kΩ vers GND (IN+)
• Pin 4,5 : GND
• Pin 6 : Arduino A0 (OUT)
• Pin 7 : 5V via condensateur 470µF (V+)
```

### 4️⃣ Lance serveur (2 min)

```bash
# Sur Raspberry Pi
cd cactus-midi-complete/backend
python3 app.py

# Serveur démarre sur port 5000
```

### 5️⃣ Ouvre dashboard (1 min)

```
Sur Mac browser :
http://raspberrypi.local:5000

OU

Sur Mobile (même WiFi) :
http://raspberrypi.local:5000
```

## ✅ Checklist validation

```
□ LED rouge Raspberry allumée
□ LED verte Raspberry clignote
□ Arduino détecté : ls /dev/ttyACM0
□ Serveur affiche "✅ Monitoring started"
□ Dashboard charge (badge vert "Connecté")
□ Graphique s'affiche
□ Calibration démarre (60s countdown)
□ Après calibration : baseline affichée
□ Touche cactus → pic visible sur graphique
□ Événement AP détecté et affiché

TOUS ✅ → SYSTÈME OPÉRATIONNEL ! 🎉
```

## 🔧 Troubleshooting rapide

### Dashboard ne charge pas
```bash
# Vérifie IP Raspberry
hostname -I

# Vérifie serveur lancé
ps aux | grep python3

# Relance serveur
cd ~/cactus-midi-complete/backend
python3 app.py
```

### Arduino non détecté
```bash
# Liste ports
ls /dev/ttyACM*

# Si vide, vérifie connexion USB
# Ou redémarre Arduino
```

### WebSocket déconnecté
```bash
# Redémarre serveur
# Ctrl+C pour stopper
# python3 app.py pour relancer
```

## 📱 Accès mobile

### Via WiFi existant (simple)

```bash
# Sur Raspberry Pi
sudo raspi-config
# System Options → Wireless LAN
# SSID + Password
# Reboot

# Mobile + Raspberry sur même WiFi → OK
# URL : http://raspberrypi.local:5000
```

### Via dongle WiFi (si acheté)

```bash
# Insère dongle TP-Link dans port USB Raspberry
# Même config raspi-config ci-dessus
# Fonctionne automatiquement
```

## ⚡ Commandes utiles

```bash
# Voir logs Arduino en direct
python3 -c "from core.serial_reader import CactusSerialReader; import time; r = CactusSerialReader(); [time.sleep(0.1) or r.update() for _ in range(1000)]"

# Tester connexion Serial
python3 -c "import serial; s = serial.Serial('/dev/ttyACM0', 115200); print(s.readline())"

# Check voltage Raspberry
vcgencmd measure_volts

# Check température
vcgencmd measure_temp

# Arrêter serveur
# Ctrl+C dans terminal où app.py tourne
```

## 🎯 Prochaines étapes

```
✅ Système fonctionne
    ↓
💡 Ajoute dongle WiFi → Accès mobile
    ↓
💡 Configure powerbank → Autonomie
    ↓
💡 Teste expériences AP/SWP
    ↓
💡 Développe fonctions avancées (MIDI, export, etc.)
```

## 📖 Documentation complète

- `README.md` : Documentation principale
- `docs/MAC_POWER.md` : Alimentation depuis Mac
- Firmware Arduino : `firmware/acquisition/acquisition.ino`
- Backend Python : `backend/app.py` et `backend/core/serial_reader.py`

---

**Bon monitoring ! 🌵⚡**
