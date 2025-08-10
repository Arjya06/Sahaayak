Sahaayak: Integrated Sign & Braille to Voice Translator
📌 Overview
Sahaayak is a dual-mode assistive mobile application that translates sign language and Braille into spoken voice in real time. Designed with a privacy-first and offline-capable approach, it empowers the Deaf and blind communities with an accessible, user-friendly communication tool.

🎯 Features
Sign-to-Voice Translation

Real-time recognition using MediaPipe + CNN-Transformer.

Works offline for privacy and speed.

Braille-to-Voice Translation

Braille recognition with YOLO/RetinaNet object detection.

Supports Grade 1 and plans for Grade 2 Braille.

Text-to-Speech Options

Offline native TTS for quick use.

Optional premium cloud voices for higher quality.

Translation Saving

Save recognized translations for later access.

Inclusive & Modular Design

Supports multiple sign languages and Braille standards.

🛠️ Tech Stack
Software
Frontend & App Framework

Text-to-Speech Engine

Image Processing & Preprocessing

Programming Languages (Python, Java/Kotlin, Swift)

Hardware
Smartphone Camera

Android / iOS Device

Lighting Enhancer (optional)

Portable Braille Pad / Paper

📐 Architecture
Sign-to-Voice Workflow
Camera captures sign gestures.

Keypoints extracted via MediaPipe.

CNN-Transformer model processes input.

Recognized text converted to speech.

Braille-to-Voice Workflow
Image capture of Braille text.

Image preprocessing (deskew, normalize).

YOLO/RetinaNet model detects Braille characters.

Recognized text converted to speech.

📊 Diagrams
Software Used

Hardware Used

Class Diagram (TranslationApp → Sign Module / Braille Module / Speech Module)

User Flow (Choose mode → Recognize → Speak → Save)

🚀 Development Roadmap
Phase 1 (MVP)
ASL alphabet recognition.

Grade 1 Braille on single-sided paper.

Phase 2
Expand SLR vocabulary (100–200 words).

Add Grade 2 Braille with contractions.

Phase 3
Continuous sentence-level recognition.

Multi-language support for sign and Braille.

📦 Installation
bash
Copy
Edit
# Clone the repository
git clone https://github.com/your-username/sahaayak.git

# Navigate into the project
cd sahaayak

# Install dependencies
npm install  # or pip install -r requirements.txt depending on stack

# Run the app
npm start    # or flutter run / react-native run-android
👥 Contributing
We welcome contributions from developers, designers, and accessibility advocates.
Please check the CONTRIBUTING.md file for guidelines.

📜 License
This project is licensed under the MIT License – see the LICENSE file for details.

❤️ Acknowledgements
Deaf and blind community members who provided feedback.

Open-source libraries like MediaPipe, YOLO, and Transformer architectures.

