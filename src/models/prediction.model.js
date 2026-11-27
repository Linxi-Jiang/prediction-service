const mongoose = require("mongoose");

const PredictionSchema = new mongoose.Schema(
    {
        // Trazabilidad: de qué dato viene la predicción (meta.dataId)
        dataId: { type: String, default: null },

        // Entrada y salida del modelo
        features: { type: [Number], required: true },
        prediction: { type: Number, required: true },

        // Metadatos de la petición
        featureCount: { type: Number },
        source: { type: String, default: null },
        correlationId: { type: String, default: null },

        // Información técnica
        latencyMs: { type: Number },
        modelVersion: { type: String }
    },
    {
        timestamps: true   // añade createdAt y updatedAt automáticamente
    }
);

module.exports = mongoose.model("Prediction", PredictionSchema);