#!/bin/bash
# Installation automatique Cactus Bioelectricity Monitor
# Pour Raspberry Pi OS

echo "🌵 CACTUS BIOELECTRICITY - Installation"
echo "========================================"

# Update système
echo "📦 Mise à jour système..."
sudo apt update && sudo apt upgrade -y

# Dépendances
echo "📚 Installation dépendances..."
sudo apt install -y python3-pip python3-serial python3-numpy git vim htop

# Packages Python
echo "🐍 Installation packages Python..."
pip3 install --break-system-packages -r backend/requirements.txt

# Configuration Serial
echo "🔌 Configuration Serial..."
sudo usermod -a -G dialout $USER
sudo raspi-config nonint do_serial 2
sudo raspi-config nonint do_serial_hw 0

# Timezone
echo "🕐 Configuration timezone..."
sudo timedatectl set-timezone Europe/Paris

echo ""
echo "✅ Installation terminée !"
echo "⚠️  Redémarre avec: sudo reboot"
