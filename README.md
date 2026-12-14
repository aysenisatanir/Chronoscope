
# CHRONOSCOPE.

`THE CURIOSITY LAB / EXP.001`

*Time is not only measured. It can be observed.*

[Launch the instrument](https://aysenisatanir.github.io/Chronoscope/) · Active development

---

## Observation gallery

### 00 / Temporal dissection

![Temporal Atlas](assets/temporal-atlas.png)

*An event separated into observable moments.*

### 01 / Motion reconstruction

![Motion Echo](assets/motion-echo.png)

*Different moments reconstructed on a single surface.*

### 02 / Particle dynamics

![Particle Echo](assets/particle-echo.png)

*The temporal signature of a transient event.*

---

## The experiment

A microscope reveals structures hidden in space.
Chronoscope explores a similar idea in time.

Chronoscope is an experimental browser-based instrument
that transforms video into alternative representations
of temporal information.

Instead of repeatedly watching an event unfold,
the instrument makes different moments available
for simultaneous observation and comparison.

Built with JavaScript and the Canvas API, without
external image-processing libraries or backend services.

## Observation methods

### 00 / Temporal Atlas

A visual dissection of time.

Extracts uniformly distributed temporal samples from
a video and reconstructs them as an ordered image atlas.

- Independent video decoding
- Temporal coordinate generation
- Frame extraction
- Timestamp labeling
- Canvas-based reconstruction

### 01 / Motion Echo

Motion leaves a temporal signature.

Reconstructs pixel-level changes across sampled moments
into a single, color-coded composite image.

The reconstruction pipeline:

1. Temporal frame acquisition
2. Median-based background estimation
3. RGB pixel difference calculation
4. Threshold-based change detection
5. Temporal color interpolation
6. Alpha compositing

The temporal spectrum progresses from blue through
mint to amber, representing earlier to later observations.
Overlapping temporal layers may produce blended colors.

### 02 / Time Slice

In development.

Spatial-temporal reconstruction through sequential
image slices.

### 03 / Motion Field

Planned.

Spatial visualization of motion-related changes.

## Instrument architecture

| Component | Responsibility |
|---|---|
| `index.html` | Instrument anatomy |
| `style.css` | Visual identity and adaptive geometry |
| `script.js` | Source acquisition and system telemetry |
| `dissection.js` | Temporal sampling and atlas generation |
| `motion-echo.js` | Pixel-level temporal reconstruction |

## Initial calibration

| Parameter | Default |
|---|---:|
| Atlas samples | 12 |
| Echo samples | 30 |
| Echo resolution limit | 960 px |
| Noise threshold | 12 |
| Contrast range | 50 |
| Layer opacity | 0.55 |

These values are experimental defaults,
not scientifically optimized parameters.

## Running the instrument

1. Clone or download this repository.
2. Open `index.html` in a modern browser
   or use a local development server.
3. Select a compatible video file.
4. Choose an available observation method.

All video processing takes place locally within
the browser. The application does not upload
selected videos to a remote server.

## Current limitations

Chronoscope is an experimental visualization instrument,
not a validated scientific measurement system.

- Pixel variations do not necessarily represent
  physical motion.
- Camera movement and illumination changes may
  affect the reconstruction.
- Temporal colors represent observation time,
  not movement velocity.
- Persistent objects may become part of the
  estimated background.
- Temporal coordinates represent requested sampling
  positions, not verified frame timestamps.
- Video decoding depends on browser and codec support.

## Development roadmap

- [x] Instrument anatomy
- [x] Visual identity
- [x] Local video acquisition
- [x] Source characterization
- [x] Temporal Atlas
- [x] Motion Echo
- [ ] Time Slice
- [ ] Motion Field
- [ ] Interactive observation console
- [ ] Advanced temporal representations
- [ ] Image and data export

## About

Chronoscope is the first experiment of The Curiosity Lab,
a personal collection of exploratory projects at the
intersection of science, computation, perception,
and creative engineering.

Developed as an independent learning and experimentation
initiative through AI-assisted coding, iterative testing,
and parameter exploration.

**Developer:** Ayşe Nisa Tanır

**Status:** Active development

---

*Observe. Dissect. Reconstruct.*
