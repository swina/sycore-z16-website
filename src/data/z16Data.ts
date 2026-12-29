export interface RackScreen {
  id: string;
  tabLabel: string;
  title: string;
  group: 'Performance' | 'Sound Design' | 'Sampling & Mix' | 'System';
  image: string;
  /** 480 px wide; without it the whole image is used */
  thumb?: string;
  alt: string;
  summary: string;
  highlights: string[];
  keySpecs: Array<{ label: string; value: string }>;
}

export interface FilterModel {
  id: string;
  name: string;
  code: string;
  character: string;
  webAudioType: BiquadFilterType;
  formantPeaks?: Array<{ freqRatio: number; gainDb: number; q: number }>;
  tiltSlope?: number;
  isLadder?: boolean;
}

export interface SignalFlowStage {
  id: string;
  step: string;
  name: string;
  moduleFile: string;
  shortSpec: string;
  description: string;
  details: string[];
}

export interface InsertFxAlgorithm {
  name: string;
  param1: string;
  param2: string;
  param3: string;
}

export interface ManualChapter {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  points: string[];
}

export const RACK_SCREENS: RackScreen[] = [
  {
    id: 'main-panel',
    tabLabel: 'Main',
    title: 'Main Panel & Recessed OLED Faceplate',
    group: 'Performance',
    image: '/assets/screens/main-panel.webp',
    thumb: '/assets/screens/main-panel-small.webp',
    alt: 'SY.CORE Z-16 Main Panel showing recessed OLED display, interactive filter curve, parameter encoders, and 16 MIDI A to P macro knobs',
    summary:
      'A 19-inch 2U rack faceplate engineered for live performance. Drag directly on the interactive filter curve to sweep Cutoff and Resonance, toggle offline Spectrum & Harmonics analysis, and control all 16 MIDI A–P macro encoders without page switching.',
    highlights: [
      'Recessed OLED displays preset title, bank, bus, active layer, mode, and inline category filter.',
      'All 16 hardware macros (MIDI A–P) stay visible with live destination labels and LED ring feedback.',
      'Bottom control rail provides LATCH (1–6 voice FIFO/BLOCK hold), SEQ arm/open, 6/12-pole switch, and POLY/DRONE preview.',
    ],
    keySpecs: [
      { label: 'Macros Visible', value: '16 (MIDI A–P)' },
      { label: 'Hold Latch', value: '1–6 Voices' },
      { label: 'Filter Slope', value: '12 dB / 24 dB' },
    ],
  },
  {
    id: 'performance',
    tabLabel: 'Performance',
    title: 'Sixteen Pads, Eight Stages, One Play',
    group: 'Performance',
    image: '/assets/screens/performance.webp',
    thumb: '/assets/screens/performance-small.webp',
    alt: 'SY.CORE Z-16 Performance page with a version of the demo Autumn Motorway: coloured pads for the parts, the sounds of the played part on pads 9 to 16, encoders and a volume under each part, and eight named stages in the last row, the second one on',
    summary:
      'Play the whole rack live, from a touch screen, a mouse or a MIDI controller. The upper pads choose a part, the lower ones bring in its sequences, sounds or drum patterns, always in time.',
    highlights: [
      'A touch starts a sequence in loop at the next change, two quick touches play it a single time.',
      'Eight stages keep who plays what, with encoders and volumes, and recall it all together.',
      'Each drum pattern has its own autofill, every so many bars.',
      'NEW… begins an empty performance, or one from a template in the key and scale you choose.',
    ],
    keySpecs: [
      { label: 'Pads', value: '8 Parts + 8 Slots' },
      { label: 'Stages', value: '8, With Names' },
      { label: 'Demo Performances', value: '26' },
    ],
  },
  {
    id: 'setlist',
    tabLabel: 'Setlist',
    title: 'Tracks With Crossfade, Each With Its Performance',
    group: 'Performance',
    image: '/assets/screens/setlist.webp',
    thumb: '/assets/screens/setlist-small.webp',
    alt: 'SY.CORE Z-16 Setlist page with two tracks, a performance chosen for each, a three second crossfade, and volume, fade in and end settings on every row',
    summary:
      'The tracks of a concert in a row, in the standalone app. Each one can put on the performance to play over it, recall a stage and start it with the track.',
    highlights: [
      'MP3, WAV and FLAC, with a volume for each track.',
      'One crossfade for the whole setlist, up to 30 seconds, or a different one into a single track.',
      'At the end of a track the setlist goes on, or stops with the next one ready.',
    ],
    keySpecs: [
      { label: 'Formats', value: 'MP3 / WAV / FLAC' },
      { label: 'Crossfade', value: '0–30 s' },
      { label: 'Available In', value: 'Standalone App' },
    ],
  },
  {
    id: 'master',
    tabLabel: 'Master',
    title: 'From a Recording to a File to Publish',
    group: 'Performance',
    image: '/assets/screens/master.webp',
    thumb: '/assets/screens/master-small.webp',
    alt: 'SY.CORE Z-16 Master page: loudness, true peak and range before and after, the spectra of original and master one over the other, six equalizer points to drag, and a compressor in three bands',
    summary:
      'Choose where the piece goes, listen to the master against the original at the same loudness, save it as WAV or MP3. The recording is never touched, and any WAV, FLAC or MP3 will do.',
    highlights: [
      'A and B play in step and equally loud: what you judge is the sound, not the volume.',
      'Six equalizer bands to drag on the spectrum, of the whole piece or live.',
      'A true-peak limiter that goes through the piece until the loudness is the one asked for.',
    ],
    keySpecs: [
      { label: 'Loudness', value: '-40 to -5 LUFS' },
      { label: 'Compressor', value: '3 Bands' },
      { label: 'Available In', value: 'Standalone App' },
    ],
  },
  {
    id: 'voice-filter',
    tabLabel: 'Voice & Filter',
    title: 'Dual-Osc Synth, ZDF Ladder & Morph Filter',
    group: 'Sound Design',
    image: '/assets/screens/voice-filter.webp',
    thumb: '/assets/screens/voice-filter-small.webp',
    alt: 'SY.CORE Z-16 Voice and Filter view displaying filter Frame A and Frame B morph controls, oscillator parameters, three DADSR envelopes, and two LFOs',
    summary:
      'Sculpt 4-point PolyBLEP oscillators or multisampled keygroups through 11 morphable filter models—including the zero-delay-feedback LADDER 24 transistor ladder. Features independent OSC B + PWM, oscillator stereo WIDTH, and per-voice ANALOG DRIFT.',
    highlights: [
      '4-point cubic B-spline PolyBLEP keeps Saw, Square/PWM, and Sub crisp and clean across high notes.',
      'Independent OSC B (Saw / Pulse / Sine, B LEVEL, B SEMI ±24 st), Pulse Width (5–95%), and stereo WIDTH (0–100%).',
      'ANALOG DRIFT (0–100%) adds per-oscillator pitch wander (±6 ct), note tolerance (±3 ct), and voice cutoff spread (±0.15 oct).',
    ],
    keySpecs: [
      { label: 'Filter Models', value: '11 (Incl. LADDER 24)' },
      { label: 'Oscillators', value: 'OSC A + B · 4-Pt BLEP' },
      { label: 'Analog Character', value: 'PWM · WIDTH · DRIFT' },
    ],
  },
  {
    id: 'mod-matrix',
    tabLabel: 'Mod Matrix',
    title: '24-Slot Patchbay & Cord-to-Cord Matrix',
    group: 'Sound Design',
    image: '/assets/screens/mod-matrix.webp',
    thumb: '/assets/screens/mod-matrix-small.webp',
    alt: 'SY.CORE Z-16 Modulation Matrix in Patch Bay view with nine cables: LFO, envelope and velocity on the filter cutoff, macros on the effects, and MIDI B moving the amount of another cord',
    summary:
      'Patch 24 bipolar modulation cords (-100% to +100%), each of which can modulate another. Switch freely between visual Patch Bay cables, high-density Pin Matrix, or Classic 3×8 encoder rows—and modulate any cord depth from another cord.',
    highlights: [
      '33 modulation sources including Performance, 3 DADSR Envelopes, 2 LFOs, MIDI A–P, and Sequencer P1–P8.',
      'Dedicated destinations for Synth Pulse Width (PWM), Synth OSC B Level, Filter Morph, Slide Time, and Coord 01–24.',
      'Save and recall full 24-cord routing setups across presets using Matrix Templates.',
    ],
    keySpecs: [
      { label: 'Routing Slots', value: '24 Bipolar Cords' },
      { label: 'Cord-to-Cord', value: 'Coord 01–24' },
      { label: 'Editor Views', value: 'Patch / Pin / Classic' },
    ],
  },
  {
    id: 'preset-fx',
    tabLabel: 'FX',
    title: 'Per-Preset Insert Chain, Aux Sends & Limiter',
    group: 'Sound Design',
    image: '/assets/screens/preset-fx.webp',
    thumb: '/assets/screens/preset-fx-small.webp',
    alt: 'SY.CORE Z-16 Preset FX view showing Master FX 1 and FX 2 sends, Amp Gain and Look-Ahead Limiter, and two serial insert FX slots',
    summary:
      'Every preset carries two serial stereo insert processors, scalable Master FX 1 & 2 aux sends, and a dedicated output stage with a look-ahead peak limiter. Mark any FX Template as ★ DEFAULT to auto-apply it in the Preset Generator.',
    highlights: [
      '9 studio insert DSP algorithms: Chorus, 4-Stage Phaser, Flanger, Ping-Pong Delay, Overdrive, Compressor, Tilt EQ, Tremolo, Lo-Fi Crush.',
      'Look-ahead peak limiter (~1.3 ms) with adjustable ceiling (-24 to 0 dBFS) and live gain reduction readout.',
      'SET DEFAULT lets the Preset Generator apply your preferred FX chain and controller mappings automatically.',
    ],
    keySpecs: [
      { label: 'Insert Chain', value: '2 Serial Stereo Slots' },
      { label: 'Amp Trim', value: '-24 to +12 dB' },
      { label: 'Templates', value: 'Reusable + ★ Default' },
    ],
  },
  {
    id: 'preset-gen',
    tabLabel: 'Preset Gen',
    title: '16-Category Preset Generator & Harmonic Analyzer',
    group: 'Sound Design',
    image: '/assets/screens/preset-gen.webp',
    thumb: '/assets/screens/preset-gen-small.webp',
    alt: 'SY.CORE Z-16 Preset Generator displaying instrument categories, 9 moods, DNA sliders, filter curve, and offline spectrum and 32-harmonic bar analyzer',
    summary:
      'Synthesize complete, stage-ready patches across 16 instrument categories—now including drawbar Organ and one-shot Drum/Perc—plus Analog Ladder 24 morph focus and an offline FFT spectrum and 32-harmonic analyzer.',
    highlights: [
      'New Organ profile builds 8\'/4\'/2 2/3\'/2\'/16\' drawbar voices with key click, vibrato, and rotary/drive motion.',
      'New Drum/Perc profile synthesizes kicks, toms, congas, filtered noise hats/snares/claps, and FM cowbells/rims.',
      'Analog Ladder 24 morph focus pairs ZDF ladder warmth with offline 20 Hz–20 kHz spectral centroid and harmonic analysis.',
    ],
    keySpecs: [
      { label: 'Categories', value: '16 (Incl. Organ & Drum)' },
      { label: 'Character Moods', value: '9 Tonal DNA Modes' },
      { label: 'Analysis', value: 'FFT + 32 Harmonics' },
    ],
  },
  {
    id: 'step-sequencer',
    tabLabel: 'Step Sequencer',
    title: '16 Independent Per-Part Step Sequencers (SEQ)',
    group: 'Performance',
    image: '/assets/screens/step-sequencer.webp',
    thumb: '/assets/screens/step-sequencer-small.webp',
    alt: 'SY.CORE Z-16 Step Sequencer screen showing 16 steps with notes and velocities, the Sequence Generator set to Berlin School in C minor, and the P1 lane moving the filter cutoff',
    summary:
      'Every one of the 16 multitimbral parts has its own sample-accurate step sequencer saved inside the preset: up to 64 steps × 4 polyphonic notes across Pages A–D, 8 generative step parameter lanes (P1–P8), 24-style Sequence Generator, recording from the keyboard, and a library with 600 factory sequences.',
    highlights: [
      'MANUAL, TRANSPORT, and KEY trigger modes with STAY / FOLLOW root transposition and learned MIDI note/CC triggers.',
      'Locks tightly to 24 PPQN external MIDI Clock (AUTO) with live CC-controllable SEQ DENSITY thinning and legato TIE steps.',
      'Sequence Generator covers 24 styles (including Berlin School, Arpeggio, Acid Slide, and Walking Bass), 14 scales, Euclidean rhythm, and motif melody.',
    ],
    keySpecs: [
      { label: 'Sequencers', value: '16 Independent (1 / Part)' },
      { label: 'Capacity', value: '64 Steps × 4 Notes + P1–P8' },
      { label: 'Sequence Library', value: '600 Factory + 500 Yours' },
    ],
  },
  {
    id: 'drum-machine',
    tabLabel: 'Drum Machine',
    title: '11-Track Drum Machine with Style Generator',
    group: 'Performance',
    image: '/assets/screens/drum-machine.webp',
    thumb: '/assets/screens/drum-machine-small.webp',
    alt: 'SY.CORE Z-16 Drum Machine showing an Acid pattern on 11 tracks and 16 steps, pattern tabs A to H, style generator, groove, chain, autofill and fill controls',
    summary:
      'A complete drum section inside the rack: 11 tracks, 8 patterns that switch in time, and generators that write the groove, the fills and the dynamics. It plays any part, so the drums go through the same mixer, effects and outputs as everything else.',
    highlights: [
      'Write a pattern with one of 20 styles, simple or complex, or with the Euclidean generator, then Humanize it.',
      'Chain patterns, add automatic fills every few bars (each pattern its own on the performance page), and use Repeat for live rolls.',
      'Three synthesized kits, electronic, acoustic and percussion, your own sample on any track, and a Pattern Library with about 200 patterns, MIDI in and out, and Variation.',
    ],
    keySpecs: [
      { label: 'Grid', value: '11 Tracks × 16 Steps' },
      { label: 'Patterns', value: '8 (A–H) + Fill' },
      { label: 'Track Length', value: '1–16, Polymetric' },
    ],
  },
  {
    id: 'keymap-zones',
    tabLabel: 'Keymap & Zones',
    title: 'Multisample Keymap & Loop Waveform Editor',
    group: 'Sampling & Mix',
    image: '/assets/screens/keymap-zones.webp',
    thumb: '/assets/screens/keymap-zones-small.webp',
    alt: 'SY.CORE Z-16 Keymap and Zones editor showing the drum kit zones on the C-1 to G9 keyboard, the parameters of the selected zone, and its waveform in full detail',
    summary:
      'Inspect and edit multi-zone instruments across the full C-1 to G9 keyboard range. Powered by 4-point cubic Hermite interpolation and click-free crossfade looping with native importers for .E4B, SoundFont 2, .SFZ, and .WAV folders.',
    highlights: [
      'Native binary parser for .E4B banks, both big-endian and little-endian.',
      'Automatic pitch note detection from filenames when importing .WAV or .FLAC multisample folders.',
      'Per-zone key/velocity bounds, root key, coarse/fine tuning, sample start, and crossfade loop markers.',
    ],
    keySpecs: [
      { label: 'Resampling', value: '4-Point Hermite' },
      { label: 'Formats', value: '.E4B / .SF2 / .SFZ / .WAV' },
      { label: 'Key Range', value: 'C-1 to G9 (128 Keys)' },
    ],
  },
  {
    id: 'mixer',
    tabLabel: '16-Ch Mixer',
    title: '16-Channel Multitimbral Part Mixer & Layering',
    group: 'Sampling & Mix',
    image: '/assets/screens/mixer.webp',
    thumb: '/assets/screens/mixer-small.webp',
    alt: 'SY.CORE Z-16 16-Channel Multitimbral Part Mixer showing CH 01 to CH 16 with MIDI IN routing, Mute, Solo, Program Change toggles, volume, pan, and aux presets',
    summary:
      'Command all 16 independent parts in a single high-density console. Assign multiple parts to the same MIDI IN channel to build rich velocity-balanced hardware layers, toggle per-part Program Change filtering, and load or save full Multi-Setups.',
    highlights: [
      'Stack unlimited parts on one MIDI IN channel while retaining independent presets, pan, FX, and sequencers.',
      'Individual Mute, Solo, Program Change enable, volume, pan, and Aux A/B send presets on every channel.',
      'LOAD MULTI and SAVE MULTI recall or snapshot all 16 parts, buses, BPM, and macro CCs in one file.',
    ],
    keySpecs: [
      { label: 'Parts', value: 'CH 01 – CH 16' },
      { label: 'Layering', value: 'Shared MIDI IN Routing' },
      { label: 'Snapshots', value: 'Load / Save Multi (.JSON)' },
    ],
  },
  {
    id: 'banks-presets',
    tabLabel: 'Banks',
    title: 'Bank, Category & Portable .Z16 Sound Pack Manager',
    group: 'Sampling & Mix',
    image: '/assets/screens/banks-presets.webp',
    thumb: '/assets/screens/banks-presets-small.webp',
    alt: 'SY.CORE Z-16 Banks and Presets page showing the bank menu, search and filters, move and copy controls, and the preset list with category and type columns',
    summary:
      'Organize thousands of patches across MIDI Program Change banks with instant search, source filters (Synth, E4B, SF2, SFZ, WAV), Favorites, bulk category assignment, and portable .z16 Sound Packs that bundle presets and WAV samples into one shareable archive.',
    highlights: [
      'Batch .SF2 / .ZIP import converts multi-file archives into dedicated or merged banks with automatic WAV extraction.',
      'Shift-click multi-selection supports bulk Move, Copy, and Category reassignment across banks.',
      'Export and import self-contained .z16 Sound Packs with manifest metadata and relative sample folders.',
    ],
    keySpecs: [
      { label: 'Pack Format', value: 'Portable .Z16 Archive' },
      { label: 'Filters', value: 'Search / Cat / Source / Fav' },
      { label: 'MIDI Map', value: 'PC 000–127 + CC0/32' },
    ],
  },
  {
    id: 'output-bus',
    tabLabel: 'Output Bus',
    title: '8-Bus Multi-Out Routing & Global Master FX',
    group: 'Sampling & Mix',
    image: '/assets/screens/output-bus.webp',
    thumb: '/assets/screens/output-bus-small.webp',
    alt: 'SY.CORE Z-16 Output and Bus Matrix displaying 8 stereo bus strips, Aux FX A Stereo Chorus and Ping-Pong Delay, Aux FX B Algorithmic Reverb, and per-channel bus routing',
    summary:
      'Route any of the 16 MIDI parts to 8 stereo buses (OUT 1/2 through OUT 15/16) or 8 mono direct outputs (MONO 1–8) for multi-channel DAW tracking—or enable automatic 2-channel downmix for headphone and laptop sessions.',
    highlights: [
      'Independent L/R level meters, gain control, mute, and transparent soft-limiter on every stereo bus.',
      'Dedicated global Master FX buses (Algorithmic Stereo Reverb and Stereo Chorus / Ping-Pong Delay) with selectable return buses.',
      'Per-channel multi-out assignment matrix updates lock-free without interrupting audio playback.',
    ],
    keySpecs: [
      { label: 'Stereo Buses', value: 'OUT 1/2 – OUT 15/16' },
      { label: 'Direct Outs', value: 'MONO 1 – MONO 8' },
      { label: 'Safety', value: 'Per-Bus Soft Limiter' },
    ],
  },
  {
    id: 'midi',
    tabLabel: 'MIDI & Macros',
    title: '16-Ch MIDI Router, Keyboard Split & MIDI Learn',
    group: 'System',
    image: '/assets/screens/midi.webp',
    thumb: '/assets/screens/midi-small.webp',
    alt: 'SY.CORE Z-16 MIDI configuration screen displaying Launchkey MK4 input device, 16-channel activity monitor, Live MIDI Monitor, and MIDI A to P CC mapping grid',
    summary:
      'Low-latency midir routing across all 16 channels with 3-range Keyboard Split, per-split Latch (FIFO/BLOCK with CC MIDI Learn), external 24 PPQN MIDI Clock sync, and one-click MIDI Learn for all 16 hardware macros.',
    highlights: [
      'Keyboard Split divides one controller into up to 3 overlapping or adjacent note ranges playing independent parts or layers.',
      'Per-split LATCH (1–5 voices) can be toggled hands-free from any learned pedal or MIDI button.',
      'Per-channel macro scope ensures a CC received on MIDI channel 1 moves only the parts listening to channel 1.',
    ],
    keySpecs: [
      { label: 'Default Macros', value: 'CC #20 – CC #35' },
      { label: 'Keyboard Split', value: '3 Ranges + Per-Split Latch' },
      { label: 'Clock Lock', value: '24 PPQN MIDI Sync' },
    ],
  },
  {
    id: 'audio',
    tabLabel: 'Audio & DSP',
    title: 'Native Rust Audio Driver & Multi-Core DSP Engine',
    group: 'System',
    image: '/assets/screens/audio.webp',
    thumb: '/assets/screens/audio-small.webp',
    alt: 'SY.CORE Z-16 Audio settings screen displaying Native Rust WASAPI driver, 48000 Hz sample rate, 6 DSP worker threads, and real-time engine diagnostics',
    summary:
      'Built on cpal and a lock-free multi-core Rust DSP scheduler with configurable worker threads, CPU affinity limits, and automatic idle channel sleep. The same engine runs as a VST3 / CLAP plugin.',
    highlights: [
      'Hot-restart audio driver, sample rate (44.1 to 96 kHz), and buffer size (64–1024 samples) without losing loaded multis.',
      'Supports ASIO and WASAPI (Windows), CoreAudio (macOS), and ALSA / JACK (Linux).',
      'Idle Channel & FX Auto-Sleep bypasses silent channels and Aux FX automatically after audio tails decay.',
    ],
    keySpecs: [
      { label: 'Sample Rates', value: '44.1 / 48 / 88.2 / 96 kHz' },
      { label: 'Plugin', value: 'Native VST3 / CLAP' },
      { label: 'Architecture', value: 'Zero-Alloc Lock-Free' },
    ],
  },
  {
    id: 'splashscreen',
    tabLabel: 'Boot Screen',
    title: '2U Hardware Power-On Splash & Morph Filter Scope',
    group: 'Performance',
    image: '/assets/screens/splashscreen.webp',
    thumb: '/assets/screens/splashscreen-small.webp',
    alt: 'SY.CORE Z-16 hardware power-on splash screen displaying the Morph Filter Scope, 16-channel 128-voice specifications, and Power On button',
    summary:
      'Every session begins with the 2U hardware initialization faceplate displaying live Frame A → Formant B morph telemetry, Native Rust 48 kHz / 32-bit DSP confirmation, and optional skip-intro boot for rapid studio recall.',
    highlights: [
      'Restores your last 16-part session, active bank, keyboard split, drum machine state, MIDI port, and audio setup automatically.',
      'Re-accessible at any time from the SY.CORE Z-16 brand plate in the top rack strip.',
      'Keyboard-ready power-on via Enter or Space.',
    ],
    keySpecs: [
      { label: 'Chassis', value: '19" 2U Desktop Rack' },
      { label: 'Precision', value: '32-Bit Floating DSP' },
      { label: 'Session Recall', value: 'Auto-Save Every 5s' },
    ],
  },
];

export const FILTER_MODELS: FilterModel[] = [
  {
    id: 'ladder24',
    name: 'Analog Ladder (ZDF)',
    code: 'LADDER 24',
    character:
      'Warm 4-pole zero-delay-feedback transistor ladder: high resonance compresses and blooms instead of whistling, self-oscillates cleanly at the top, and saturates on DRIVE.',
    webAudioType: 'lowpass',
    isLadder: true,
  },
  {
    id: 'lp24',
    name: 'LP 24dB Resonant',
    code: 'LP24 RES',
    character: 'Deep, punchy 4-pole/12-pole analog low-pass with liquid resonance.',
    webAudioType: 'lowpass',
  },
  {
    id: 'lp12',
    name: 'LP 12dB Classic',
    code: 'LP12 CLSC',
    character: 'Open, airy vintage 2-pole/6-pole low-pass suited for polyphonic synths and pianos.',
    webAudioType: 'lowpass',
  },
  {
    id: 'hp24',
    name: 'HP 24dB Resonant',
    code: 'HP24 RES',
    character: 'Steep resonant high-pass for thin air layers, risers, and sub sculpting.',
    webAudioType: 'highpass',
  },
  {
    id: 'bp12',
    name: 'BP 12dB Vocal',
    code: 'BP12 VOC',
    character: 'Focused resonant bandpass for cutting leads, brass swells, and nasal timbres.',
    webAudioType: 'bandpass',
  },
  {
    id: 'formant-ah',
    name: 'Vocal Formant Ah',
    code: 'FORMNT AH',
    character: 'Open vowel spectral peaks ("Aah") for talking pads and evolving choirs.',
    webAudioType: 'peaking',
    formantPeaks: [
      { freqRatio: 0.72, gainDb: 14, q: 4.8 },
      { freqRatio: 1.25, gainDb: 11, q: 5.5 },
      { freqRatio: 2.55, gainDb: 7, q: 6.5 },
    ],
  },
  {
    id: 'formant-ee',
    name: 'Vocal Formant Ee',
    code: 'FORMNT EE',
    character: 'Bright, expressive upper-mid vowel ("Eee") that morphs seamlessly from Ah.',
    webAudioType: 'peaking',
    formantPeaks: [
      { freqRatio: 0.32, gainDb: 12, q: 5.2 },
      { freqRatio: 2.15, gainDb: 13, q: 6.2 },
      { freqRatio: 3.1, gainDb: 9, q: 7.0 },
    ],
  },
  {
    id: 'formant-oo',
    name: 'Vocal Formant Oo',
    code: 'FORMNT OO',
    character: 'Dark, hollow low-mid vowel ("Ooo") ideal for deep atmospheric beds.',
    webAudioType: 'peaking',
    formantPeaks: [
      { freqRatio: 0.36, gainDb: 14, q: 4.5 },
      { freqRatio: 0.85, gainDb: 10, q: 5.4 },
      { freqRatio: 2.2, gainDb: 4, q: 6.0 },
    ],
  },
  {
    id: 'phaser-6s',
    name: '6-Stage Phaser Notch',
    code: 'PHASER 6S',
    character: 'Deep comb-like phase notches that sweep dramatically under LFO or macro morph.',
    webAudioType: 'notch',
    formantPeaks: [
      { freqRatio: 0.45, gainDb: -16, q: 6.0 },
      { freqRatio: 1.0, gainDb: -18, q: 6.5 },
      { freqRatio: 2.15, gainDb: -15, q: 6.0 },
    ],
  },
  {
    id: 'metal-comb',
    name: 'Metallic Comb',
    code: 'METL COMB',
    character: 'Resonant metallic bell and Karplus-style overtones for percussion and sci-fi textures.',
    webAudioType: 'peaking',
    formantPeaks: [
      { freqRatio: 0.65, gainDb: 12, q: 7.5 },
      { freqRatio: 1.35, gainDb: 13, q: 8.0 },
      { freqRatio: 2.1, gainDb: 11, q: 8.0 },
      { freqRatio: 3.15, gainDb: 9, q: 8.5 },
    ],
  },
  {
    id: 'peak-tilt',
    name: 'Peak Tilt EQ',
    code: 'PEAK TILT',
    character: 'Musical spectral tilt tailored for natural acoustic piano, electric piano, and strings.',
    webAudioType: 'highshelf',
    tiltSlope: 1,
  },
];

export const SIGNAL_FLOW_STAGES: SignalFlowStage[] = [
  {
    id: 'source',
    step: '01',
    name: 'Dual-Osc Synth & Keygroups',
    moduleFile: 'voice_engine.rs · e4b_importer.rs',
    shortSpec: '128 Vox · 4-Pt PolyBLEP · OSC B + PWM',
    description:
      'Each of the 16 multitimbral parts plays either multi-zone .E4B / .SF2 / .SFZ / .WAV keygroups with 4-point cubic Hermite interpolation or a dual-oscillator 4-point PolyBLEP synth with independent OSC B, PWM, stereo WIDTH, and ANALOG DRIFT.',
    details: [
      '4-point cubic B-spline PolyBLEP minimizes upper-register aliasing across Saw, Square/PWM, and Sub.',
      'Independent OSC B waveform, level, and semitone offset (±24 st) plus stereo WIDTH (0–100%) and per-voice ANALOG DRIFT.',
      'Sample-accurate 64-step per-part sequencers and the 11-track Drum Machine run directly inside the audio thread.',
    ],
  },
  {
    id: 'morph-filter',
    step: '02',
    name: 'ZDF Ladder & Morph Filter',
    moduleFile: 'voice_engine.rs · filter',
    shortSpec: '11 Models · LADDER 24 · 6 / 12-Pole',
    description:
      'Stereo cascaded filter engine morphing smoothly between any two of 11 models—including the zero-delay-feedback LADDER 24 analog transistor ladder—via MORPH (-100% to +100%), CUTOFF (20 Hz–20 kHz), RESONANCE, and ADAA DRIVE.',
    details: [
      'LADDER 24 blooms and compresses naturally under high resonance, self-oscillates cleanly, and crossfade-morphs with any frame.',
      'Instant switching between 6-pole (12 dB/oct) and 12-pole (24 dB/oct) topology.',
      'Per-voice Analog Drift adds ±0.15 octave filter cutoff tolerance like discrete hardware voice cards.',
    ],
  },
  {
    id: 'amp-mod',
    step: '03',
    name: 'DADSR Amp & 24-Slot Mod Matrix',
    moduleFile: 'modulation_matrix.rs',
    shortSpec: '3 DADSR · 2 LFO · 24 Cord-to-Cord',
    description:
      'Per-voice 5-stage Delay-Attack-Hold-Decay-Sustain-Release envelopes and dual clock-synced LFOs drive a 24-slot bipolar modulation matrix where any cord can dynamically scale the depth of any other cord.',
    details: [
      '33 modulation sources including Performance, 3 DADSR Envelopes, 2 LFOs, MIDI A–P, and Sequencer SEQ P1–P8.',
      'Modulate Synth Pulse Width (PWM ±45%), Synth OSC B Level, Filter Morph, Slide Time, FX Sends, and Coord 01–24.',
      'Three synchronized editor views: Patch Bay, Pin Matrix, and Classic 3×8 encoders.',
    ],
  },
  {
    id: 'insert-fx',
    step: '04',
    name: 'Dual Preset Insert FX & Limiter',
    moduleFile: 'audio_engine.rs',
    shortSpec: 'Slot 1 → Slot 2 · Look-Ahead Limiter',
    description:
      'Summed channel audio passes through two serial stereo insert FX slots (9 selectable DSP algorithms) followed by a per-preset Amp Gain stage (-24 to +12 dB) and a ~1.3 ms look-ahead peak limiter.',
    details: [
      'MIDI A–P macros or LFOs can scale insert wet/dry mix from 0% up to the preset base level.',
      'Includes Chorus, 4-Stage Phaser, Flanger, Ping-Pong Delay, Overdrive, Compressor, Tilt EQ, Tremolo, and 12-Bit Crush.',
      'Mark any Preset FX Template as ★ DEFAULT so the Preset Generator applies it automatically.',
    ],
  },
  {
    id: 'aux-sends',
    step: '05',
    name: 'Global Master Aux FX Buses',
    moduleFile: 'audio_engine.rs',
    shortSpec: 'Aux A Reverb · Aux B Chorus/Delay',
    description:
      'Every part taps into two shared global stereo send processors—Algorithmic Stereo Reverb and Stereo Chorus / Ping-Pong Delay—each with independent return routing to any stereo output bus.',
    details: [
      'Centered stereo delay timing with anti-phase chorus modulation preserves mono imaging.',
      'Per-preset base sends can be scaled dynamically by MIDI macros, velocity, or ModWheel.',
      'Idle Aux FX auto-sleep automatically once reverb and delay tails decay to silence.',
    ],
  },
  {
    id: 'multi-out',
    step: '06',
    name: 'Multi-Out Bus & Native Plugin',
    moduleFile: 'audio_engine.rs · plugin',
    shortSpec: '8 Stereo / 8 Mono · VST3 / CLAP',
    description:
      'Channels route lock-free to 8 stereo buses (OUT 1/2–15/16) or 8 mono direct outputs (MONO 1–8), guarded by per-bus soft limiters. In the VST3 / CLAP plugin the same buses are outputs of your DAW track.',
    details: [
      'Direct hardware output over WASAPI, ASIO, CoreAudio, ALSA, or JACK with optional 2-ch stereo downmix.',
      'The native plugin offers a stereo or a 16-channel multi-out layout and follows the host tempo and transport.',
      '60 fps peak metering and voice/CPU telemetry streamed cleanly to the rack interface.',
    ],
  },
];

export const CORE_SPECIFICATIONS: Array<{ spec: string; value: string; notes: string }> = [
  {
    spec: 'Multitimbral Parts',
    value: '16 Parts (CH 01–16)',
    notes: 'Independent MIDI channels, stacked hardware layers, and 3-range Keyboard Split with per-split Latch',
  },
  {
    spec: 'Shared Polyphony',
    value: '128 Voices',
    notes: 'Dynamic shared allocation across all 16 parts with smart voice stealing',
  },
  {
    spec: 'Synth Oscillators',
    value: '4-Pt PolyBLEP · OSC A + OSC B',
    notes: 'Independent OSC B wave/level/±24 st, Pulse Width (5–95% PWM), stereo WIDTH (0–100%), ANALOG DRIFT (0–100%)',
  },
  {
    spec: 'Morph & Ladder Filter',
    value: '11 Models · 6 / 12-Pole Stereo',
    notes: 'Continuous spectral morphing plus ZDF LADDER 24 transistor ladder with warm resonant bloom and ADAA Drive',
  },
  {
    spec: 'Drum Machine',
    value: '11 Tracks × 16 Steps · 8 Banks',
    notes: 'Polymetric lengths, Chain mode, Fill/Autofill, Repeater (÷2/÷3/÷4), 20 styles, Euclidean generator, Pattern Library with Variation, three synthesized kits',
  },
  {
    spec: 'Preset Generator',
    value: '16 Categories · 9 Moods · FFT',
    notes: 'Includes drawbar Organ & one-shot Drum/Perc, Analog Ladder 24 focus, and offline 32-harmonic analyzer',
  },
  {
    spec: 'Envelopes & LFOs',
    value: '3 × DADSR · 2 × LFO / Ch',
    notes: '5-stage Delay-Attack-Hold-Decay-Sustain-Release + Free Hz or MIDI Clock LFOs',
  },
  {
    spec: 'Modulation Matrix',
    value: '24 Bipolar Slots / Ch',
    notes: '33 sources × 74 destinations including envelope stages, PWM, OSC B Level, Slide Time, and full Cord-to-Cord (Coord 01–24)',
  },
  {
    spec: 'Step Sequencer',
    value: '16 Independent Sequencers',
    notes: 'Up to 64 steps × 4 notes, 8 per-step parameters (P1–P8), recording from the keyboard, library with MIDI import and export, 24 PPQN MIDI Clock lock',
  },
  {
    spec: 'Performance',
    value: '16 Pads · 8 Stages',
    notes: 'General Play, sequences, sounds and drum patterns in time; volume and pan of every part, Solo, 26 demos and five templates; MIDI Learn on every control, Launchkey MK4 without it (app)',
  },
  {
    spec: 'Setlist & Recording',
    value: 'MP3 / WAV / FLAC · 24-bit WAV',
    notes: 'Tracks with crossfade, each with its performance; one-button recording of the output, also in 32-bit float (standalone app)',
  },
  {
    spec: 'Mastering',
    value: '-14 / -11 / -8 LUFS or custom',
    notes: 'Six-band equalizer on the spectrum, three-band compressor, true-peak limiter, A / B at the same loudness; WAV in 16 or 24 bit, MP3 up to 320 kbps (standalone app)',
  },
  {
    spec: 'DAW Integration',
    value: 'Native VST3 / CLAP plugin',
    notes: 'The whole instrument inside the DAW (Windows), with its state saved in the project',
  },
  {
    spec: 'Output Routing',
    value: '8 Stereo + 8 Mono Outs',
    notes: 'OUT 1/2–15/16, MONO 1–8, per-bus soft limiter, optional 2-ch stereo downmix',
  },
  {
    spec: 'Sample Formats',
    value: '.E4B · .SF2 · .SFZ · .WAV / .FLAC',
    notes: 'Big-endian & little-endian .E4B, batch .SF2/.ZIP, portable .z16 Sound Packs',
  },
];

export const INSERT_FX_ALGORITHMS: InsertFxAlgorithm[] = [
  { name: 'Stereo Ensemble Chorus', param1: 'Rate (0.15–4.00 Hz)', param2: 'Depth (0–100%)', param3: 'Tone (0–100%)' },
  { name: '4-Stage Stereo Phaser', param1: 'Rate (0.08–4.28 Hz)', param2: 'Depth (0–100%)', param3: 'Feedback (0–82%)' },
  { name: 'Jet Stereo Flanger', param1: 'Rate (0.08–3.28 Hz)', param2: 'Depth (0–100%)', param3: 'Feedback (0–82%)' },
  { name: 'Ping-Pong Tape Delay', param1: 'Time (35–795 ms)', param2: 'Feedback (0–88%)', param3: 'Damp / Tone (0–100%)' },
  { name: 'Tube / Tape Overdrive', param1: 'Drive (0–100%)', param2: 'Tone (0–100%)', param3: 'Output Trim (35–150%)' },
  { name: 'Compressor', param1: 'Amount (0–100%)', param2: 'Attack (0.1–50 ms)', param3: 'Release (40–800 ms)' },
  { name: '3-Band Tilt EQ', param1: 'Low Shelf (±9.0 dB)', param2: 'High Shelf (±9.0 dB)', param3: 'Mid Body (±7.0 dB)' },
  { name: 'Stereo Tremolo / Auto-Pan', param1: 'Rate (0.25–12.00 Hz)', param2: 'Depth (0–100%)', param3: 'Stereo Spread (0–100%)' },
  { name: 'Vintage 12-Bit / Lo-Fi Crush', param1: 'Bit Depth (16 → 2 bit)', param2: 'Downsample (1x–20x)', param3: 'LPF Tone (0–100%)' },
];

export const MIDI_IMPLEMENTATION_CHART: Array<{ message: string; cc: string; behavior: string }> = [
  { message: 'Note On / Note Off', cc: 'Velocity', behavior: 'Triggers poly/mono voices, Keyboard Split ranges, latch hold, or sequencer KEY / FOLLOW' },
  { message: 'Pitch Bend', cc: '14-bit', behavior: 'Per-part pitch bend (±2 semitones default across layered and split parts)' },
  { message: 'Mod Wheel', cc: 'CC #1', behavior: 'ModWheel source in Modulation Matrix (e.g. PWM, Organ vibrato) and scalable Preset FX sends' },
  { message: 'Portamento Time & Switch', cc: 'CC #5 / #65', behavior: 'Overrides preset Slide Time (0 = off to 127 = 5 s) and toggles glide' },
  { message: 'Channel Volume', cc: 'CC #7', behavior: 'Controls part mixer level on all parts listening to that MIDI channel' },
  { message: 'Sustain Pedal', cc: 'CC #64', behavior: 'Hold / damper sustain per part' },
  { message: 'Bank Select & Program Change', cc: 'CC #0 / #32 / PC', behavior: 'Switches banks and loads PC 000–127 on parts with PC enabled' },
  { message: 'Hardware Macros MIDI A–P', cc: 'CC #20 – #35', behavior: '16 global macro slots with MIDI Learn and per-channel receive scope' },
  { message: 'MIDI Clock & Transport', cc: '0xF8 / Start / Stop', behavior: '24 PPQN sync for tempo-locked LFOs, step sequencers, and the Drum Machine; in the plugin, the DAW transport' },
];

export const FACTORY_PRESETS: Array<{ num: string; name: string; category: string; character: string }> = [
  {
    num: '01',
    name: 'Morph Acid Lead',
    category: 'Lead',
    character: 'Resonant LP24 → PHASER 6S morph, velocity-driven bite, tube overdrive, and tape delay.',
  },
  {
    num: '02',
    name: 'Formant Choir Pad',
    category: 'Pad',
    character: 'Vocal FORMNT AH → FORMNT EE morphing choir with stereo ensemble chorus and hall reverb.',
  },
  {
    num: '03',
    name: 'Analog Sub Bass',
    category: 'Bass',
    character: 'Tight low-end LADDER 24 / LP24 foundation with sub oscillator, 25% analog drift, and punchy filter envelope.',
  },
  {
    num: '04',
    name: 'Metallic FM Keys',
    category: 'Keys',
    character: 'Bell-like FM harmonics sculpted through METL COMB filter morphing and ping-pong delay.',
  },
];

export const BUILD_COMMANDS: Array<{
  id: string;
  label: string;
  platform: string;
  command: string;
  notes: string;
}> = [
  {
    id: 'dev',
    label: 'Development Mode',
    platform: 'Windows · macOS · Linux',
    command: 'git clone https://github.com/swina/sycore-z16 && cd sycore-z16 && npx @tauri-apps/cli@2 dev',
    notes: 'Launches the Tauri v2 desktop chassis with hot frontend reload and native Rust DSP backend.',
  },
  {
    id: 'native',
    label: 'Standard Build',
    platform: 'WASAPI · CoreAudio · ALSA',
    command: 'npx @tauri-apps/cli@2 build',
    notes: 'Compiles an optimized standalone desktop binary using each OS native audio driver.',
  },
  {
    id: 'asio',
    label: 'Windows Installer',
    platform: 'App with ASIO + VST3 + CLAP',
    command: 'powershell -ExecutionPolicy Bypass -File installer\\build-windows.ps1 -Asio',
    notes: 'Builds the app with ASIO, the plugins and the installer into dist. Needs the ASIO SDK from Steinberg in src-tauri/vendor/asio_sdk, and LLVM.',
  },
  {
    id: 'jack',
    label: 'Linux JACK',
    platform: 'JACK Audio Connection Kit',
    command: 'npx @tauri-apps/cli@2 build --features jack',
    notes: 'Compiles with JACK Audio Connection Kit support for pro-audio Linux routing.',
  },
];

export const MANUAL_CHAPTERS: ManualChapter[] = [
  {
    id: 'performance',
    number: '01',
    title: 'Performance: Pads, Stages & Launchkey MK4',
    category: 'Section 13c · Performance',
    summary: 'A page to play live: a general Play, eight pads for the parts and eight for their sequences, sounds or drum patterns.',
    points: [
      'Load a demo with SAVE / LOAD…, press Play, choose a part on pads 1–8 and touch pads 9–16 to bring its sequences in: once for a loop, twice quickly for a single time.',
      'STORE and then a stage keeps the combination; a touch recalls it at the next change. Right-click gives it a name.',
      'NEW… begins your own: empty, or from a template (Berlin School, Ambient, Drum & Bass, EDM, Techno) in the key you choose. SOLO (O) lets you hear only the selected part.',
      'EDIT assigns the parts and gives each drum pattern its autofill. A Novation Launchkey MK4 follows the page by itself in the standalone app.',
    ],
  },
  {
    id: 'master',
    number: '02',
    title: 'Master: From a Recording to a File to Publish',
    category: 'Section 13c · Master',
    summary: 'Loudness, peaks, equalizer and compressor for a recording, or for any WAV, FLAC or MP3. Standalone app only.',
    points: [
      'Turn on For a master in FOLDER… before recording: 32-bit float, taken before the limiter, so no peak is cut.',
      'Choose Streaming, CD or Club, MAKE THE MASTER, and compare A and B at the same loudness; SAVE MASTER writes the file beside the recording, EXPORT MP3 the same master as MP3.',
      'Drag the equalizer on the spectrum and hear it at once; LIVE shows original and master as they play.',
    ],
  },
  {
    id: 'setlist-rec',
    number: '03',
    title: 'Setlist & REC',
    category: 'Section 13d · Performance',
    summary: 'The tracks of a concert one after the other, each with its performance, and a recording of what you hear. Standalone app only.',
    points: [
      'Add MP3, WAV or FLAC tracks, set the crossfade for all or for one, and choose the performance and the stage each one begins with.',
      'PLAY AFTER starts the performance with the track, so many seconds after its beginning, to put the first beat in its place.',
      'REC writes a 24-bit WAV; WITH PLAY makes it begin exactly with the performance, FOLDER… chooses where.',
    ],
  },
  {
    id: 'analog-osc-ladder',
    number: '04',
    title: 'Dual-Osc Synth (OSC B, PWM, WIDTH, DRIFT) & LADDER 24',
    category: 'Voice & Filter',
    summary: '4-point PolyBLEP oscillators paired with analog drift, independent OSC B tuning, and a ZDF transistor ladder filter.',
    points: [
      '4-point cubic B-spline PolyBLEP eliminates harsh upper-register aliasing on Saw, Square/PWM, and Sub oscillators.',
      'Set OSC B to Saw, Pulse, or Sine with B LEVEL and B SEMI (±24 st), modulate PW via LFO → Synth Pulse Width, and dial WIDTH to 0–25% for cohesive unison.',
      'ANALOG DRIFT introduces subtle per-oscillator pitch wander (±6 ct) and voice-card cutoff spread (±0.15 oct); pair with LADDER 24 for warm, blooming self-oscillating resonance.',
    ],
  },
  {
    id: 'drum-machine',
    number: '05',
    title: '11-Track Drum Machine, Euclidean & Chain Mode',
    category: 'Drum Machine',
    summary: 'Sample-accurate live drum workstation with 8 pattern banks, a Pattern Library, polymetric lengths, fills, and three synthesized kits.',
    points: [
      '11 tracks × 16 steps with per-step velocity, accent, ratchet (1–4 hits), and independent track step lengths (1–16) for polymetry.',
      'Switch quantized across 8 pattern banks (A–H), chain up to 8 slots, fire Now/Bar Fills or Autofill every N bars, and trigger Repeater (÷2 / ÷3 / ÷4).',
      'Generate instant grooves across 20 styles (Simple / Complex) or Bjorklund Euclidean rhythms, import MIDI files, or choose an electronic, acoustic or percussion kit from KITS…',
    ],
  },
  {
    id: 'step-sequencer-guide',
    number: '06',
    title: 'Step Sequencer (SEQ) — 16 Independent Per-Part Sequencers',
    category: 'Section 6 · Performance',
    summary: 'Sample-accurate 64-step × 4-note polyphonic sequencers with P1–P8 parameter lanes, 24-style generator, and a searchable library.',
    points: [
      'Open via SEQ ▸ on the Main Panel rail; choose MANUAL, TRANSPORT (MIDI Start/Stop), or KEY trigger plus STAY / FOLLOW root transposition and MIDI Learn triggers.',
      'Lock all sequencers to 24 PPQN external MIDI Clock (AUTO) and thin grooves live with CC-assignable SEQ DENSITY without altering the underlying pattern.',
      'Edit up to 4 notes per step with Velocity, Gate, Probability, Accent, legato TIE steps, 8 per-step modulation parameters (P1–P8 → any matrix destination), and find them again in the Sequence Library, with MIDI files in and out.',
    ],
  },
  {
    id: 'daw-plugin',
    number: '07',
    title: 'VST3 / CLAP Plugin',
    category: 'DAW Workflow',
    summary: 'Run the whole SY.CORE Z-16 inside your DAW as a VST3 or CLAP instrument.',
    points: [
      'Choose VST3 and CLAP in the Windows installer; the plugin works without the standalone app open.',
      'Insert SY.CORE Z-16 on an instrument track: MIDI channels 1–16 play the 16 parts. A new instance starts from the standalone app’s last session.',
      'Parts, mixer, buses, split and drums are saved in the DAW project; sequencers and Drum Machine follow its tempo and transport.',
    ],
  },
  {
    id: 'preset-gen-organ-drum',
    number: '08',
    title: '16-Category Preset Generator (Organ & Drum/Perc)',
    category: 'Sound Design',
    summary: 'Expanded parametric synthesis covering drawbar tonewheel organs, one-shot percussion, and Analog Ladder 24 focus.',
    points: [
      'Organ builds drawbar layers (OSC A 8\', OSC B 4\'/2 2/3\'/2\', SUB 16\') with key click, LFO vibrato, and Chorus/Tremolo/Drive.',
      'Drum/Perc generates kicks, toms, and congas with ENV 3 pitch drops, HP/BP filtered noise snares/hats/claps, and FM cowbells/rims.',
      'Mark any Preset FX Template as ★ DEFAULT to automatically apply your signature FX chain to every newly generated patch.',
    ],
  },
  {
    id: 'layering-split',
    number: '09',
    title: 'Multi-Part Hardware Layering & 3-Range Keyboard Split',
    category: 'Mixer & MIDI',
    summary: 'Stack parts onto a single MIDI IN channel or split one controller across three independent note zones with Latch.',
    points: [
      'In MIXER, assign multiple parts to the same MIDI IN channel to layer them; untick PC on secondary parts to keep stacked patches intact.',
      'In MIDI › KEYBOARD SPLIT, define up to 3 overlapping or adjacent note ranges driving any combination of parts 1–16.',
      'Each split includes its own FIFO/BLOCK Latch (1–5 voices) with CC MIDI Learn for hands-free sustain switching.',
    ],
  },
  {
    id: 'cord-sampling',
    number: '10',
    title: 'Cord-to-Cord Matrix, .E4B/.SF2 Sampling & .Z16 Packs',
    category: 'Architecture',
    summary: 'Combine .E4B and SoundFont libraries, portable .z16 sound packs, and 24-slot modulation routing.',
    points: [
      'Modulate any cord depth (Coord 01–24) from another source such as ModWheel, Aftertouch, or Env 3 in Patch Bay, Pin Matrix, or Classic view.',
      'Import .E4B banks, batch .SF2/.ZIP archives, .SFZ instruments, and auto-pitched .WAV folders.',
      'Bundle entire banks and their referenced WAV samples into single shareable .z16 Sound Packs with automatic session restore.',
    ],
  },
];
