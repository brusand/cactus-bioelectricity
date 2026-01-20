/*
 * CACTUS BIOELECTRICITY MONITOR - Firmware v2.0
 * Avec horodatage précis et format JSON structuré
 * 
 * Auteur: Projet Cactus MIDI
 * Date: 2025-01-01
 */

// ============================================
// CONFIGURATION
// ============================================

const int ANALOG_PIN = A0;
const int SAMPLE_RATE = 50;           // 50 Hz
const int FILTER_SIZE = 30;
const int BUFFER_SIZE = 100;

// Seuils
const float THRESHOLD_AP = 0.030;     // 30mV
const float THRESHOLD_SWP = 0.010;    // 10mV
const float NOISE_THRESHOLD = 0.005;  // 5mV

// ============================================
// VARIABLES GLOBALES
// ============================================

float readings[BUFFER_SIZE];
int readIndex = 0;
float baseline = 0.0;
bool isCalibrating = true;
unsigned long calibrationStart = 0;
const unsigned long CALIBRATION_TIME = 60000; // 1 minute

// Structure événement avec timestamps
struct Signal {
  bool active;
  String type;
  float amplitude;
  float maxVoltage;
  float minVoltage;
  unsigned long startTime;      // millis() au début
  unsigned long peakTime;       // millis() au pic
  unsigned long endTime;        // millis() à la fin
  float riseTime;
  float duration;
};

Signal currentSignal;
unsigned long eventCounter = 0;

// ============================================
// SETUP
// ============================================

void setup() {
  Serial.begin(115200);
  analogReference(DEFAULT);
  
  for (int i = 0; i < BUFFER_SIZE; i++) {
    readings[i] = 0.0;
  }
  
  currentSignal.active = false;
  calibrationStart = millis();
  
  // Message démarrage JSON
  printJsonMessage("info", "CACTUS MONITOR v2.0 - Starting", millis());
  printJsonMessage("info", "Calibration: 60 seconds", millis());
}

// ============================================
// FONCTIONS UTILITAIRES JSON
// ============================================

void printJsonMessage(String level, String message, unsigned long timestamp) {
  Serial.print("{\"type\":\"log\",\"level\":\"");
  Serial.print(level);
  Serial.print("\",\"message\":\"");
  Serial.print(message);
  Serial.print("\",\"timestamp_ms\":");
  Serial.print(timestamp);
  Serial.println("}");
}

void printJsonData(float voltage, float filtered, unsigned long timestamp) {
  Serial.print("{\"type\":\"data\",\"voltage\":");
  Serial.print(voltage, 4);
  Serial.print(",\"filtered\":");
  Serial.print(filtered, 4);
  Serial.print(",\"baseline\":");
  Serial.print(baseline, 4);
  Serial.print(",\"timestamp_ms\":");
  Serial.print(timestamp);
  Serial.println("}");
}

void printJsonEvent(String eventType, Signal &sig) {
  Serial.print("{\"type\":\"event\",\"event_type\":\"");
  Serial.print(eventType);
  Serial.print("\",\"signal_type\":\"");
  Serial.print(sig.type);
  Serial.print("\",\"amplitude\":");
  Serial.print(sig.amplitude, 4);
  Serial.print(",\"max_voltage\":");
  Serial.print(sig.maxVoltage, 4);
  Serial.print(",\"min_voltage\":");
  Serial.print(sig.minVoltage, 4);
  Serial.print(",\"rise_time\":");
  Serial.print(sig.riseTime, 3);
  Serial.print(",\"duration\":");
  Serial.print(sig.duration, 3);
  Serial.print(",\"start_time_ms\":");
  Serial.print(sig.startTime);
  Serial.print(",\"peak_time_ms\":");
  Serial.print(sig.peakTime);
  Serial.print(",\"end_time_ms\":");
  Serial.print(sig.endTime);
  Serial.print(",\"event_id\":");
  Serial.print(eventCounter);
  Serial.println("}");
}

// ============================================
// LECTURE ET FILTRAGE
// ============================================

float readVoltage() {
  int raw = analogRead(ANALOG_PIN);
  return (raw / 1023.0) * 5.0;
}

float readFiltered() {
  float voltage = readVoltage();
  readings[readIndex] = voltage;
  readIndex = (readIndex + 1) % BUFFER_SIZE;
  
  float sum = 0.0;
  for (int i = 0; i < FILTER_SIZE; i++) {
    int idx = (readIndex - i + BUFFER_SIZE) % BUFFER_SIZE;
    sum += readings[idx];
  }
  
  return sum / FILTER_SIZE;
}

// ============================================
// CALIBRATION
// ============================================

void updateCalibration(float voltage) {
  baseline = baseline * 0.99 + voltage * 0.01;
}

// ============================================
// DÉTECTION SIGNAUX
// ============================================

void detectSignal(float voltage, unsigned long timestamp) {
  float delta = voltage - baseline;
  float absDelta = abs(delta);
  
  // DÉMARRAGE DÉTECTION
  if (!currentSignal.active && absDelta > NOISE_THRESHOLD) {
    if (absDelta > THRESHOLD_SWP) {
      currentSignal.active = true;
      currentSignal.startTime = timestamp;
      currentSignal.minVoltage = voltage;
      currentSignal.maxVoltage = voltage;
      currentSignal.amplitude = 0.0;
      currentSignal.type = "UNKNOWN";
      currentSignal.peakTime = 0;
      
      eventCounter++;
      printJsonEvent("start", currentSignal);
    }
  }
  
  // SUIVI DU SIGNAL
  if (currentSignal.active) {
    if (voltage > currentSignal.maxVoltage) {
      currentSignal.maxVoltage = voltage;
      currentSignal.peakTime = timestamp;
    }
    if (voltage < currentSignal.minVoltage) {
      currentSignal.minVoltage = voltage;
    }
    
    currentSignal.amplitude = currentSignal.maxVoltage - currentSignal.minVoltage;
    
    if (currentSignal.peakTime > 0) {
      currentSignal.riseTime = (currentSignal.peakTime - currentSignal.startTime) / 1000.0;
    }
    
    // CLASSIFICATION
    if (currentSignal.amplitude > THRESHOLD_AP && 
        currentSignal.riseTime > 0 && 
        currentSignal.riseTime < 5.0) {
      currentSignal.type = "AP";
    }
    else if (currentSignal.amplitude > THRESHOLD_SWP && 
             currentSignal.riseTime > 30.0) {
      currentSignal.type = "SWP";
    }
    
    // FIN DU SIGNAL
    if (absDelta < NOISE_THRESHOLD && (timestamp - currentSignal.startTime) > 2000) {
      endSignal(timestamp);
    }
  }
}

void endSignal(unsigned long timestamp) {
  currentSignal.endTime = timestamp;
  currentSignal.duration = (currentSignal.endTime - currentSignal.startTime) / 1000.0;
  
  printJsonEvent("end", currentSignal);
  
  currentSignal.active = false;
  baseline = (currentSignal.minVoltage + currentSignal.maxVoltage) / 2.0;
}

// ============================================
// LOOP PRINCIPAL
// ============================================

void loop() {
  unsigned long timestamp = millis();
  float voltage = readFiltered();
  
  // PHASE CALIBRATION
  if (isCalibrating) {
    updateCalibration(voltage);
    
    unsigned long elapsed = timestamp - calibrationStart;
    
    // Message progression (toutes les 10s)
    if (elapsed % 10000 < 20) {  // Fenêtre 20ms autour de 10s
      String msg = "Calibration: " + String((CALIBRATION_TIME - elapsed) / 1000) + "s remaining";
      printJsonMessage("info", msg, timestamp);
    }
    
    // Fin calibration
    if (elapsed >= CALIBRATION_TIME) {
      isCalibrating = false;
      String msg = "Calibration complete. Baseline: " + String(baseline, 4) + "V";
      printJsonMessage("info", msg, timestamp);
    }
  }
  
  // PHASE DÉTECTION
  else {
    // Envoie données toutes les secondes (réduit traffic)
    static unsigned long lastDataSent = 0;
    if (timestamp - lastDataSent >= 1000) {
      printJsonData(voltage, voltage, timestamp);
      lastDataSent = timestamp;
    }
    
    detectSignal(voltage, timestamp);
    
    // Update baseline lent
    if (!currentSignal.active) {
      baseline = baseline * 0.999 + voltage * 0.001;
    }
  }
  
  delay(1000 / SAMPLE_RATE);
}
