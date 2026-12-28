import { createEffect, createSignal, onSettled } from 'solid-js'
import { Button, Icon, Slider } from 'emspace'
import { themes } from './themes'
import './AudioDeck.css'

function time(seconds: number) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}

// A small mono overview is optional. Large recordings can stream directly
// from their object URL without allocating a buffer for the entire track.
async function peaks(file: File) {
  const context = new OfflineAudioContext(1, 1, 8000)
  const buffer = await context.decodeAudioData(await file.arrayBuffer())
  const samples = buffer.getChannelData(0)
  const count = 160
  const step = samples.length / count
  return Array.from({ length: count }, (_, i) => {
    let peak = 0
    for (let j = Math.floor(i * step); j < (i + 1) * step; j++) {
      peak = Math.max(peak, Math.abs(samples[j]))
    }
    const height = Math.max(0.8, Math.min(19, peak * 24))
    return 'M' + (i * 3 + 1) + ' ' + (20 - height) + 'v' + 2 * height
  }).join('')
}

function Reel(props: { fill: number }) {
  return (
    <div class="deck-reel" style={{ '--fill': 41 + 51 * props.fill + '%' }}>
      <div class="deck-rotor">
        <i />
        <i />
        <i />
        <div />
      </div>
    </div>
  )
}

export function AudioDeck(props: { active: boolean }) {
  let audio!: HTMLAudioElement
  let picker!: HTMLInputElement
  let url = ''
  let fileForPreview: File | undefined
  const [dropError, setDropError] = createSignal(false)
  const [dragging, setDragging] = createSignal(false)
  const [name, setName] = createSignal('')
  const [duration, setDuration] = createSignal(0)
  const [position, setPosition] = createSignal(0)
  const [playing, setPlaying] = createSignal(false)
  const [looping, setLooping] = createSignal(false)
  const [error, setError] = createSignal('')
  const [waveform, setWaveform] = createSignal('')
  const fraction = () => (duration() ? position() / duration() : 0)

  function release() {
    audio.pause()
    if (url) URL.revokeObjectURL(url)
    url = ''
  }
  onSettled(() => release)
  createEffect(
    () => props.active,
    (active) => {
      if (!active) audio.pause()
    },
  )

  function open(file: File) {
    setDropError(false)
    release()
    setError('')
    setPlaying(false)
    setPosition(0)
    setDuration(0)
    setWaveform('')
    setName(file.name)
    fileForPreview = file
    url = URL.createObjectURL(file)
    audio.src = url
    picker.value = ''
  }

  function ready() {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
      setError('Try a different audio file.')
      return
    }
    setDuration(audio.duration)
    const file = fileForPreview
    fileForPreview = undefined
    const current = url
    if (
      file &&
      file.size < 32 * 1024 * 1024 &&
      audio.duration < 900 &&
      typeof OfflineAudioContext !== 'undefined'
    ) {
      void peaks(file)
        .then((path) => {
          if (current === url) setWaveform(path)
        })
        .catch(() => {
          /* Playback can still work without a waveform. */
        })
    }
  }

  async function toggle() {
    if (!audio.paused) return audio.pause()
    const current = url
    try {
      await audio.play()
    } catch {
      if (url === current && props.active) setError('Playback unavailable. Open another file.')
    }
  }

  return (
    <section
      class="audio-scene"
      aria-label="Reel player"
      {...themes.audio}
      data-dragging={dragging() ? 'true' : undefined}
      onDragOver={(event) => {
        if (!event.dataTransfer?.types.includes('Files')) return
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!(
          event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
        ))
          setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        const file = event.dataTransfer?.files[0]
        if (!file) return
        if (
          file.type &&
          !file.type.startsWith('audio/') &&
          !/\.(mp3|wav|flac|ogg|aac|m4a|opus)$/i.test(file.name)
        ) {
          setDropError(true)
          return
        }
        open(file)
      }}
    >
      <div class="deck" data-playing={playing() ? 'true' : 'false'}>
        <div class="deck-head">
          <h2>
            Rotor<span>®</span>
          </h2>
          <div>STEREO &nbsp; / &nbsp; R–02</div>
        </div>
        <div class="deck-chassis" aria-hidden="true">
          <Reel fill={1 - fraction()} />
          <Reel fill={fraction()} />
        </div>
        <audio
          ref={audio}
          loop={looping()}
          preload="metadata"
          onLoadedMetadata={ready}
          onDurationChange={() => {
            if (Number.isFinite(audio.duration)) setDuration(audio.duration)
          }}
          onTimeUpdate={() => setPosition(audio.currentTime)}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => {
            setDuration(0)
            setPlaying(false)
            setError('Unsupported audio. Open another file.')
          }}
        />
        <input
          ref={picker}
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => {
            const file = e.currentTarget.files?.[0]
            if (!file) return
            open(file)
          }}
        />
        <div class="deck-display">
          <div role="status">{error() || name() || 'No audio loaded'}</div>
          <div>
            {time(position())} <span>/ {time(duration())}</span>
          </div>
          <div class="deck-track">
            <svg viewBox="0 0 480 40" preserveAspectRatio="none" aria-hidden="true">
              <path d={waveform() || 'M0 20H480'} stroke-width="2" stroke="currentColor" />
            </svg>
            <i style={{ width: fraction() * 100 + '%' }} />
            <Slider
              aria-label="Playback position"
              min={0}
              max={duration() || 1}
              step={0.01}
              disabled={!duration()}
              value={position()}
              aria-valuetext={time(position())}
              onInput={(e) => {
                audio.currentTime = e.currentTarget.valueAsNumber
                setPosition(audio.currentTime)
              }}
            />
          </div>
        </div>
        <div class="deck-keys">
          <Button onClick={() => picker.click()}>
            <Icon name="folder" size={17} />
            Open audio
          </Button>
          <Button
            aria-label="Loop"
            aria-pressed={looping() ? 'true' : 'false'}
            onClick={() => setLooping((v) => !v)}
          >
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M16 9V7a2 2 0 0 0-2-2H3m3 3L3 5l3-3m-2 9v2a2 2 0 0 0 2 2h11m-3-3 3 3-3 3" />
            </svg>
          </Button>
          <Button
            disabled={!duration()}
            aria-label="Rewind to start"
            onClick={() => {
              audio.currentTime = 0
            }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 3h3v14H2Zm4 7 11-7v14Z" />
            </svg>
          </Button>
          <Button disabled={!duration()} aria-label={playing() ? 'Pause' : 'Play'} onClick={toggle}>
            {playing() ? (
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M4 3h4v14H4zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <Icon name="play" size={20} filled />
            )}
          </Button>
        </div>
      </div>
      <p role="status">
        {dragging()
          ? 'Drop to open'
          : dropError()
            ? 'Choose an audio file.'
            : 'Open or drop an audio file. Playback stays on this device.'}
      </p>
    </section>
  )
}
