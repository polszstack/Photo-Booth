<template>
  <div class="pb-root pb-font-body min-h-screen px-4 py-12 sm:py-16" :style="{ backgroundColor: 'var(--pb-void)' }">
    <div class="max-w-md mx-auto">
      <!-- Header -->
      <header class="text-center mb-10">
        <div
          class="inline-flex items-center gap-3 text-[10px] tracking-[0.3em] uppercase pb-font-mono mb-4"
          :style="{ color: 'var(--pb-mono-dim)' }"
        >
          <span class="w-6 h-px" :style="{ backgroundColor: 'var(--pb-mono-dim)' }"></span>
          Instant Prints, No Film Needed
          <span class="w-6 h-px" :style="{ backgroundColor: 'var(--pb-mono-dim)' }"></span>
        </div>
        <h1
          class="pb-font-display flex items-center justify-center gap-2 text-6xl sm:text-7xl leading-none"
          :style="{ color: 'var(--pb-paper)' }"
        >
          <svg class="w-8 h-8 sm:w-9 sm:h-9 shrink-0" :style="{ color: 'var(--pb-safelight)' }" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.4" />
            <path
              d="M12 2.5 13.6 8 M21.5 12 15.9 13.6 M12 21.5 10.4 16 M2.5 12 8.1 10.4 M18.9 5.1 14.7 9.4 M18.9 18.9 14.7 14.6 M5.1 18.9 9.4 14.6 M5.1 5.1 9.4 9.4"
              stroke="currentColor" stroke-width="1.1" stroke-linecap="round"
            />
          </svg>
          Photo Booth
        </h1>
      </header>

      <!-- Mode Selector -->
      <div class="flex justify-center gap-3 mb-4">
        <button
          @click="!state.isCapturing && (state.mode = 'single')"
          :disabled="state.isCapturing"
          :aria-pressed="state.mode === 'single'"
          class="pb-focus pb-font-mono text-[11px] uppercase tracking-wider px-4 py-2 rounded-full transition-colors duration-150 disabled:opacity-40"
          :style="state.mode === 'single'
            ? { backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }
            : { backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--pb-mono-dim)' }"
        >
          Single
        </button>
        <button
          @click="!state.isCapturing && (state.mode = 'strip')"
          :disabled="state.isCapturing"
          :aria-pressed="state.mode === 'strip'"
          class="pb-focus pb-font-mono text-[11px] uppercase tracking-wider px-4 py-2 rounded-full transition-colors duration-150 disabled:opacity-40"
          :style="state.mode === 'strip'
            ? { backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }
            : { backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--pb-mono-dim)' }"
        >
          Strip · 4 Shots
        </button>
      </div>

      <!-- Timer / Interval Settings -->
      <div
        v-if="!state.capturedImage"
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-6 pb-font-mono text-[10px] uppercase tracking-wider"
        :style="{ color: 'var(--pb-mono-dim)' }"
      >
        <div class="flex items-center gap-2">
          <span>Timer</span>
          <div class="flex gap-1">
            <button
              v-for="t in timerOptions"
              :key="'timer-' + t"
              @click="!state.isCapturing && (state.timerSeconds = t)"
              :disabled="state.isCapturing"
              :aria-pressed="state.timerSeconds === t"
              class="pb-focus w-7 h-7 rounded-full transition-colors duration-150 disabled:opacity-40"
              :style="state.timerSeconds === t
                ? { backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }
                : { backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--pb-mono-dim)' }"
            >
              {{ t }}
            </button>
          </div>
        </div>
        <div v-if="state.mode === 'strip'" class="flex items-center gap-2">
          <span>Gap</span>
          <div class="flex gap-1">
            <button
              v-for="g in gapOptions"
              :key="'gap-' + g"
              @click="!state.isCapturing && (state.shotGapSeconds = g)"
              :disabled="state.isCapturing"
              :aria-pressed="state.shotGapSeconds === g"
              class="pb-focus w-7 h-7 rounded-full transition-colors duration-150 disabled:opacity-40"
              :style="state.shotGapSeconds === g
                ? { backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }
                : { backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--pb-mono-dim)' }"
            >
              {{ g }}
            </button>
          </div>
        </div>
      </div>

      <!-- Booth Panel (camera mode) -->
      <div v-if="!state.capturedImage" class="rounded-[28px] p-3 sm:p-4" :style="{ backgroundColor: 'var(--pb-plum)' }">
        <div class="relative rounded-2xl overflow-hidden p-2" :style="{ backgroundColor: 'var(--pb-plum-light)' }">
          <div class="relative rounded-xl overflow-hidden" style="aspect-ratio: 4/3">
            <video
              ref="videoRef"
              autoplay
              playsinline
              muted
              :class="['w-full h-full object-cover transition-all duration-300 pb-mirror', state.currentFilter]"
            ></video>

            <!-- Progress indicator for strip mode -->
            <div
              v-if="state.mode === 'strip' && state.stripProgress > 0 && state.stripProgress < 4"
              class="absolute top-4 left-4 right-4 z-10"
            >
              <div class="flex gap-1">
                <div
                  v-for="i in 4"
                  :key="i"
                  class="h-1 rounded-full flex-1 transition-all duration-300"
                  :style="{
                    backgroundColor: i <= state.stripProgress ? 'var(--pb-safelight)' : 'rgba(255,255,255,0.3)'
                  }"
                ></div>
              </div>
              <p class="text-white text-xs text-center mt-1 opacity-80">
                {{ state.stripProgress < 4 ? `Shot ${state.stripProgress + 1} of 4` : 'Developing…' }}
              </p>
            </div>

            <!-- Viewfinder vignette -->
            <div class="pointer-events-none absolute inset-0" style="box-shadow: inset 0 0 50px 8px rgba(0,0,0,0.5);"></div>

            <!-- Viewfinder corner brackets -->
            <div class="pointer-events-none absolute inset-3 sm:inset-4" aria-hidden="true">
              <span class="pb-bracket pb-bracket-tl"></span>
              <span class="pb-bracket pb-bracket-tr"></span>
              <span class="pb-bracket pb-bracket-bl"></span>
              <span class="pb-bracket pb-bracket-br"></span>
            </div>

            <!-- Loading Overlay -->
            <div
              v-if="!state.isCameraReady && !state.error"
              class="absolute inset-0 flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(22,19,26,0.72)' }"
            >
              <div class="text-center px-6">
                <svg class="pb-spin mx-auto mb-3" width="34" height="34" viewBox="0 0 24 24" fill="none" :style="{ color: 'var(--pb-paper)' }" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.3" stroke-dasharray="42 14" />
                </svg>
                <p role="status" class="pb-font-mono text-[11px] uppercase tracking-wider" :style="{ color: 'var(--pb-paper)' }">
                  {{ state.permissionState === 'prompt' ? 'Waiting for camera access…' : 'Booth is warming up…' }}
                </p>
              </div>
            </div>

            <!-- Error Overlay -->
            <div
              v-if="state.error && !state.isCameraReady"
              class="absolute inset-0 flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(22,19,26,0.92)' }"
            >
              <div class="text-center max-w-[240px] px-4">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" class="mx-auto mb-3" :style="{ color: 'var(--pb-safelight)' }" aria-hidden="true">
                  <path d="M12 3 2 20h20L12 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  <path d="M12 9v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                  <circle cx="12" cy="17" r="1" fill="currentColor" />
                </svg>
                <p class="pb-font-display text-lg tracking-wide mb-1.5" :style="{ color: 'var(--pb-paper)' }">Booth's Out of Order</p>
                <p role="alert" class="pb-font-body text-xs leading-relaxed mb-4" :style="{ color: 'var(--pb-mono-dim)' }">
                  {{ state.error }}
                </p>
                <button
                  @click="initCamera"
                  class="pb-focus pb-font-mono text-[11px] uppercase tracking-wider px-5 py-2.5 rounded-full transition-transform duration-150 hover:scale-105 active:scale-95"
                  :style="{ backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }"
                >
                  Try Again
                </button>
              </div>
            </div>

            <!-- Countdown -->
            <div
              v-if="state.countdown !== null"
              class="absolute inset-0 flex flex-col items-center justify-center z-10"
              :style="{ backgroundColor: 'rgba(22,19,26,0.35)' }"
              aria-live="assertive"
            >
              <span
                :key="state.countdown"
                class="pb-countdown-pulse pb-font-mono text-8xl font-medium"
                :style="{ color: 'var(--pb-paper)', textShadow: '0 0 44px var(--pb-safelight)' }"
              >
                {{ state.countdown }}
              </span>
              <p
                v-if="state.mode === 'strip'"
                class="pb-font-mono text-[10px] uppercase tracking-[0.25em] -mt-1"
                :style="{ color: 'var(--pb-mono-dim)' }"
              >
                {{ state.stripProgress === 0 ? 'Get ready' : `Shot ${state.stripProgress + 1} of 4` }}
              </p>
            </div>

            <!-- Flash -->
            <div
              v-if="state.isFlashing"
              class="absolute inset-0 z-20 transition-opacity duration-150"
              :class="state.isFlashing ? 'opacity-100' : 'opacity-0'"
              :style="{ backgroundColor: 'var(--pb-flash)' }"
            ></div>
          </div>
        </div>

        <!-- Controls -->
        <div v-if="state.isCameraReady" class="relative flex items-center justify-center py-5">
          <button
            @click="startCapture"
            :disabled="!state.isCameraReady || state.isCapturing"
            aria-label="Take photo"
            class="pb-focus w-16 h-16 rounded-full shadow-lg transition-transform duration-150 hover:scale-105 active:scale-90 disabled:opacity-40 disabled:hover:scale-100"
            :style="{ backgroundColor: 'var(--pb-safelight)', boxShadow: '0 0 0 4px rgba(242,237,228,0.14)' }"
          ></button>

          <button
            v-if="state.availableCameras.length > 1 && !state.isCapturing"
            @click="switchCamera"
            aria-label="Switch camera"
            title="Switch camera"
            class="pb-focus absolute right-2 sm:right-4 w-11 h-11 rounded-full grid place-items-center transition-transform duration-150 hover:scale-105 active:scale-95"
            :style="{ backgroundColor: 'var(--pb-paper)', color: 'var(--pb-ink)' }"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 9a8 8 0 0 1 14-5l2 2M20 4v4h-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M20 15a8 8 0 0 1-14 5l-2-2M4 20v-4h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <button
            v-if="state.isCapturing"
            @click="cancelCapture"
            aria-label="Cancel capture"
            title="Cancel"
            class="pb-focus absolute right-2 sm:right-4 w-11 h-11 rounded-full grid place-items-center transition-transform duration-150 hover:scale-105 active:scale-95"
            :style="{ backgroundColor: 'var(--pb-paper)', color: 'var(--pb-ink)' }"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Instant Print (preview mode) -->
      <div v-else class="space-y-6">
        <!-- Single Photo Preview -->
        <div v-if="state.mode === 'single'" class="pb-print-in mx-auto max-w-xs rounded-sm p-3 pb-7 shadow-2xl" :style="{ backgroundColor: 'var(--pb-paper)' }">
          <div class="pb-frame" :class="'pb-frame-' + state.frameId">
            <template v-if="state.frameId === 'contact'">
              <span class="pb-tick pb-tick-tl"></span>
              <span class="pb-tick pb-tick-tr"></span>
              <span class="pb-tick pb-tick-bl"></span>
              <span class="pb-tick pb-tick-br"></span>
            </template>
            <div class="overflow-hidden rounded-[2px]" style="aspect-ratio: 4/3">
              <img
                ref="imageRef"
                :src="state.originalImage || undefined"
                alt="Captured photo preview"
                :class="['w-full h-full object-cover transition-all duration-300', state.currentFilter]"
              />
            </div>
          </div>
          <p
            class="pb-font-mono text-[11px] tracking-wider text-center mt-3"
            :style="{ color: 'var(--pb-ink)', opacity: 0.55 }"
          >
            {{ state.captureLabel }}
          </p>
        </div>

        <!-- Photo Strip Preview (4 photos combined) -->
        <div v-else class="pb-print-in mx-auto max-w-xs rounded-sm p-3 pb-7 shadow-2xl" :style="{ backgroundColor: 'var(--pb-paper)' }">
          <div class="pb-frame" :class="'pb-frame-' + state.frameId">
            <template v-if="state.frameId === 'contact'">
              <span class="pb-tick pb-tick-tl"></span>
              <span class="pb-tick pb-tick-tr"></span>
              <span class="pb-tick pb-tick-bl"></span>
              <span class="pb-tick pb-tick-br"></span>
            </template>
            <div class="overflow-hidden rounded-[2px]">
              <img
                :src="state.stripImage || undefined"
                alt="Photo strip, four frames"
                :class="['w-full transition-all duration-300', state.currentFilter]"
              />
            </div>
          </div>
          <p
            class="pb-font-mono text-[11px] tracking-wider text-center mt-3"
            :style="{ color: 'var(--pb-ink)', opacity: 0.55 }"
          >
            {{ state.captureLabel }}
          </p>
        </div>

        <div class="flex gap-3 justify-center flex-wrap">
          <button
            @click="retakePhoto"
            class="pb-focus pb-font-mono text-[11px] uppercase tracking-wider px-5 py-3 rounded-full border transition-transform duration-150 hover:scale-105 active:scale-95 flex items-center gap-2"
            :style="{ borderColor: 'var(--pb-mono-dim)', color: 'var(--pb-paper)' }"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 14 4 9l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M4 9h10a6 6 0 0 1 0 12h-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            New Shot
          </button>
          <button
            @click="downloadPhoto"
            :disabled="state.isDownloading"
            class="pb-focus pb-font-mono text-[11px] uppercase tracking-wider px-5 py-3 rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2"
            :style="{ backgroundColor: 'var(--pb-safelight)', color: 'var(--pb-paper)' }"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3v12m0 0-4-4m4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            {{ state.isDownloading ? 'Preparing…' : 'Save To Gallery' }}
          </button>
        </div>

        <!-- Frame Design Picker -->
        <div>
          <p class="pb-font-mono text-[10px] uppercase tracking-[0.25em] text-center mb-4" :style="{ color: 'var(--pb-mono-dim)' }">
            Frame — Pick a Border
          </p>
          <div class="flex gap-3 justify-center flex-wrap">
            <button
              v-for="frame in frames"
              :key="frame.id"
              @click="state.frameId = frame.id"
              :aria-pressed="state.frameId === frame.id"
              class="pb-focus group flex flex-col items-center gap-1.5"
            >
              <span
                class="block transition-transform duration-200 rounded-lg"
                :class="state.frameId === frame.id ? 'scale-105' : 'group-hover:scale-105'"
                :style="{
                  ...frameSwatchStyle(frame.id),
                  outline: state.frameId === frame.id ? '2px solid var(--pb-safelight)' : '2px solid transparent',
                  outlineOffset: '2px',
                  width: '44px',
                  height: '44px'
                }"
              ></span>
              <span
                class="pb-font-mono text-[10px] uppercase tracking-wider"
                :style="{ color: state.frameId === frame.id ? 'var(--pb-safelight)' : 'var(--pb-mono-dim)' }"
              >
                {{ frame.name }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Filter Strip -->
      <div class="mt-10">
        <p class="pb-font-mono text-[10px] uppercase tracking-[0.25em] text-center mb-4" :style="{ color: 'var(--pb-mono-dim)' }">
          Film — Choose Your Look
        </p>
        <div class="flex gap-3 justify-center flex-wrap">
          <button
            v-for="filter in filters"
            :key="filter.name"
            @click="applyFilter(filter)"
            :aria-pressed="state.currentFilter === filter.class"
            class="pb-focus group flex flex-col items-center gap-1.5"
          >
            <span
              class="block transition-transform duration-200 rounded-lg"
              :class="state.currentFilter === filter.class ? 'scale-105' : 'group-hover:scale-105'"
              :style="{
                backgroundImage: 'linear-gradient(135deg, var(--pb-safelight), var(--pb-paper) 65%)',
                filter: filter.cssFilter,
                outline: state.currentFilter === filter.class ? '2px solid var(--pb-safelight)' : '2px solid transparent',
                outlineOffset: '2px',
                width: '52px',
                height: '52px'
              }"
            ></span>
            <span
              class="pb-font-mono text-[10px] uppercase tracking-wider"
              :style="{ color: state.currentFilter === filter.class ? 'var(--pb-safelight)' : 'var(--pb-mono-dim)' }"
            >
              {{ filter.name }}
            </span>
          </button>
        </div>

        <div
          v-if="state.error && state.isCameraReady"
          role="alert"
          class="pb-font-mono text-[11px] text-center rounded-lg mt-6 py-3 px-4"
          :style="{ backgroundColor: 'rgba(199,54,31,0.12)', color: 'var(--pb-safelight)' }"
        >
          {{ state.error }}
        </div>
      </div>

      <!-- Footer -->
      <div class="mt-10 text-center pb-font-mono text-[10px] uppercase tracking-wider space-y-1" :style="{ color: 'var(--pb-mono-dim)' }">
        <p>Pick a look and a timer, then press the shutter</p>
        <p>
          {{ state.mode === 'single' ? 'Single photo' : '4-photo strip' }}
          <template v-if="state.mode === 'strip'"> • {{ state.shotGapSeconds }}s between shots</template>
          • Filters stay editable until you save
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount, nextTick } from 'vue'

// Types
interface Filter {
  name: string
  class: string
  cssFilter: string
}

interface FrameDesign {
  id: string
  name: string
}

type CameraPermissionState = 'unknown' | 'prompt' | 'granted' | 'denied'
type CaptureMode = 'single' | 'strip'

interface State {
  capturedImage: string | null
  originalImage: string | null
  stripImages: string[]
  stripImage: string | null
  captureLabel: string | null
  currentFilter: string
  frameId: string
  isCameraReady: boolean
  isFlashing: boolean
  isCapturing: boolean
  isDownloading: boolean
  countdown: number | null
  stripProgress: number
  mode: CaptureMode
  timerSeconds: number
  shotGapSeconds: number
  error: string | null
  permissionState: CameraPermissionState
  availableCameras: MediaDeviceInfo[]
  currentFacingMode: 'user' | 'environment'
}

// State
const state = reactive<State>({
  capturedImage: null,
  originalImage: null,
  stripImages: [],
  stripImage: null,
  captureLabel: null,
  currentFilter: '',
  frameId: 'none',
  isCameraReady: false,
  isFlashing: false,
  isCapturing: false,
  isDownloading: false,
  countdown: null,
  stripProgress: 0,
  mode: 'strip',
  timerSeconds: 3,
  shotGapSeconds: 2,
  error: null,
  permissionState: 'unknown',
  availableCameras: [],
  currentFacingMode: 'user'
})

// Refs
const videoRef = ref<HTMLVideoElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
const stream = ref<MediaStream | null>(null)
let permissionStatus: PermissionStatus | null = null
let stoppedByVisibilityChange = false
let countdownTimer: ReturnType<typeof setInterval> | null = null
let pendingCountdownResolve: ((image: string | null) => void) | null = null
let captureRunId = 0

// Timer / interval choices, in seconds
const timerOptions = [3, 5, 10]
const gapOptions = [1, 2, 3]

// Filters
const filters: Filter[] = [
  { name: 'Standard', class: '', cssFilter: 'none' },
  { name: 'Noir', class: 'grayscale', cssFilter: 'grayscale(100%)' },
  { name: 'Vintage', class: 'sepia', cssFilter: 'sepia(100%)' },
  { name: 'Soft Focus', class: 'blur-sm', cssFilter: 'blur(4px)' },
  { name: 'Sunlit', class: 'brightness-125', cssFilter: 'brightness(125%)' },
  { name: 'Bold', class: 'contrast-150', cssFilter: 'contrast(150%)' },
  { name: 'Prism', class: 'hue-rotate-180', cssFilter: 'hue-rotate(180deg)' },
  { name: 'Negative', class: 'invert', cssFilter: 'invert(100%)' }
]

// Frame designs applied to the finished print. 'none' is a deliberate,
// selectable option rather than just the absence of a choice.
const frames: FrameDesign[] = [
  { id: 'none', name: 'None' },
  { id: 'darkroom', name: 'Darkroom' },
  { id: 'contact', name: 'Contact' },
  { id: 'reel', name: 'Film Reel' }
]

// Small inline preview swatch for each frame option button
const frameSwatchStyle = (id: string): Record<string, string> => {
  switch (id) {
    case 'darkroom':
      return { backgroundColor: '#16131a', boxShadow: 'inset 0 0 0 2px var(--pb-safelight)' }
    case 'contact':
      return { backgroundColor: 'var(--pb-paper)', border: '1px dashed rgba(33,28,38,0.35)' }
    case 'reel':
      return {
        backgroundColor: '#16131a',
        backgroundImage: 'radial-gradient(circle, var(--pb-paper) 0 2px, transparent 2.5px)',
        backgroundSize: '11px 11px',
        backgroundPosition: 'center'
      }
    default:
      return { backgroundColor: 'var(--pb-paper)', border: '1px solid rgba(33,28,38,0.15)' }
  }
}

// Helpers
const getFilterStyle = (filterClass: string): string => {
  const filter = filters.find(f => f.class === filterClass)
  return filter?.cssFilter || 'none'
}

const formatTimestamp = (date: Date): string => {
  const datePart = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
  const timePart = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  return `${datePart} · ${timePart}`
}

const getErrorMessage = (err: unknown): string => {
  if (!(err instanceof Error)) return 'An unexpected error occurred.'

  switch (err.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'Camera access was denied. Please allow camera permissions for this site in your browser settings and try again.'
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera was found on this device.'
    case 'NotReadableError':
    case 'TrackStartError':
      return 'Your camera is already in use by another application or browser tab.'
    case 'OverconstrainedError':
      return 'No camera on this device matches the requested settings.'
    case 'SecurityError':
      return 'Camera access requires a secure (HTTPS) connection.'
    default:
      return err.message || 'Unable to access the camera.'
  }
}

const applyFilter = (filter: Filter): void => {
  state.currentFilter = filter.class
}

const wait = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms))

// Load a data URL into an Image element and resolve once it's actually decoded,
// so canvas drawing never races ahead of the image data.
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load captured frame.'))
    img.src = src
  })
}

const clearCountdownTimer = (): void => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

const cancelCapture = (): void => {
  captureRunId += 1 // invalidates any in-flight capture loop
  clearCountdownTimer()
  state.countdown = null
  state.isFlashing = false
  state.isCapturing = false
  state.stripProgress = 0
  if (pendingCountdownResolve) {
    const resolve = pendingCountdownResolve
    pendingCountdownResolve = null
    resolve(null)
  }
}

const stopStream = (): void => {
  cancelCapture()
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  if (videoRef.value) {
    videoRef.value.srcObject = null
  }
  state.isCameraReady = false
}

const refreshCameraList = async (): Promise<void> => {
  try {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const devices = await navigator.mediaDevices.enumerateDevices()
    state.availableCameras = devices.filter(d => d.kind === 'videoinput')
  } catch {
    state.availableCameras = []
  }
}

const initCamera = async (): Promise<void> => {
  if (!navigator.mediaDevices?.getUserMedia) {
    state.error = 'Camera access is not supported in this browser.'
    state.permissionState = 'denied'
    return
  }

  state.error = null
  stopStream()

  try {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: state.currentFacingMode,
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    })

    stream.value = mediaStream
    state.permissionState = 'granted'

    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream
      await videoRef.value.play()
      state.isCameraReady = true
    }

    refreshCameraList()
  } catch (err) {
    state.isCameraReady = false
    state.error = getErrorMessage(err)
    if (err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
      state.permissionState = 'denied'
    }
    console.error('Camera error:', err)
  }
}

const switchCamera = async (): Promise<void> => {
  state.currentFacingMode = state.currentFacingMode === 'user' ? 'environment' : 'user'
  await initCamera()
}

const watchPermissionState = async (): Promise<void> => {
  try {
    if (!navigator.permissions?.query) return
    permissionStatus = await navigator.permissions.query({ name: 'camera' as PermissionName })
    state.permissionState = permissionStatus.state as CameraPermissionState

    permissionStatus.onchange = () => {
      if (!permissionStatus) return
      state.permissionState = permissionStatus.state as CameraPermissionState
      if (permissionStatus.state === 'granted' && !state.isCameraReady && !state.capturedImage) {
        initCamera()
      }
    }
  } catch {
    // The 'camera' permission name isn't supported everywhere (e.g. Safari, Firefox) — safe to ignore.
  }
}

// Capture a single frame from the video
const captureFrame = (): string | null => {
  try {
    const video = videoRef.value!
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = video.videoWidth || 1280
    tempCanvas.height = video.videoHeight || 720

    const ctx = tempCanvas.getContext('2d')
    if (!ctx) {
      state.error = 'Unable to create canvas context.'
      return null
    }

    // Mirror the image horizontally so it matches what the user sees in the preview
    ctx.translate(tempCanvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height)

    return tempCanvas.toDataURL('image/png')
  } catch (err) {
    state.error = 'Failed to capture photo: ' + getErrorMessage(err)
    console.error('Capture error:', err)
    return null
  }
}

// Run a countdown of `seconds`, flash, then capture a frame from the video.
// Resolves null if the capture is cancelled mid-countdown (e.g. retake, tab hidden).
const runCountdownAndCapture = (seconds: number): Promise<string | null> => {
  return new Promise((resolve) => {
    pendingCountdownResolve = resolve
    state.countdown = seconds

    countdownTimer = setInterval(() => {
      if (state.countdown === null) return

      if (state.countdown <= 1) {
        clearCountdownTimer()
        state.countdown = null
        state.isFlashing = true
        setTimeout(() => {
          const image = captureFrame()
          state.isFlashing = false
          pendingCountdownResolve = null
          resolve(image)
        }, 120)
      } else {
        state.countdown -= 1
      }
    }, 1000)
  })
}

// Compose a set of captures into a single vertical photo-strip print, complete
// with rounded frames, hairline dividers, and a printed brand/date footer.
const createPhotoStrip = async (images: string[]): Promise<string | null> => {
  if (images.length === 0) return null

  try {
    const loaded = await Promise.all(images.map(loadImage))
    if (document.fonts?.ready) {
      await document.fonts.ready
    }

    const imgWidth = loaded[0].naturalWidth || 640
    const imgHeight = loaded[0].naturalHeight || 480

    const margin = Math.round(imgWidth * 0.035)
    const gap = Math.round(imgWidth * 0.02)
    const footerHeight = Math.round(imgWidth * 0.16)
    const cornerRadius = Math.round(imgWidth * 0.015)

    const stripWidth = imgWidth + margin * 2
    const stripHeight = margin + (imgHeight + gap) * loaded.length + footerHeight

    const canvas = document.createElement('canvas')
    canvas.width = stripWidth
    canvas.height = stripHeight
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      state.error = 'Unable to create canvas context.'
      return null
    }

    // Paper background
    ctx.fillStyle = '#f7f3ec'
    ctx.fillRect(0, 0, stripWidth, stripHeight)

    // Draw each frame with softly rounded corners and a hairline border
    loaded.forEach((img, index) => {
      const x = margin
      const y = margin + index * (imgHeight + gap)

      ctx.save()
      ctx.beginPath()
      ctx.moveTo(x + cornerRadius, y)
      ctx.arcTo(x + imgWidth, y, x + imgWidth, y + imgHeight, cornerRadius)
      ctx.arcTo(x + imgWidth, y + imgHeight, x, y + imgHeight, cornerRadius)
      ctx.arcTo(x, y + imgHeight, x, y, cornerRadius)
      ctx.arcTo(x, y, x + imgWidth, y, cornerRadius)
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(img, x, y, imgWidth, imgHeight)
      ctx.restore()

      ctx.strokeStyle = 'rgba(33,28,38,0.12)'
      ctx.lineWidth = Math.max(1, imgWidth * 0.002)
      ctx.stroke()
    })

    // Footer: brand mark + timestamp, like a printed instant-film caption
    const footerY = margin + (imgHeight + gap) * loaded.length
    const centerX = stripWidth / 2

    ctx.textAlign = 'center'
    ctx.fillStyle = '#211c26'
    ctx.font = `${Math.round(imgWidth * 0.052)}px "Bebas Neue", sans-serif`
    ctx.fillText('PHOTO BOOTH', centerX, footerY + footerHeight * 0.48)

    ctx.fillStyle = 'rgba(33,28,38,0.55)'
    ctx.font = `${Math.round(imgWidth * 0.026)}px "JetBrains Mono", monospace`
    ctx.fillText(formatTimestamp(new Date()), centerX, footerY + footerHeight * 0.8)

    return canvas.toDataURL('image/png')
  } catch (err) {
    state.error = 'Failed to create photo strip: ' + getErrorMessage(err)
    console.error('Strip creation error:', err)
    return null
  }
}

// Start the capture process based on mode. Every shot gets its own countdown:
// the "Timer" setting controls the first shot (and the only shot in single mode),
// and in strip mode the "Gap" setting controls the countdown before each
// following shot, so pacing is fully adjustable instead of a hardcoded delay.
const startCapture = async (): Promise<void> => {
  if (!videoRef.value || !state.isCameraReady || state.isCapturing) {
    return
  }

  const runId = ++captureRunId
  state.isCapturing = true
  state.error = null

  if (state.mode === 'single') {
    const image = await runCountdownAndCapture(state.timerSeconds)
    if (runId !== captureRunId) return // cancelled mid-flight

    if (image) {
      state.originalImage = image
      state.capturedImage = image
      state.captureLabel = formatTimestamp(new Date())
    }
    state.isCapturing = false
    return
  }

  // Strip mode - capture 4 photos, each preceded by its own countdown
  state.stripImages = []
  state.stripProgress = 0

  for (let shot = 0; shot < 4; shot++) {
    const seconds = shot === 0 ? state.timerSeconds : state.shotGapSeconds
    const image = await runCountdownAndCapture(seconds)
    if (runId !== captureRunId) return // cancelled mid-flight

    if (image) {
      state.stripImages.push(image)
      state.stripProgress += 1
    }
  }

  if (state.stripImages.length > 0) {
    const strip = await createPhotoStrip(state.stripImages)
    if (runId !== captureRunId) return // cancelled mid-flight

    if (strip) {
      state.stripImage = strip
      state.capturedImage = strip
      state.originalImage = strip
      state.captureLabel = formatTimestamp(new Date())
    }
  }

  state.isCapturing = false
  state.stripProgress = 0
}

const retakePhoto = async (): Promise<void> => {
  state.capturedImage = null
  state.originalImage = null
  state.stripImage = null
  state.stripImages = []
  state.stripProgress = 0
  state.captureLabel = null
  state.error = null

  await nextTick()
  if (videoRef.value && stream.value) {
    videoRef.value.srcObject = stream.value
    try {
      await videoRef.value.play()
    } catch {
      // Ignore play() interruptions from rapid retake clicks.
    }
  } else if (!stream.value) {
    await initCamera()
  }
}

// Padding around the photo for each frame, as a ratio of the image width
const FRAME_PAD_RATIO: Record<string, number> = {
  none: 0,
  darkroom: 0.035,
  contact: 0.05,
  reel: 0.07
}

// Paint the chosen frame design onto a canvas, with the (filtered) photo
// inset inside it. The frame itself always stays true to its own colors —
// only the photo picks up the selected filter, matching the live preview.
const drawFramedImage = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  frameId: string,
  filterCss: string
): void => {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const padX = Math.round(w * (FRAME_PAD_RATIO[frameId] ?? 0))
  const padY = frameId === 'reel' ? Math.round(w * 0.018) : padX

  canvas.width = w + padX * 2
  canvas.height = h + padY * 2

  if (frameId === 'darkroom') {
    ctx.fillStyle = '#16131a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#c7361f'
    ctx.lineWidth = Math.max(1, w * 0.003)
    ctx.strokeRect(padX * 0.45, padY * 0.45, canvas.width - padX * 0.9, canvas.height - padY * 0.9)
  } else if (frameId === 'contact') {
    ctx.fillStyle = '#f2ede4'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.setLineDash([w * 0.006, w * 0.006])
    ctx.strokeStyle = 'rgba(33,28,38,0.3)'
    ctx.lineWidth = Math.max(1, w * 0.0015)
    ctx.strokeRect(padX * 0.35, padY * 0.35, canvas.width - padX * 0.7, canvas.height - padY * 0.7)
    ctx.setLineDash([])

    const tick = w * 0.022
    const inset = w * 0.01
    ctx.strokeStyle = 'rgba(33,28,38,0.5)'
    ctx.lineWidth = Math.max(1, w * 0.002)
    const corners: Array<[number, number, number, number]> = [
      [inset, inset, 1, 1],
      [canvas.width - inset, inset, -1, 1],
      [inset, canvas.height - inset, 1, -1],
      [canvas.width - inset, canvas.height - inset, -1, -1]
    ]
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy + tick * dy)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx + tick * dx, cy)
      ctx.stroke()
    })
  } else if (frameId === 'reel') {
    ctx.fillStyle = '#16131a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const holeR = padX * 0.3
    const spacing = holeR * 4.4
    ctx.fillStyle = '#f2ede4'
    for (let y = spacing / 2; y < canvas.height; y += spacing) {
      ctx.beginPath()
      ctx.arc(padX / 2, y, holeR, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(canvas.width - padX / 2, y, holeR, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.save()
  ctx.filter = filterCss
  ctx.drawImage(img, padX, padY, w, h)
  ctx.restore()
}

const downloadPhoto = async (): Promise<void> => {
  const imageToDownload = state.mode === 'single' ? state.originalImage : state.stripImage

  if (!imageToDownload) {
    state.error = 'No photo to download.'
    return
  }

  state.isDownloading = true
  state.error = null

  try {
    const img = await loadImage(imageToDownload)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      state.error = 'Unable to create canvas context.'
      return
    }

    drawFramedImage(ctx, canvas, img, state.frameId, getFilterStyle(state.currentFilter))

    const finalImage = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const suffix = state.mode === 'single' ? 'photo' : 'strip'
    link.download = `photo-booth-${suffix}-${timestamp}.png`
    link.href = finalImage

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    state.error = 'Failed to download photo: ' + getErrorMessage(err)
    console.error('Download error:', err)
  } finally {
    state.isDownloading = false
  }
}


const handleVisibilityChange = (): void => {
  if (document.hidden) {
    if (state.isCameraReady) {
      stopStream()
      stoppedByVisibilityChange = true
    }
  } else if (stoppedByVisibilityChange && !state.capturedImage) {
    stoppedByVisibilityChange = false
    initCamera()
  }
}

// Lifecycle Hooks
onMounted(() => {
  watchPermissionState()
  initCamera()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onBeforeUnmount(() => {
  stopStream()
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  if (permissionStatus) {
    permissionStatus.onchange = null
  }
})
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');

.pb-root {
  --pb-void: #16131a;
  --pb-plum: #2a2130;
  --pb-plum-light: #3c2f44;
  --pb-safelight: #c7361f;
  --pb-paper: #f2ede4;
  --pb-ink: #211c26;
  --pb-flash: #fffdf7;
  --pb-mono-dim: #9c90a8;
}

.pb-font-display {
  font-family: 'Bebas Neue', system-ui, sans-serif;
  letter-spacing: 0.02em;
}
.pb-font-body {
  font-family: 'Work Sans', system-ui, sans-serif;
}
.pb-font-mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

.pb-focus:focus-visible {
  outline: 2px solid var(--pb-safelight);
  outline-offset: 3px;
}

/* Mirror the video preview for a selfie-view experience */
.pb-mirror {
  transform: scaleX(-1);
}

/* Viewfinder corner brackets */
.pb-bracket {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: rgba(242, 237, 228, 0.55);
  border-style: solid;
  border-width: 0;
}
.pb-bracket-tl { top: 0; left: 0; border-top-width: 2px; border-left-width: 2px; border-top-left-radius: 4px; }
.pb-bracket-tr { top: 0; right: 0; border-top-width: 2px; border-right-width: 2px; border-top-right-radius: 4px; }
.pb-bracket-bl { bottom: 0; left: 0; border-bottom-width: 2px; border-left-width: 2px; border-bottom-left-radius: 4px; }
.pb-bracket-br { bottom: 0; right: 0; border-bottom-width: 2px; border-right-width: 2px; border-bottom-right-radius: 4px; }

/* Frame designs wrap the finished print. 'none' renders no chrome at all. */
.pb-frame {
  position: relative;
}
.pb-frame-none {
  padding: 0;
}
.pb-frame-darkroom {
  padding: 3%;
  background-color: #16131a;
  border-radius: 4px;
  box-shadow: inset 0 0 0 2px var(--pb-safelight);
}
.pb-frame-contact {
  padding: 4%;
  background-color: var(--pb-paper);
  border: 1px dashed rgba(33, 28, 38, 0.3);
  border-radius: 2px;
}
.pb-frame-reel {
  padding: 0 7%;
  background-color: #16131a;
  border-radius: 4px;
}
.pb-frame-reel::before,
.pb-frame-reel::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 7%;
  background-image: radial-gradient(circle, var(--pb-paper) 0 30%, transparent 34%);
  background-size: 100% 11%;
  background-repeat: repeat-y;
  background-position: center;
}
.pb-frame-reel::before { left: 0; }
.pb-frame-reel::after { right: 0; }

/* Contact-sheet crop-mark ticks, echoing the viewfinder brackets above */
.pb-tick {
  position: absolute;
  width: 10px;
  height: 10px;
  border-color: rgba(33, 28, 38, 0.45);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}
.pb-tick-tl { top: 6px; left: 6px; border-top-width: 1.5px; border-left-width: 1.5px; }
.pb-tick-tr { top: 6px; right: 6px; border-top-width: 1.5px; border-right-width: 1.5px; }
.pb-tick-bl { bottom: 6px; left: 6px; border-bottom-width: 1.5px; border-left-width: 1.5px; }
.pb-tick-br { bottom: 6px; right: 6px; border-bottom-width: 1.5px; border-right-width: 1.5px; }

@keyframes pbSpin {
  to { transform: rotate(360deg); }
}
.pb-spin {
  animation: pbSpin 2.2s linear infinite;
  transform-origin: center;
}

@keyframes pbCountdownPulse {
  0% { transform: scale(1.5); opacity: 0; }
  60% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
.pb-countdown-pulse {
  display: inline-block;
  animation: pbCountdownPulse 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes pbPrintIn {
  0% { transform: translateY(-22px) rotate(0deg); opacity: 0; }
  100% { transform: translateY(0) rotate(-1.2deg); opacity: 1; }
}
.pb-print-in {
  animation: pbPrintIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
  .pb-spin,
  .pb-countdown-pulse,
  .pb-print-in {
    animation: none !important;
  }
}
</style>