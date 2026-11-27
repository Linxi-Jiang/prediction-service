const predictionService = require("../services/prediction.service");

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    try {
        const { features } = req.body || {};

        const { prediction, latencyMs } =
            await predictionService.predict(features);

        res.status(201).json({
            predictionId: null,                  // se rellenará en la tarea 5 (MongoDB)
            prediction: prediction,
            timestamp: new Date().toISOString(),
            latencyMs: latencyMs
        });

    } catch (error) {
        console.error(error);

        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al ejecutar la predicción"
        });
    }
}

// Comprobar que el servicio está vivo
function health(req, res) {
    res.json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar que el modelo está listo
function ready(req, res) {
    if (predictionService.isReady()) {
        return res.json({
            ready: true,
            modelVersion: predictionService.getModelVersion()
        });
    }

    res.status(503).json({
        ready: false,
        modelVersion: predictionService.getModelVersion(),
        message: "Model is not ready"
    });
}

module.exports = {
    getFeatures,
    predict,
    health,
    ready
};