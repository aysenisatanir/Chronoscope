
/*
    CHRONOSCOPE
    The Curiosity Lab / Experiment 001

    MODULE: Motion Echo
    BUILD: 0.1.0

    Motion leaves a temporal signature.
    We reconstruct that signature from change.
*/


// ─────────────────────────────────────
// 00 / ECHO PARAMETERS
// ─────────────────────────────────────

const echo = {

    sampleCount: 30,

    resolutionLimit: 960,

    noiseThreshold: 12,

    contrastRange: 50,

    opacity: 0.55,

    spectrum: {

        early: [74, 154, 223],

        middle: [130, 206, 169],

        late: [231, 170, 73]

    }

};


// ─────────────────────────────────────
// 01 / PROCESS SYNCHRONIZATION
// ─────────────────────────────────────

function verifyObservation(signal) {

    if (signal.aborted) {

        throw new Error("Observation cancelled.");

    }

}


async function yieldObservation(signal) {

    await new Promise(resolve => setTimeout(resolve, 0));

    verifyObservation(signal);

}


// ─────────────────────────────────────
// 02 / PIXEL ACQUISITION
// ─────────────────────────────────────

async function captureEchoFrames(decoder, metadata, signal) {

    const scale = Math.min(

        1,

        echo.resolutionLimit /
        Math.max(metadata.width, metadata.height)

    );

    const width = Math.max(

        1,

        Math.round(metadata.width * scale)

    );

    const height = Math.max(

        1,

        Math.round(metadata.height * scale)

    );

    const captureSurface = document.createElement("canvas");

    captureSurface.width = width;
    captureSurface.height = height;

    const context = captureSurface.getContext("2d", {

        willReadFrequently: true

    });

    const coordinates = defineTemporalCoordinates(

        metadata.duration,

        echo.sampleCount

    );

    const frames = [];

    for (let index = 0; index < coordinates.length; index++) {

        await positionDecoder(

            decoder,

            coordinates[index],

            signal

        );

        verifyObservation(signal);

        context.drawImage(

            decoder,

            0, 0,

            width, height

        );

        const pixels = context.getImageData(

            0, 0,

            width, height

        );

        frames.push(pixels.data);

        instrument.outputMetadata.textContent =

            `ACQUIRING ECHOES | ${index + 1}/${coordinates.length}`;

    }

    return {

        frames,

        coordinates,

        width,

        height

    };

}


// ─────────────────────────────────────
// 03 / TEMPORAL REFERENCE
// ─────────────────────────────────────

async function constructTemporalReference(capture, signal) {

    const { frames, width, height } = capture;

    const reference = new Uint8ClampedArray(

        width * height * 4

    );

    const distribution = new Uint8Array(frames.length);

    const middle = Math.floor(frames.length / 2);

    for (let y = 0; y < height; y++) {

        for (let x = 0; x < width; x++) {

            const pixel = (y * width + x) * 4;

            for (let channel = 0; channel < 3; channel++) {

                for (let index = 0; index < frames.length; index++) {

                    distribution[index] =

                        frames[index][pixel + channel];

                }

                distribution.sort();

                const median = frames.length % 2 === 0

                    ? (distribution[middle - 1] +
                       distribution[middle]) / 2

                    : distribution[middle];

                reference[pixel + channel] = median;

            }

            reference[pixel + 3] = 255;

        }

        if (y % 24 === 0) {

            instrument.outputMetadata.textContent =

                `ESTIMATING REFERENCE | ` +

                `${Math.round(y / height * 100)}%`;

            await yieldObservation(signal);

        }

    }

    return reference;

}


// ─────────────────────────────────────
// 04 / TEMPORAL SPECTRUM
// ─────────────────────────────────────

function interpolateSignal(first, second, fraction) {

    return first.map((value, index) => {

        return Math.round(

            value + (second[index] - value) * fraction

        );

    });

}


function defineEchoColor(position) {

    const { early, middle, late } = echo.spectrum;

    if (position <= 0.5) {

        return interpolateSignal(

            early,

            middle,

            position * 2

        );

    }

    return interpolateSignal(

        middle,

        late,

        (position - 0.5) * 2

    );

}


// ─────────────────────────────────────
// 05 / CHANGE DETECTION
// ─────────────────────────────────────

function measurePixelChange(frame, reference, pixel) {

    return Math.max(

        Math.abs(frame[pixel] - reference[pixel]),

        Math.abs(frame[pixel + 1] - reference[pixel + 1]),

        Math.abs(frame[pixel + 2] - reference[pixel + 2])

    );

}


function calculateEchoStrength(change) {

    const normalized =

        (change - echo.noiseThreshold) / echo.contrastRange;

    return Math.min(

        1,

        Math.max(0, normalized)

    );

}


// ─────────────────────────────────────
// 06 / TEMPORAL RECONSTRUCTION
// ─────────────────────────────────────

async function reconstructEcho(capture, reference, signal) {

    const { frames, width, height } = capture;

    const reconstruction = new ImageData(width, height);

    const output = reconstruction.data;

    // Establish a dim anatomical reference.

    for (let pixel = 0; pixel < output.length; pixel += 4) {

        const luminance =

            0.2126 * reference[pixel] +

            0.7152 * reference[pixel + 1] +

            0.0722 * reference[pixel + 2];

        const base = 10 + luminance * 0.23;

        output[pixel] = base;
        output[pixel + 1] = base;
        output[pixel + 2] = base;
        output[pixel + 3] = 255;

    }


    // Inscribe each temporal layer.

    for (let index = 0; index < frames.length; index++) {

        verifyObservation(signal);

        const position = index / (frames.length - 1);

        const color = defineEchoColor(position);

        const frame = frames[index];

        for (let pixel = 0; pixel < output.length; pixel += 4) {

            const change = measurePixelChange(

                frame,

                reference,

                pixel

            );

            const strength = calculateEchoStrength(change);

            if (strength === 0) continue;

            const alpha = strength * echo.opacity;

            for (let channel = 0; channel < 3; channel++) {

                output[pixel + channel] =

                    output[pixel + channel] * (1 - alpha) +

                    color[channel] * alpha;

            }

        }

        instrument.outputMetadata.textContent =

            `RECONSTRUCTING ECHO | ${index + 1}/${frames.length}`;

        await yieldObservation(signal);

    }

    return reconstruction;

}


// ─────────────────────────────────────
// 07 / MOTION ECHO ENGINE
// ─────────────────────────────────────

async function generateMotionEcho() {

    if (!observation.isReady || dissection.isRunning) return;

    const controller = new AbortController();

    const signal = controller.signal;

    dissection.activeController = controller;

    dissection.isRunning = true;

    setObservationButtons(false);

    const metadata = observation.metadata;

    let decoder = null;

    setInstrumentStatus("RECONSTRUCTING TIME", "working");

    instrument.temporalCanvas.hidden = true;

    instrument.outputPlaceholder.hidden = false;

    instrument.outputMetadata.textContent =

        "Preparing temporal observation...";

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

            observation.sourceURL,

            signal

        );

        const capture = await captureEchoFrames(

            decoder,

            metadata,

            signal

        );

        const reference = await constructTemporalReference(

            capture,

            signal

        );

        const reconstruction = await reconstructEcho(

            capture,

            reference,

            signal

        );

        verifyObservation(signal);

        const canvas = instrument.temporalCanvas;

        canvas.width = capture.width;

        canvas.height = capture.height;

        const context = canvas.getContext("2d");

        context.putImageData(reconstruction, 0, 0);

        instrument.outputPlaceholder.hidden = true;

        canvas.hidden = false;

        instrument.outputMetadata.textContent =

            `MOTION ECHO | ${capture.frames.length} samples | ` +

            `${capture.width} × ${capture.height} px | ` +

            `Cyan → Mint → Amber`;

        setInstrumentStatus("OBSERVATION COMPLETE");

        console.log(

            "[CHRONOSCOPE / ECHO RECONSTRUCTED]",

            {

                samples: capture.frames.length,

                resolution: `${capture.width} × ${capture.height}`,

                threshold: echo.noiseThreshold,

                coordinates: capture.coordinates

            }

        );

    } catch (error) {

        if (!signal.aborted) {

            setInstrumentStatus("ECHO ERROR", "error");

            instrument.temporalCanvas.hidden = true;

            instrument.outputPlaceholder.hidden = false;

            instrument.outputMetadata.textContent = error.message;

            console.error(

                "[CHRONOSCOPE / ECHO ERROR]",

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
// 08 / RECONSTRUCTION CIRCUIT
// ─────────────────────────────────────

motionEchoButton.addEventListener(

    "click",

    generateMotionEcho

);


// END OF MOTION ECHO
