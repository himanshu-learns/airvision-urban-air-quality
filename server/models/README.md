# AIRVISION Server-Side Model Artifact Directory

Place your exported JavaScript-compatible Random Forest regression artifact at:

`server/models/random_forest_c6h6.json`

Until this file is provided, `POST /api/predict` validates all eight input features on the server and returns `MODEL_NOT_CONNECTED` without generating synthetic predictions.

## Expected JSON Artifact Schema

```json
{
  "model_type": "random_forest_regressor",
  "model_name": "RandomForestRegressor",
  "model_version": "1.0.0",
  "feature_order": [
    "PT08.S1(CO)",
    "PT08.S2(NMHC)",
    "PT08.S3(NOx)",
    "PT08.S4(NO2)",
    "PT08.S5(O3)",
    "T",
    "RH",
    "AH"
  ],
  "trees": [
    {
      "children_left": [1, -1, -1],
      "children_right": [2, -1, -1],
      "feature": [1, -2, -2],
      "threshold": [950.0, -2.0, -2.0],
      "value": [0.0, 5.2, 14.8]
    }
  ]
}
```
