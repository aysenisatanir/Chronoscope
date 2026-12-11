
/*
    CHRONOSCOPE
    The Curiosity Lab / Experiment 001

    MODULE: Temporal Dissection
    BUILD: 0.1.0

    A continuous observation,
    reconstructed as discrete moments.
*/


// ─────────────────────────────────────
// 00 / DISSECTION PARAMETERS
// ─────────────────────────────────────

const dissection = {

    sampleCount: 12,

    columnCount: 4,

    frameWidth: 320,

    isRunning: false,

    activeController: null

};

const atlasButton =
    document.getElementById("temporalAtlasButton");

    const motionEchoButton =
    document.getElementById("motionEchoButton");


function setObservationButtons(isAvailable) {

    atlasButton.disabled = !isAvailable;

    motionEchoButton.disabled = !isAvailable;

}

// ─────────────────────────────────────
// 01 / MEDIA SYNCHRONIZATION
// ─────────────────────────────────────

function awaitMediaEvent(media, eventName, signal, action) {

    return new Promise((resolve, reject) => {

        if (signal.aborted) {

            reject(new Error("Observation cancelled."));
            return;

        }

        function cleanListeners() {

            clearTimeout(timeout);

            media.removeEventListener(eventName, onReady);
            media.removeEventListener("error", onError);

            signal.removeEventListener("abort", onAbort);

        }

        function onReady() {

            cleanListeners();
            resolve();

        }

        function onError() {

            cleanListeners();
            reject(new Error("Media could not be decoded."));

        }

        function onAbort() {

            cleanListeners();
            reject(new Error("Observation cancelled."));

        }

        const timeout = setTimeout(() => {

            cleanListeners();
            reject(new Error("Media operation timed out."));

        }, 15000);

        media.addEventListener(eventName, onReady);
        media.addEventListener("error", onError);

        signal.addEventListener("abort", onAbort);

        try {

            action();

        } catch (error) {

            cleanListeners();
            reject(error);

        }

    });

}


// ─────────────────────────────────────
// 02 / INDEPENDENT OBSERVATION SOURCE
// ─────────────────────────────────────

async function createObservationSource(sourceURL, signal) {

    const decoder = document.createElement("video");

    decoder.muted = true;
    decoder.preload = "auto";
    decoder.playsInline = true;

    try {

        await awaitMediaEvent(

            decoder,

            "loadeddata",

            signal,

            () => {

                decoder.src = sourceURL;
                decoder.load();

            }

        );

        return decoder;

    } catch (error) {

        decoder.removeAttribute("src");
        decoder.load();

        throw error;

    }

}


// ─────────────────────────────────────
// 03 / TEMPORAL COORDINATES
// ─────────────────────────────────────

function defineTemporalCoordinates(duration, sampleCount) {

    const endTime = Math.max(0, duration - 0.05);

    return Array.from(

        { length: sampleCount },

        (_, index) => {

            return index * endTime / (sampleCount - 1);

        }

    );

}


// ─────────────────────────────────────
// 04 / FRAME POSITIONING
// ─────────────────────────────────────

async function positionDecoder(decoder, time, signal) {

    if (signal.aborted) {

        throw new Error("Observation cancelled.");

    }

    const alreadyPositioned =

        Math.abs(decoder.currentTime - time) < 0.0001

        && decoder.readyState >= 2

        && !decoder.seeking;

    if (alreadyPositioned) return;

    await awaitMediaEvent(

        decoder,

        "seeked",

        signal,

        () => {

            decoder.currentTime = time;

        }

    );

}


// ─────────────────────────────────────
// 05 / OBSERVATION SURFACE
// ─────────────────────────────────────

function prepareAtlasSurface(metadata) {

    const canvas = instrument.temporalCanvas;

    const frameWidth = dissection.frameWidth;

    const frameHeight = Math.max(

        1,

        Math.round(

            frameWidth * metadata.height / metadata.width

        )

    );

    const columns = dissection.columnCount;

    const rows = Math.ceil(

        dissection.sampleCount / columns

    );

    const gap = 8;

    const labelHeight = 28;

    const cellHeight = frameHeight + labelHeight;

    canvas.width =

        columns * frameWidth + (columns + 1) * gap;

    canvas.height =

        rows * cellHeight + (rows + 1) * gap;

    const context = canvas.getContext("2d");

    context.fillStyle = "#101719";

    context.fillRect(0, 0, canvas.width, canvas.height);

    instrument.outputPlaceholder.hidden = true;

    canvas.hidden = false;

    return {

        context,

        frameWidth,

        frameHeight,

        cellHeight,

        gap,

        columns

    };

}


// ─────────────────────────────────────
// 06 / TEMPORAL INSCRIPTION
// ─────────────────────────────────────

function inscribeFrame(decoder, surface, index, time) {

    const {

        context,

        frameWidth,

        frameHeight,

        cellHeight,

        gap,

        columns

    } = surface;

    const column = index % columns;

    const row = Math.floor(index / columns);

    const x = gap + column * (frameWidth + gap);

    const y = gap + row * (cellHeight + gap);

    context.drawImage(

        decoder,

        x,

        y,

        frameWidth,

        frameHeight

    );

    context.fillStyle = "#9bc9b5";

    context.font = "13px Consolas, monospace";

    const frameNumber = String(index + 1).padStart(2, "0");

    context.fillText(

        `${frameNumber} / t = ${time.toFixed(3)} s`,

        x + 5,

        y + frameHeight + 19

    );

}


// ─────────────────────────────────────
// 07 / TEMPORAL ATLAS ENGINE
// ─────────────────────────────────────

async function generateTemporalAtlas() {

    if (!observation.isReady || dissection.isRunning) {

        return;

    }

    const controller = new AbortController();

    const signal = controller.signal;

    dissection.activeController = controller;

    dissection.isRunning = true;

    setObservationButtons(false);

    const metadata = observation.metadata;

    const sourceURL = observation.sourceURL;

    let decoder = null;

    setInstrumentStatus(

        "DISSECTING TIME",

        "working"

    );

    try {

        if (

            !metadata.width ||

            !metadata.height ||

            !Number.isFinite(metadata.duration) ||

            metadata.duration <= 0

        ) {

            throw new Error("Invalid temporal source.");

        }

        decoder = await createObservationSource(

            sourceURL,

            signal

        );

        const coordinates = defineTemporalCoordinates(

            metadata.duration,

            dissection.sampleCount

        );

        const surface = prepareAtlasSurface(metadata);

        for (let index = 0; index < coordinates.length; index++) {

            const time = coordinates[index];

            await positionDecoder(decoder, time, signal);

            if (signal.aborted) {

                throw new Error("Observation cancelled.");

            }

            inscribeFrame(decoder, surface, index, time);

            instrument.outputMetadata.textContent =

                `TEMPORAL ATLAS | ` +

                `${index + 1}/${coordinates.length} observations`;

        }

        instrument.outputMetadata.textContent =

            `TEMPORAL ATLAS | ` +

            `${coordinates.length} observations | ` +

            `${metadata.duration.toFixed(3)} s source`;

        setInstrumentStatus("OBSERVATION COMPLETE");

        console.log(

            "[CHRONOSCOPE / TEMPORAL COORDINATES]",

            coordinates

        );

    } catch (error) {

        if (!signal.aborted) {

            setInstrumentStatus("DISSECTION ERROR", "error");

            instrument.temporalCanvas.hidden = true;

            instrument.outputPlaceholder.hidden = false;

            instrument.outputMetadata.textContent = error.message;

            console.error(

                "[CHRONOSCOPE / DISSECTION ERROR]",

                error

            );

        }

    } finally {

        if (decoder) {

            decoder.pause();

            decoder.removeAttribute("src");

            decoder.load();

        }

        if (dissection.activeController === controller) {

            dissection.activeController = null;

            dissection.isRunning = false;

            setObservationButtons(observation.isReady);

        }

    }

}


// ─────────────────────────────────────
// 08 / OBSERVATION CIRCUIT
// ─────────────────────────────────────

atlasButton.addEventListener(

    "click",

    generateTemporalAtlas

);

instrument.sourceVideo.addEventListener(

    "loadeddata",

    () => {

        setObservationButtons(
    observation.isReady && !dissection.isRunning
);

    }

);

instrument.videoInput.addEventListener("change", () => {

    if (dissection.activeController) {

        dissection.activeController.abort();

    }

    setObservationButtons(false);

});

instrument.sourceVideo.addEventListener("error", () => {

    if (dissection.activeController) {

        dissection.activeController.abort();

    }

    setObservationButtons(false);

});


// END OF TEMPORAL DISSECTION
