# 🔧 Configuration Matérielle

## Circuit AD620/INA128

```
Cactus Électrode 1 → AD620 Pin 3 (IN+)
                  ↓ [10kΩ résistance vers GND]
Cactus Électrode 2 → AD620 Pin 2 (IN-)

Arduino 5V → [470µF condensateur] → AD620 Pin 7 (V+)
Arduino GND → AD620 Pin 4 (V-), Pin 5 (REF)
AD620 Pin 1-8 : [1kΩ résistance] → Gain 50
AD620 Pin 6 (OUT) → Arduino A0
```

## Schéma connexions

### Module AD8232 + Câbles

```
Électrode 1 (snap) ──[Câble rouge]──> Breadboard ──> AD620 Pin 3
Électrode 2 (snap) ──[Câble jaune]──> Breadboard ──> AD620 Pin 2
```

## Liste composants

| Composant | Quantité | Prix |
|-----------|----------|------|
| AD620ANZ ou INA128PA | 2 (backup) | 12€ |
| Électrodes FIAB F301 | 10 | 15€ |
| Résistance 1kΩ | 2 | <1€ |
| Résistance 10kΩ | 2 | <1€ |
| Condensateur 470µF | 2 | <1€ |
| Breadboard 830pts | 1 | 5€ |
| Jumpers | 20+ | 3€ |

## Alimentation

Powerbank → Raspberry Pi (USB-C) → Arduino (USB-A/B)

Consommation totale: ~5.5W (15h autonomie sur 26800mAh)
