export interface Filter {
  name: string
  class: string
  cssFilter: string
}

export interface PhotoBoothState {
  capturedImage: string | null
  currentFilter: string
  isCameraReady: boolean
  error: string | null
}

export type FilterMap = Record<string, string>