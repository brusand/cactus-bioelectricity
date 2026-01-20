# 💻 Setup Raspberry Pi

## Installation OS

1. Télécharge Raspberry Pi Imager
2. OS : Raspberry Pi OS Lite (64-bit)
3. Configure hostname, SSH, timezone
4. Flash carte SD

## Premier boot

```bash
ssh pi@raspberrypi.local

# Clone projet
git clone https://github.com/brusand/cactus-bioelectricity.git
cd cactus-bioelectricity

# Installation
./scripts/install_raspberry.sh

# Reboot
sudo reboot
```

## Test connexion

```bash
# Vérifie Arduino
ls -la /dev/ttyACM0

# Test Serial
python3 -c "import serial; print('OK')"
```

## Lancement serveur

```bash
cd ~/cactus-bioelectricity/backend
python3 app.py
```

Dashboard : http://raspberrypi.local:5000
