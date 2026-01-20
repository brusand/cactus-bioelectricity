# 💻 Alimentation Raspberry Pi depuis MacBook Pro

## ⚡ Puissance disponible

### Ports USB MacBook Pro

```
USB 2.0 (MacBook <2012) :
• 5V @ 0.5A (500mA)
• ⚠️ Insuffisant (besoin 540mA)

USB 3.0 (MacBook Pro 2012-2015) :
• 5V @ 0.9A (900mA)  
• ✅ Suffisant

USB 3.1 / Thunderbolt 3 (MacBook Pro 2016+) :
• 5V @ 1.5A minimum
• ✅ Largement suffisant

USB-C (MacBook Air M1/M2) :
• 5V @ 3A
• ✅ Excellent
```

## 🔌 Câblage

```
MacBook Pro (USB-A ou USB-C)
    ↓ [Câble USB]
Raspberry Pi B+ (micro-USB)
    ↓ [Câble USB-A vers USB-B]
Arduino Uno
    ↓
Circuit AD620
    ↓
🌵 Cactus
```

## ✅ Configuration

### 1. Branchement

```
1. Raspberry Pi ÉTEINT
2. Branche câble micro-USB : Mac → Raspberry Pi
3. LED rouge (power) s'allume sur Raspberry
4. LED verte (activité) clignote après 10-20s
5. Attends 2 minutes (premier boot)
```

### 2. Partage connexion (optionnel)

```
Sur Mac :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Préférences Système → Partage
2. ✅ Partage Internet
3. Partager depuis : Wi-Fi
4. Vers : RNDIS/Ethernet Gadget (Raspberry Pi)
5. Active

Raspberry Pi obtient IP : 192.168.2.2
SSH depuis Mac : ssh pi@192.168.2.2
```

### 3. Prévenir mise en veille Mac

```bash
# Terminal Mac

# Empêche veille temporaire
caffeinate -d

# Ou pendant exécution script
caffeinate -d python3 ton_script.py

# Ou dans Préférences Système :
# Économiseur d'énergie → Décocher "Mise en veille"
```

## ⚠️ Limitations

### Symptômes sous-alimentation

```
SIGNES :
• Raspberry Pi reboot aléatoires
• Arduino perd connexion Serial
• LED rouge/jaune sur HDMI
• Écran affiche "éclair" jaune

VÉRIFICATION :
ssh pi@raspberrypi.local
vcgencmd get_throttled

Si != 0x0 → Sous-alimentation détectée
```

### Solutions

```
✅ Utilise port USB 3.0+ (pas USB 2.0)
✅ Ferme applications gourmandes Mac
✅ Débranche autres périphériques USB Mac
✅ Utilise câble USB court et de qualité
⚠️ Si problème persiste → Passe sur powerbank
```

## 📊 Comparaison alimentation

```
┌──────────────────┬─────────┬──────────┬──────────┐
│    SOURCE        │ COURANT │ MOBILITÉ │ STABILITÉ│
├──────────────────┼─────────┼──────────┼──────────┤
│ Mac USB 2.0      │ 500mA   │   ★★★    │   ★★☆    │
│ Mac USB 3.0      │ 900mA   │   ★★★    │   ★★★    │
│ Mac USB-C        │ 3000mA  │   ★★★    │   ★★★★★  │
│ Powerbank 26800  │ 3000mA  │   ★★★★★  │   ★★★★   │
│ Secteur 5V/2A    │ 2000mA  │   ☆☆☆    │   ★★★★★  │
└──────────────────┴─────────┴──────────┴──────────┘

POUR DÉVELOPPEMENT : Mac USB ⭐
POUR AUTONOMIE : Powerbank ⭐
```

## 🎯 Workflow recommandé

### Phase développement

```
1. Mac USB → Raspberry Pi
2. SSH depuis Terminal Mac
3. Code sur Mac (VS Code Remote)
4. Run scripts sur Raspberry
5. Dashboard sur Mac browser

AVANTAGES :
✅ Tous outils sur même machine
✅ Pas besoin recharger powerbank
✅ Debug facile
✅ Transfert fichiers simple
```

### Phase tests autonomie

```
1. Code finalisé
2. Débranche Raspberry du Mac
3. Branche sur powerbank
4. Système 100% autonome
5. Accès via WiFi (dongle)

AVANTAGES :
✅ Mobile
✅ Portable extérieur
✅ Démos
✅ Longue autonomie (42h)
```

## ✅ Checklist premier démarrage

```
MATÉRIEL :
□ MacBook Pro avec port USB 3.0+
□ Raspberry Pi B+
□ Carte SD (16GB+) avec OS
□ Câble USB Mac → Raspberry (micro-USB)
□ Arduino Uno
□ Câble USB Raspberry → Arduino

LOGICIEL MAC :
□ Arduino IDE installé
□ VS Code + Remote SSH (optionnel)
□ Terminal (natif macOS)

BRANCHEMENT :
□ Mac → Raspberry : câble branché
□ Raspberry → Arduino : câble branché
□ LED rouge Raspberry : allumée ✅
□ LED verte Raspberry : clignote ✅

CONNEXION :
□ SSH fonctionne : ssh pi@raspberrypi.local
□ Arduino détecté : ls /dev/ttyACM0
□ Serveur démarre : python3 backend/app.py
□ Dashboard accessible : http://raspberrypi.local:5000

SYSTÈME OPÉRATIONNEL ! 🎉
```

## 💡 Astuces

### Économie batterie Mac

```bash
# Réduit luminosité écran
# Ferme apps inutiles
# Utilise caffeinate avec timeout
caffeinate -t 3600 -d  # 1 heure max
```

### Monitoring consommation

```bash
# Sur Raspberry Pi
vcgencmd measure_volts  # Voltage
vcgencmd measure_temp   # Température
vcgencmd get_throttled  # Sous-alimentation

# Logs continus
watch -n 5 'vcgencmd measure_volts && vcgencmd get_throttled'
```

### Backup avant switch powerbank

```bash
# Sauvegarde projet
cd /home/pi
tar -czf cactus-backup.tar.gz cactus-midi-complete/

# Copie sur Mac
scp pi@raspberrypi.local:~/cactus-backup.tar.gz ~/Downloads/
```

---

**Développement confortable avec Mac, autonomie avec powerbank !** 💻🔋
