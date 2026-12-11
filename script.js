
/*
    CHRONOSCOPE
    The Curiosity Lab / Experiment 001

    MODULE: Temporal Acquisition
    BUILD: 0.1.0

    Every observation begins with a source.
*/


// ─────────────────────────────────────
// 00 / INSTRUMENT ANATOMY
// ─────────────────────────────────────

const instrument = {

    videoInput: document.getElementById("videoInput"),

    sourceVideo: document.getElementById("sourceVideo"),

    sourcePlaceholder: document.getElementById("sourcePlaceholder"),

    sourceMetadata: document.getElementById("sourceMetadata"),

    outputPlaceholder: document.getElementById("outputPlaceholder"),

    outputMetadata: document.getElementById("outputMetadata"),

    temporalCanvas: document.getElementById("temporalCanvas"),

    statusText: document.getElementById("statusText"),

    statusIndicator: document.querySelector(".status-indicator")

};


// ─────────────────────────────────────
// 01 / OBSERVATION STATE
// ─────────────────────────────────────

const observation = {

    sourceFile: null,

    sourceURL: null,

    metadata: null,

    isReady: false

};


// ─────────────────────────────────────
// 02 / INSTRUMENT TELEMETRY
// ─────────────────────────────────────

function setInstrumentStatus(message, signal = "ready") {

    const signalPalette = {

        ready: "#9bc9b5",

        working: "#d3b16d",

        error: "#e78585"

    };

    const signalColor = signalPalette[signal];

    instrument.statusText.textContent = message;

    instrument.statusText.style.color = signalColor;

    instrument.statusIndicator.style.background = signalColor;

    instrument.statusIndicator.style.boxShadow =
        `0 0 10px ${signalColor}`;

}


// ─────────────────────────────────────
// 03 / SOURCE ACQUISITION
// ─────────────────────────────────────

function acquireSource(file) {

    releaseSource();

    observation.sourceFile = file;

    observation.sourceURL = URL.createObjectURL(file);

    setInstrumentStatus("ACQUIRING SOURCE", "working");

    instrument.sourceMetadata.textContent = "Reading source...";

    instrument.sourceVideo.src = observation.sourceURL;

    instrument.sourceVideo.load();

}


// ─────────────────────────────────────
// 04 / SOURCE CHARACTERIZATION
// ─────────────────────────────────────

function characterizeSource() {

    const video = instrument.sourceVideo;

    if (!observation.sourceFile) return;

    observation.metadata = {

        name: observation.sourceFile.name,

        width: video.videoWidth,

        height: video.videoHeight,

        duration: video.duration,

        size: observation.sourceFile.size

    };

    const metadata = observation.metadata;

    const sizeInMB = metadata.size / (1024 * 1024);

    instrument.sourceMetadata.textContent =

        `${metadata.name} | ` +

        `${metadata.width} × ${metadata.height} px | ` +

        `${metadata.duration.toFixed(2)} s | ` +

        `${sizeInMB.toFixed(2)} MB`;

}


// ─────────────────────────────────────
// 05 / SOURCE ACTIVATION
// ─────────────────────────────────────

function activateSource() {

    if (!observation.sourceFile) return;

    observation.isReady = true;

    instrument.sourcePlaceholder.hidden = true;

    instrument.sourceVideo.hidden = false;

    instrument.outputMetadata.textContent =
        "Source ready. Awaiting temporal reconstruction.";

    setInstrumentStatus("SOURCE LOADED");

    console.log(

        "[CHRONOSCOPE / SOURCE CHARACTERIZED]",

        observation.metadata

    );

}


// ─────────────────────────────────────
// 06 / SOURCE RELEASE
// ─────────────────────────────────────

function releaseSource() {

    observation.isReady = false;

    instrument.sourceVideo.pause();

    instrument.sourceVideo.removeAttribute("src");

    instrument.sourceVideo.load();

    if (observation.sourceURL) {

        URL.revokeObjectURL(observation.sourceURL);

    }

    observation.sourceFile = null;

    observation.sourceURL = null;

    observation.metadata = null;

    instrument.sourceVideo.hidden = true;

    instrument.sourcePlaceholder.hidden = false;

    instrument.temporalCanvas.hidden = true;

    instrument.outputPlaceholder.hidden = false;

    instrument.sourceMetadata.textContent =
        "No source loaded.";

    instrument.outputMetadata.textContent =
        "Awaiting analysis.";

}


// ─────────────────────────────────────
// 07 / ERROR RESPONSE
// ─────────────────────────────────────

function respondToSourceError() {

    if (!observation.sourceFile) return;

    releaseSource();

    setInstrumentStatus("SOURCE ERROR", "error");

    instrument.sourceMetadata.textContent =
        "Unable to read this video. Try an MP4 or WebM file.";

}


// ─────────────────────────────────────
// 08 / EVENT CIRCUIT
// ─────────────────────────────────────

instrument.videoInput.addEventListener("change", () => {

    const selectedFile = instrument.videoInput.files[0];

    if (!selectedFile) return;

    acquireSource(selectedFile);

    instrument.videoInput.value = "";

});


instrument.sourceVideo.addEventListener(

    "loadedmetadata",

    characterizeSource

);


instrument.sourceVideo.addEventListener(

    "loadeddata",

    activateSource

);


instrument.sourceVideo.addEventListener(

    "error",

    respondToSourceError

);


window.addEventListener("beforeunload", () => {

    if (observation.sourceURL) {

        URL.revokeObjectURL(observation.sourceURL);

    }

});


// ─────────────────────────────────────
// 09 / INSTRUMENT INITIALIZATION
// ─────────────────────────────────────

setInstrumentStatus("SYSTEM READY");


// END OF TEMPORAL ACQUISITION
