# AIRVISION 🌍
### AI-Powered Urban Air Quality Intelligence

**AIRVISION is a Machine Learning-powered air quality prediction platform that estimates Benzene (C6H6) concentration using chemical sensor data.**

It combines environmental sensor data, Random Forest Regression, a Node.js prediction backend, and an interactive 3D web experience to make air quality analysis more accessible.

---

## 📌 About the Project

Air pollution is one of the major environmental challenges facing cities around the world.

Environmental monitoring systems generate large amounts of sensor data, but interpreting these measurements and estimating pollutant concentrations requires analytical techniques and machine learning models.

AIRVISION explores how Artificial Intelligence and Machine Learning can transform multisensor environmental readings into meaningful air quality insights.

The platform uses eight environmental sensor measurements to estimate Benzene concentration in micrograms per cubic meter (µg/m³).

## 🎯 Why AIRVISION?

We developed AIRVISION to explore three important questions:

- Can chemical sensor readings be used to estimate pollutant concentrations?
- Can Machine Learning make environmental sensor data more useful and accessible?
- Can an interactive platform make complex environmental information easier to understand?

Our goal is to explore how AI and environmental data can work together to support better environmental monitoring, research and awareness.

---

## ✨ Key Features

- **AI-Powered Prediction:** Estimates Benzene concentration using a trained Random Forest model.
- **Multisensor Analysis:** Uses eight chemical sensor and environmental measurements.
- **Real-Time Model Inference:** Processes user-submitted sensor readings through a Node.js backend.
- **Interactive 3D India Map:** Provides an immersive geographical visualization experience.
- **Animated Environment:** Includes atmospheric cloud animations and interactive visual elements.
- **Analytics Dashboard:** Explores historical air quality patterns.
- **Model Comparison:** Includes Linear Regression, Random Forest and Support Vector Regression experiments.
- **Prediction Results:** Displays predicted concentration, model version and inference time.
- **Backend Validation:** Rejects missing, unexpected and invalid sensor inputs.

---

## 🧠 How AIRVISION Works

AIRVISION follows a sensor-to-prediction architecture.

```text
       Environmental Sensor Readings
                    |
                    v
            Eight Input Features
                    |
                    v
              Input Validation
                    |
                    v
              Node.js Backend
                    |
                    v
          Random Forest Regression
                (300 Trees)
                    |
                    v
          Benzene Concentration
                    |
                    v
             AIRVISION Dashboard
```

### 1. Dataset Collection

We use the UCI Air Quality dataset.

**Dataset:** [UCI Air Quality Dataset](https://archive.ics.uci.edu/dataset/360/air+quality)

Dataset characteristics:

| Property | Information |
|---|---|
| Source | UCI Machine Learning Repository |
| Original CSV rows | 9,471 |
| Cleaned observations | 9,357 |
| Available Benzene targets | 8,991 |
| Recording period | March 2004 – April 2005 |
| Prediction target | Benzene (C6H6) |
| Target unit | µg/m³ |

The dataset contains hourly measurements collected at an urban roadside monitoring station in Italy.

### 2. Data Preprocessing

Before training, we performed:

- Dataset inspection and exploratory data analysis.
- Removal of completely empty rows and columns.
- Handling of missing-value markers (`-200`).
- Missing-value analysis.
- Selection of sensor and environmental features.
- Chronological training, validation and testing splits.
- Time-series analysis and feature engineering.

We retained 8,991 observations with valid Benzene targets and complete selected sensor inputs.

### 3. Machine Learning Development

We experimented with three regression algorithms:

1. Linear Regression
2. Random Forest Regression
3. Support Vector Regression (SVR)

We evaluated the models using:

- MAE — Mean Absolute Error
- RMSE — Root Mean Squared Error
- R² — Coefficient of Determination

Random Forest achieved the strongest performance in our sensor-based prediction experiments.

### 4. Model Training

Our final Random Forest configuration:

| Parameter | Value |
|---|---|
| Algorithm | Random Forest Regressor |
| Number of trees | 300 |
| Minimum samples per leaf | 2 |
| Random state | 42 |
| Input features | 8 |
| Prediction target | C6H6(GT) |

The model was trained using 7,642 training and validation observations combined.

The final 1,349 observations were kept separate for testing.

### 5. Model Export and Integration

The original model was trained using Python and Scikit-learn and saved in Joblib format.

To integrate it with our Node.js backend, we converted its 300 decision trees into a JavaScript-compatible JSON artifact.

The exported model contains:

- Left and right child node information.
- Feature indexes.
- Decision thresholds.
- Leaf prediction values.

We verified the exported model against the original Python model using 25 unseen observations.

**Conversion verification:**

- Python decision trees: 300
- JSON decision trees: 300
- Maximum absolute prediction difference: approximately 1.03 × 10⁻¹³
- Prediction parity within 0.0001 tolerance: Passed

This verification confirmed that the JavaScript model evaluator preserves the original Python model's predictions for the tested observations.

### 6. Backend Integration

AIRVISION uses a Node.js and Express.js backend to execute model predictions.

| API Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Checks backend and model status |
| `/api/predict` | POST | Generates Benzene predictions |

The backend:

- Validates all eight sensor input features.
- Rejects missing and unexpected features.
- Checks numerical values for validity.
- Loads the Random Forest JSON artifact.
- Evaluates all 300 decision trees.
- Calculates the average tree prediction.
- Returns the predicted Benzene concentration.

All model inference happens on the server side.

---

## 📊 Input Features

The model uses eight sensor and environmental measurements.

| Feature | Description |
|---|---|
| PT08.S1(CO) | CO-targeted chemical sensor response |
| PT08.S2(NMHC) | NMHC-targeted chemical sensor response |
| PT08.S3(NOx) | NOx-targeted chemical sensor response |
| PT08.S4(NO2) | NO2-targeted chemical sensor response |
| PT08.S5(O3) | Ozone-targeted chemical sensor response |
| T | Temperature |
| RH | Relative Humidity |
| AH | Absolute Humidity |

**Prediction Output:**

Benzene concentration (C6H6) in µg/m³.

---

## 🏆 Machine Learning Results

The final sensor-based Random Forest model was evaluated on 1,349 previously unseen test observations.

| Evaluation Metric | Test Result |
|---|---:|
| MAE | 0.01003 |
| RMSE | 0.02382 |
| R² Score | 0.99998 |

### Model Comparison

Validation results from our sensor-based experiments:

| Model | MAE | RMSE | R² Score |
|---|---:|---:|---:|
| Random Forest | 0.0126 | 0.0514 | 0.9999 |
| SVR | 0.3372 | 0.5982 | 0.9927 |
| Linear Regression | 1.1704 | 1.6494 | 0.9449 |

**Important Research Note:**

These results are based on the historical UCI benchmark dataset.

The exceptionally strong performance is associated with the very strong relationship between the PT08.S2(NMHC) sensor response and the reference Benzene measurements in this dataset.

These scores should not be interpreted as independently established real-world accuracy. Additional validation using independent sensors, monitoring locations and environmental conditions is necessary.

---

## 📈 Additional Time-Series Experiments

Alongside sensor-based Benzene estimation, we also explored time-series analysis and short-term forecasting.

Our experiments included:

- Hourly Benzene concentration analysis.
- Monthly pollution pattern analysis.
- Daily pollution pattern analysis.
- Sensor correlation analysis.
- Lag features.
- Rolling averages.
- One-hour-ahead forecasting.
- Three regression algorithms for forecasting comparison.
- Monthly model performance and prediction bias analysis.

Our one-hour-ahead Random Forest forecasting experiment achieved the following test results:

| Metric | Result |
|---|---:|
| MAE | 1.9113 |
| RMSE | 2.8931 |
| R² Score | 0.7688 |

This forecasting experiment is separate from the sensor-based estimation model currently connected to the prediction API.

---

## 🛠️ Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js / 3D visualization technologies
- Recharts
- Lucide Icons

### Backend

- Node.js
- Express.js
- TypeScript
- REST API

### Machine Learning

- Python
- Scikit-learn
- Random Forest Regression
- Linear Regression
- Support Vector Regression

### Data Science

- Pandas
- NumPy
- Matplotlib
- Seaborn

### Model Integration

- Joblib
- JSON
- JavaScript-based Random Forest inference

### Development Platforms

- Google Colab
- Google AI Studio
- GitHub

---

## 🤖 AI Tools Used

AI-assisted development helped us accelerate research, implementation and debugging.

| AI Tool | Purpose |
|---|---|
| Google AI Studio | Building the AIRVISION frontend, backend structure and application integration |
| ChatGPT | Machine learning guidance, technical explanations, debugging, architecture planning and development assistance |

The dataset processing, model training, evaluation, model export and prediction verification were performed using actual Python and JavaScript code.

AI tools supported the development process; they did not generate the numerical predictions displayed by the deployed model.

---

## 📁 Project Structure

```text
AIRVISION/
│
├── server/
│   ├── models/
│   │   ├── random_forest_c6h6.json
│   │   └── README.md
│   │
│   ├── modelLoader.ts
│   ├── randomForestModel.ts
│   └── validation.ts
│
├── src/
│   ├── components/
│   │   ├── AnalyticsSection.tsx
│   │   ├── DashboardSection.tsx
│   │   ├── DatasetResearchSection.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── IndiaMap3D.tsx
│   │   ├── ModelComparisonSection.tsx
│   │   ├── Navbar.tsx
│   │   ├── PredictionResultCard.tsx
│   │   └── PredictionSection.tsx
│   │
│   ├── data/
│   └── types/
│
├── server.ts
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Before running AIRVISION locally, make sure you have:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
https://github.com/himanshu-learns/airvision-urban-air-quality.git
```

### 2. Navigate to the Project

```bash
cd airvision-urban-air-quality
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Verify the Model Artifact

Make sure the following file exists:

```text
server/models/random_forest_c6h6.json
```

The model artifact is required for prediction functionality.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Open AIRVISION

Open the local development URL displayed in your terminal.

---

## 🔌 Example API Request

### Endpoint

```http
POST /api/predict
Content-Type: application/json
```

### Request Body

```json
{
  "sensor_readings": {
    "PT08.S1(CO)": 1360.0,
    "PT08.S2(NMHC)": 1046.0,
    "PT08.S3(NOx)": 1056.0,
    "PT08.S4(NO2)": 1692.0,
    "PT08.S5(O3)": 1268.0,
    "T": 13.6,
    "RH": 48.9,
    "AH": 0.7578
  }
}
```

### Example Response

```json
{
  "status": "SUCCESS",
  "predicted_benzene_ug_m3": 11.9,
  "unit": "µg/m³",
  "model_name": "RandomForestRegressor",
  "model_version": "1.0.0",
  "inference_ms": 1.64
}
```

The example response is from our verified integration test.

---

## 🤝 Contributing to AIRVISION

AIRVISION is an ongoing learning and research project.

We welcome contributions from:

- Machine Learning Engineers
- Data Scientists
- Frontend Developers
- Backend Developers
- Environmental Researchers
- Students and Open-Source Contributors

### Areas Where You Can Contribute

**1. Machine Learning**
- Improve regression models.
- Experiment with additional algorithms.
- Explore feature engineering.
- Investigate sensor drift and calibration.
- Evaluate models on independent datasets.

**2. Data Science**
- Perform additional exploratory analysis.
- Study environmental patterns.
- Explore additional pollutant datasets.
- Improve time-series forecasting.

**3. Frontend Development**
- Improve the dashboard interface.
- Enhance 3D visualizations.
- Improve mobile responsiveness.
- Create new data visualizations.

**4. Backend Development**
- Improve API performance.
- Strengthen validation and error handling.
- Improve model versioning.
- Explore scalable deployment solutions.

### How to Contribute

1. Fork this repository.
2. Clone your fork.
3. Create a new feature branch.
4. Make your improvements.
5. Test your changes.
6. Submit a Pull Request.

Example:

```bash
git checkout -b feature/your-feature

git add .

git commit -m "Add your feature"

git push origin feature/your-feature
```

Please do not commit API keys, passwords, credentials or private configuration files.

---

## 🔭 Future Scope

AIRVISION is currently a research and development prototype.

Some of our future goals include:

- Integration with live environmental sensors.
- Evaluation on independent air-quality datasets.
- Expansion to additional pollutant predictions.
- Improved sensor calibration and drift detection.
- Advanced short-term air-quality forecasting.
- More interactive geographical visualizations.
- Integration with publicly available environmental monitoring systems.
- Deployment of a scalable environmental intelligence platform.

---

## ⚠️ Limitations

- The current model uses historical measurements from one monitoring location in Italy.
- The dataset covers March 2004 to April 2005.
- The model has not yet been independently validated on live sensors or other geographical locations.
- The 3D India map is a visualization element, not a representation of actual Indian monitoring stations.
- The platform does not currently provide live Indian air-quality measurements.
- Predictions should be interpreted as estimates based on the trained historical model, not official environmental measurements.

---

## 🌱 Why This Project Matters

Environmental data becomes more useful when people can understand and interpret it.

AIRVISION explores the intersection of Artificial Intelligence, Machine Learning, environmental monitoring and interactive visualization.

We want to explore how intelligent systems can help transform complex sensor measurements into more accessible environmental information.

**Building towards a more data-driven understanding of the air we breathe.**

---

## 🙏 Acknowledgements

- [UCI Machine Learning Repository](https://archive.ics.uci.edu/) for the Air Quality dataset.
- [Scikit-learn](https://scikit-learn.org/) for machine learning tools.
- [Google AI Studio](https://aistudio.google.com/) for AI-assisted application development.
- [ChatGPT](https://chatgpt.com/) for AI-assisted technical guidance.
- Open-source developers and contributors.

---

## 📄 License

The AIRVISION source code is licensed under the MIT License.

You are free to use, modify, and distribute the original project code
subject to the terms and conditions of the MIT License.

See the [LICENSE](LICENSE) file for details.

### Dataset Attribution

This project uses the UCI Air Quality dataset.

Original dataset:
- Creator: Saverio Vito
- Year: 2008
- Source: UCI Machine Learning Repository
- DOI: https://doi.org/10.24432/C59K5F
- Dataset License: CC BY 4.0

The exported machine learning model was trained using this
historical dataset. Refer to the original dataset source and
applicable license when using or redistributing it.

Third-party libraries and assets retain their respective licenses.

---

**AIRVISION**

*AI · Machine Learning · Environmental Intelligence*

**Project Status:** Working prototype | Model integration verified

**Built with curiosity, experimentation and AI-assisted engineering.**
