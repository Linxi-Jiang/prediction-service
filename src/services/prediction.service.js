const ort = require("onnxruntime-node");
const path = require("path");
const fs = require("fs");
const Prediction = require("../models/prediction.model");

// Rutas de los archivos del modelo
const modelPath = path.join(
    __dirname, "../../modelo/modelo.onnx"
);

const normPath = path.join(
    __dirname, "../../modelo/normalizacion.json"
);

// Cargar parámetros de normalización
const norm = JSON.parse(
    fs.readFileSync(normPath, "utf8")
);

let session;
const MODEL_VERSION = "v1.0";

// Inicializar el modelo
async function initModel() {
    session = await ort.InferenceSession.create(modelPath);
    console.log("Modelo ONNX cargado correctamente");
}

// Obtener nombres de las características
function getFeatures() {
    return norm.features;
}

// Realizar predicción y guardarla
async function predict(features, meta = {}) {

    // Validar entrada
    if (
        !Array.isArray(features) ||
        features.length !== norm.mean.length ||
        !features.every(v =>
            typeof v === "number" && Number.isFinite(v)
        )
    ) {
        const error = new Error(
            `Se esperan ${norm.mean.length} valores numéricos`
        );

        error.status = 400;
        throw error;
    }

    // Iniciar medición del tiempo
    const inicio = performance.now();

    // Normalizar las entradas
    const datos = features.map((valor, i) =>
        (valor - norm.mean[i]) / norm.scale[i]
    );

    // Construir tensor de entrada
    const tensor = new ort.Tensor(
        "float32",
        Float32Array.from(datos),
        [1, datos.length]
    );

    // Ejecutar inferencia
    const resultado = await session.run({
        [session.inputNames[0]]: tensor
    });

    // Calcular latencia
    const latencyMs = Number(
        (performance.now() - inicio).toFixed(2)
    );

    const prediction = resultado[session.outputNames[0]].data[0];

    // Guardar en MongoDB
    const doc = await Prediction.create({
        dataId: meta.dataId ?? null,
        features: features,
        prediction: prediction,
        featureCount: meta.featureCount ?? features.length,
        source: meta.source ?? null,
        correlationId: meta.correlationId ?? null,
        latencyMs: latencyMs,
        modelVersion: MODEL_VERSION
    });

    // Devolver los valores
    return {
        predictionId: doc._id.toString(),
        prediction: prediction,
        timestamp: doc.createdAt.toISOString(),
        latencyMs: latencyMs
    };
}
// Saber si el modelo está cargado
function isReady() {
    return Boolean(session);
}

// Versión del modelo
function getModelVersion() {
    return MODEL_VERSION;
}

module.exports = {
    initModel,
    getFeatures,
    predict,
    isReady,
    getModelVersion
};