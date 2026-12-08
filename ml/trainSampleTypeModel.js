
// const tf = require("@tensorflow/tfjs");
// const fs = require("fs");
// const path = require("path");

// const {
//     loadSampleTypeDataset,
//     fitStandardScaler,
//     transformData
// } = require("./datasetService");

// const {
//     createSampleTypeModel
// } = require("./sampleTypeModel");

// const MODEL_DIRECTORY = path.join(
//     __dirname,
//     "trained-models"
// );

// // const MODEL_PATH = path.join(
// //     MODEL_DIRECTORY,
// //     "sample-type-model.json"
// // );

// const MODEL_PATHS = {
//     0: path.join(
//         MODEL_DIRECTORY,
//         "sample-type-mode0-model.json"
//     ),

//     1: path.join(
//         MODEL_DIRECTORY,
//         "sample-type-mode1-model.json"
//     )
// };

// const LABEL_MAPPING = {
//     0: "Milk",
//     1: "Pure Water",
//     2: "Empty Glass"
// };

// // Reproducible random generator
// function createRandomGenerator(seed = 42) {
//     let value = seed;

//     return function () {
//         value = (value * 16807) % 2147483647;
//         return (value - 1) / 2147483646;
//     };
// }

// function shuffleArray(array, random) {
//     const result = [...array];

//     for (let i = result.length - 1; i > 0; i--) {
//         const j = Math.floor(random() * (i + 1));

//         [result[i], result[j]] = [
//             result[j],
//             result[i]
//         ];
//     }

//     return result;
// }

// // Stratified 80:20 split
// function stratifiedSplit(features, labels) {
//     const random = createRandomGenerator();

//     const classGroups = {};

//     labels.forEach((label, index) => {
//         if (!classGroups[label]) {
//             classGroups[label] = [];
//         }

//         classGroups[label].push(index);
//     });

//     const trainIndices = [];
//     const validationIndices = [];

//     Object.values(classGroups).forEach(indices => {
//         const shuffled = shuffleArray(indices, random);

//         const validationCount = Math.max(
//             1,
//             Math.floor(shuffled.length * 0.2)
//         );

//         validationIndices.push(
//             ...shuffled.slice(0, validationCount)
//         );

//         trainIndices.push(
//             ...shuffled.slice(validationCount)
//         );
//     });

//     return {
//         xTrain: trainIndices.map(i => features[i]),
//         yTrain: trainIndices.map(i => labels[i]),

//         xValidation: validationIndices.map(i => features[i]),
//         yValidation: validationIndices.map(i => labels[i])
//     };
// }

// // Confusion matrix - 3 classes
// function calculateConfusionMatrix(actual, predicted) {
//     const matrix = Array.from(
//         { length: 3 },
//         () => Array(3).fill(0)
//     );

//     actual.forEach((actualLabel, index) => {
//         matrix[actualLabel][predicted[index]]++;
//     });

//     return matrix;
// }

// // Save model weights and metadata
// async function saveModel(model, scaler, validationAccuracy) {
//     if (!fs.existsSync(MODEL_DIRECTORY)) {
//         fs.mkdirSync(MODEL_DIRECTORY, {
//             recursive: true
//         });
//     }

//     const weights = await Promise.all(
//         model.getWeights().map(weight => weight.array())
//     );

//     // const modelData = {
//     //     modelName: "Milk Sample Type Classification",
//     //     version: "1.0.0",
//     //     createdAt: new Date().toISOString(),

//     //     inputFeatures: 18,
//     //     outputClasses: 3,

//     //     architecture: {
//     //         hiddenLayers: [64, 32],
//     //         activation: "relu",
//     //         outputActivation: "softmax",
//     //         dropout: 0.2
//     //     },

//     //     weights,
//     //     scaler,
//     //     labelMapping: LABEL_MAPPING,
//     //     validationAccuracy
//     // };

//     const modelData = {
//         modelName: `Milk Sample Type Classification - Mode ${mode}`,
//         version: "2.0.0",
//         createdAt: new Date().toISOString(),

//         mode,

//         inputFeatures: 18,
//         outputClasses: 3,

//         architecture: {
//             hiddenLayers: [64, 32],
//             activation: "relu",
//             outputActivation: "softmax",
//             dropout: 0.2
//         },

//         weights,
//         scaler,
//         labelMapping: LABEL_MAPPING,
//         validationAccuracy
//     };

//     // fs.writeFileSync(
//     //     MODEL_PATH,
//     //     JSON.stringify(modelData, null, 2)
//     // );

//     // console.log("\nSample type model saved:", MODEL_PATH);
//     fs.writeFileSync(
//         MODEL_PATHS[mode],
//         JSON.stringify(modelData, null, 2)
//     );

//     console.log(
//         "\nSample type model saved:",
//         MODEL_PATHS[mode]
//     );

// }

// // Main training function
// async function trainSampleTypeModel(mode) {
//     let model;

//     let xTrainTensor;
//     let yTrainTensor;
//     let xValidationTensor;
//     let yValidationTensor;

//     let predictionTensor;
//     let evaluationTensors = [];

//     try {
//         console.log("\n================================");
//         console.log("SAMPLE TYPE MODEL TRAINING");
//         console.log("================================");

//         // 1. Load dataset
//         const dataset = loadSampleTypeDataset(mode);

//         console.log("Total samples:", dataset.sampleCount);
//         console.log("Features:", dataset.featureNames.length);
//         console.log("Classes:", dataset.classCount);

//         // 2. Split dataset
//         const split = stratifiedSplit(
//             dataset.features,
//             dataset.labels
//         );

//         console.log(
//             "\nTraining samples:",
//             split.xTrain.length
//         );

//         console.log(
//             "Validation samples:",
//             split.xValidation.length
//         );

//         // 3. Normalize using training data only
//         const scaler = fitStandardScaler(split.xTrain);

//         const xTrain = transformData(
//             split.xTrain,
//             scaler
//         );

//         const xValidation = transformData(
//             split.xValidation,
//             scaler
//         );

//         // 4. Convert to tensors
//         xTrainTensor = tf.tensor2d(xTrain);

//         const yTrainIndexTensor = tf.tensor1d(
//             split.yTrain,
//             "int32"
//         );

//         yTrainTensor = tf.oneHot(
//             yTrainIndexTensor,
//             3
//         );

//         yTrainIndexTensor.dispose();

//         xValidationTensor = tf.tensor2d(xValidation);

//         const yValidationIndexTensor = tf.tensor1d(
//             split.yValidation,
//             "int32"
//         );

//         yValidationTensor = tf.oneHot(
//             yValidationIndexTensor,
//             3
//         );

//         yValidationIndexTensor.dispose();

//         // 5. Create model
//         model = createSampleTypeModel();

//         model.summary();

//         // 6. Train model
//         console.log("\nTraining started...\n");

//         const history = await model.fit(
//             xTrainTensor,
//             yTrainTensor,
//             {
//                 epochs: 100,
//                 batchSize: 32,
//                 shuffle: true,

//                 validationData: [
//                     xValidationTensor,
//                     yValidationTensor
//                 ],

//                 callbacks: {
//                     onEpochEnd: async (epoch, logs) => {
//                         console.log(
//                             `Epoch ${epoch + 1}/100 | ` +
//                             `Loss: ${logs.loss.toFixed(4)} | ` +
//                             `Accuracy: ${(logs.acc * 100).toFixed(2)}% | ` +
//                             `Val Loss: ${logs.val_loss.toFixed(4)} | ` +
//                             `Val Accuracy: ${(logs.val_acc * 100).toFixed(2)}%`
//                         );
//                     }
//                 }
//             }
//         );

//         // 7. Evaluate model
//         const evaluation = model.evaluate(
//             xValidationTensor,
//             yValidationTensor
//         );

//         evaluationTensors = Array.isArray(evaluation)
//             ? evaluation
//             : [evaluation];

//         const evaluationValues = await Promise.all(
//             evaluationTensors.map(tensor => tensor.data())
//         );

//         const validationLoss = evaluationValues[0][0];
//         const validationAccuracy = evaluationValues[1][0];

//         console.log("\n================================");
//         console.log("VALIDATION RESULTS");
//         console.log("================================");

//         console.log(
//             "Validation Loss:",
//             validationLoss.toFixed(4)
//         );

//         console.log(
//             "Validation Accuracy:",
//             (validationAccuracy * 100).toFixed(2) + "%"
//         );

//         // 8. Generate predictions
//         predictionTensor = model.predict(xValidationTensor);

//         const predictionValues = await predictionTensor.array();

//         const predictedLabels = predictionValues.map(
//             probabilities => {
//                 let maxIndex = 0;

//                 probabilities.forEach((value, index) => {
//                     if (value > probabilities[maxIndex]) {
//                         maxIndex = index;
//                     }
//                 });

//                 return maxIndex;
//             }
//         );

//         const confusionMatrix = calculateConfusionMatrix(
//             split.yValidation,
//             predictedLabels
//         );

//         console.log("\nConfusion Matrix:");
//         console.table(confusionMatrix);

//         // 9. Save trained model
//         await saveModel(
//             model,
//             scaler,
//             validationAccuracy,mode
//         );

//         console.log(
//             "\nFinal Training Accuracy:",
//             (history.history.acc.at(-1) * 100).toFixed(2) + "%"
//         );

//         console.log("\nSample type training completed successfully!");

//     } catch (error) {
//         console.error(
//             "\nSample type training error:",
//             error
//         );

//         throw error;

//     } finally {
//         if (xTrainTensor) xTrainTensor.dispose();
//         if (yTrainTensor) yTrainTensor.dispose();

//         if (xValidationTensor) xValidationTensor.dispose();
//         if (yValidationTensor) yValidationTensor.dispose();

//         if (predictionTensor) predictionTensor.dispose();

//         evaluationTensors.forEach(tensor => tensor.dispose());

//         if (model) model.dispose();
//     }
// }

// // trainSampleTypeModel()
// //     .then(() => {
// //         console.log("\nSample type training process finished.");
// //         process.exit(0);
// //     })
// //     .catch(() => {
// //         process.exit(1);
// //     });

// async function trainAllSampleTypeModels() {
//     try {
//         console.log("\n========== MODE 0 TRAINING ==========");

//         await trainSampleTypeModel(0);

//         console.log("\n========== MODE 1 TRAINING ==========");

//         await trainSampleTypeModel(1);

//         console.log(
//             "\nBoth Sample Type models trained successfully!"
//         );

//         process.exit(0);

//     } catch (error) {
//         console.error(
//             "\nSample Type model training failed:",
//             error
//         );

//         process.exit(1);
//     }
// }

// trainAllSampleTypeModels();



const tf = require("@tensorflow/tfjs");
const fs = require("fs");
const path = require("path");

const {
    loadSampleTypeDataset,
    fitStandardScaler,
    transformData
} = require("./datasetService");

const {
    createSampleTypeModel
} = require("./sampleTypeModel");

const MODEL_DIRECTORY = path.join(
    __dirname,
    "trained-models"
);

// Separate model files for each mode
const MODEL_PATHS = {
    0: path.join(
        MODEL_DIRECTORY,
        "sample-type-mode0-model.json"
    ),

    1: path.join(
        MODEL_DIRECTORY,
        "sample-type-mode1-model.json"
    )
};

const LABEL_MAPPING = {
    0: "Milk",
    1: "Pure Water",
    2: "Empty Glass"
};

// Reproducible random generator
function createRandomGenerator(seed = 42) {
    let value = seed;

    return function () {
        value = (value * 16807) % 2147483647;
        return (value - 1) / 2147483646;
    };
}

function shuffleArray(array, random) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));

        [result[i], result[j]] = [
            result[j],
            result[i]
        ];
    }

    return result;
}

// Stratified 80:20 split
function stratifiedSplit(features, labels) {
    const random = createRandomGenerator();

    const classGroups = {};

    labels.forEach((label, index) => {
        if (!classGroups[label]) {
            classGroups[label] = [];
        }

        classGroups[label].push(index);
    });

    const trainIndices = [];
    const validationIndices = [];

    Object.values(classGroups).forEach(indices => {
        const shuffled = shuffleArray(indices, random);

        const validationCount = Math.max(
            1,
            Math.floor(shuffled.length * 0.2)
        );

        validationIndices.push(
            ...shuffled.slice(0, validationCount)
        );

        trainIndices.push(
            ...shuffled.slice(validationCount)
        );
    });

    return {
        xTrain: trainIndices.map(i => features[i]),
        yTrain: trainIndices.map(i => labels[i]),

        xValidation: validationIndices.map(i => features[i]),
        yValidation: validationIndices.map(i => labels[i])
    };
}

// Confusion matrix - 3 classes
function calculateConfusionMatrix(actual, predicted) {
    const matrix = Array.from(
        { length: 3 },
        () => Array(3).fill(0)
    );

    actual.forEach((actualLabel, index) => {
        matrix[actualLabel][predicted[index]]++;
    });

    return matrix;
}

// Save model weights and metadata
async function saveModel(
    model,
    scaler,
    validationAccuracy,
    mode
) {
    if (![0, 1].includes(mode)) {
        throw new Error(`Invalid model mode: ${mode}`);
    }

    if (!fs.existsSync(MODEL_DIRECTORY)) {
        fs.mkdirSync(MODEL_DIRECTORY, {
            recursive: true
        });
    }

    const weights = await Promise.all(
        model.getWeights().map(weight => weight.array())
    );

    const modelData = {
        modelName: `Milk Sample Type Classification - Mode ${mode}`,
        version: "2.0.0",
        createdAt: new Date().toISOString(),

        mode,

        inputFeatures: 18,
        outputClasses: 3,

        architecture: {
            hiddenLayers: [64, 32],
            activation: "relu",
            outputActivation: "softmax",
            dropout: 0.2
        },

        weights,
        scaler,
        labelMapping: LABEL_MAPPING,
        validationAccuracy
    };

    fs.writeFileSync(
        MODEL_PATHS[mode],
        JSON.stringify(modelData, null, 2)
    );

    console.log(
        "\nSample Type model saved:",
        MODEL_PATHS[mode]
    );
}

// Main training function
async function trainSampleTypeModel(mode) {
    let model;

    let xTrainTensor;
    let yTrainTensor;
    let xValidationTensor;
    let yValidationTensor;

    let predictionTensor;
    let evaluationTensors = [];

    try {
        console.log("\n================================");
        console.log(`SAMPLE TYPE MODEL TRAINING - MODE ${mode}`);
        console.log("================================");

        // 1. Load mode-specific dataset
        const dataset = loadSampleTypeDataset(mode);

        console.log("Total samples:", dataset.sampleCount);
        console.log("Features:", dataset.featureNames.length);
        console.log("Classes:", dataset.classCount);
        console.log("Class distribution:", dataset.classDistribution);

        // 2. Split dataset
        const split = stratifiedSplit(
            dataset.features,
            dataset.labels
        );

        console.log(
            "\nTraining samples:",
            split.xTrain.length
        );

        console.log(
            "Validation samples:",
            split.xValidation.length
        );

        // 3. Normalize using training data only
        const scaler = fitStandardScaler(split.xTrain);

        const xTrain = transformData(
            split.xTrain,
            scaler
        );

        const xValidation = transformData(
            split.xValidation,
            scaler
        );

        // 4. Convert to tensors
        xTrainTensor = tf.tensor2d(xTrain);

        const yTrainIndexTensor = tf.tensor1d(
            split.yTrain,
            "int32"
        );

        yTrainTensor = tf.oneHot(
            yTrainIndexTensor,
            3
        );

        yTrainIndexTensor.dispose();

        xValidationTensor = tf.tensor2d(xValidation);

        const yValidationIndexTensor = tf.tensor1d(
            split.yValidation,
            "int32"
        );

        yValidationTensor = tf.oneHot(
            yValidationIndexTensor,
            3
        );

        yValidationIndexTensor.dispose();

        // 5. Create model
        model = createSampleTypeModel();

        model.summary();

        // 6. Train model
        console.log("\nTraining started...\n");

        const history = await model.fit(
            xTrainTensor,
            yTrainTensor,
            {
                epochs: 100,
                batchSize: 32,
                shuffle: true,

                validationData: [
                    xValidationTensor,
                    yValidationTensor
                ],

                callbacks: {
                    onEpochEnd: async (epoch, logs) => {
                        const accuracy =
                            logs.acc ?? logs.accuracy ?? 0;

                        const validationAccuracy =
                            logs.val_acc ?? logs.val_accuracy ?? 0;

                        console.log(
                            `Epoch ${epoch + 1}/100 | ` +
                            `Loss: ${logs.loss.toFixed(4)} | ` +
                            `Accuracy: ${(accuracy * 100).toFixed(2)}% | ` +
                            `Val Loss: ${logs.val_loss.toFixed(4)} | ` +
                            `Val Accuracy: ${(validationAccuracy * 100).toFixed(2)}%`
                        );
                    }
                }
            }
        );

        // 7. Evaluate model
        const evaluation = model.evaluate(
            xValidationTensor,
            yValidationTensor
        );

        evaluationTensors = Array.isArray(evaluation)
            ? evaluation
            : [evaluation];

        const evaluationValues = await Promise.all(
            evaluationTensors.map(tensor => tensor.data())
        );

        const validationLoss = evaluationValues[0][0];
        const validationAccuracy = evaluationValues[1][0];

        console.log("\n================================");
        console.log(`VALIDATION RESULTS - MODE ${mode}`);
        console.log("================================");

        console.log(
            "Validation Loss:",
            validationLoss.toFixed(4)
        );

        console.log(
            "Validation Accuracy:",
            (validationAccuracy * 100).toFixed(2) + "%"
        );

        // 8. Generate predictions
        predictionTensor = model.predict(xValidationTensor);

        const predictionValues = await predictionTensor.array();

        const predictedLabels = predictionValues.map(
            probabilities => {
                let maxIndex = 0;

                probabilities.forEach((value, index) => {
                    if (value > probabilities[maxIndex]) {
                        maxIndex = index;
                    }
                });

                return maxIndex;
            }
        );

        const confusionMatrix = calculateConfusionMatrix(
            split.yValidation,
            predictedLabels
        );

        console.log("\nConfusion Matrix:");
        console.table(confusionMatrix);

        // 9. Save mode-specific model
        await saveModel(
            model,
            scaler,
            validationAccuracy,
            mode
        );

        const accuracyHistory =
            history.history.acc ??
            history.history.accuracy;

        console.log(
            "\nFinal Training Accuracy:",
            (accuracyHistory.at(-1) * 100).toFixed(2) + "%"
        );

        console.log(
            `\nMode ${mode} Sample Type training completed successfully!`
        );

    } catch (error) {
        console.error(
            `\nSample Type Mode ${mode} training error:`,
            error
        );

        throw error;

    } finally {
        if (xTrainTensor) xTrainTensor.dispose();
        if (yTrainTensor) yTrainTensor.dispose();

        if (xValidationTensor) xValidationTensor.dispose();
        if (yValidationTensor) yValidationTensor.dispose();

        if (predictionTensor) predictionTensor.dispose();

        evaluationTensors.forEach(tensor => tensor.dispose());

        if (model) model.dispose();
    }
}

// Train both Sample Type models
async function trainAllSampleTypeModels() {
    try {
        console.log("\n========== MODE 0 TRAINING ==========");

        await trainSampleTypeModel(0);

        console.log("\n========== MODE 1 TRAINING ==========");

        await trainSampleTypeModel(1);

        console.log("\n================================");
        console.log("BOTH MODELS TRAINED SUCCESSFULLY");
        console.log("================================");

        process.exit(0);

    } catch (error) {
        console.error(
            "\nSample Type model training failed:",
            error
        );

        process.exit(1);
    }
}

trainAllSampleTypeModels();
