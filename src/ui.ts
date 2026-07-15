import {
  DEFAULT_PRESET,
  MAX_FILES,
  PRESETS,
  type CompressedImagePayload,
  type MainToUiMessage,
  type Preset,
  type PresetId,
  type UiToMainMessage,
} from "./shared";

type BatchFile = {
  file: File;
  name: string;
  size: number;
  previewUrl: string;
};

const state: {
  files: BatchFile[];
  preset: PresetId;
  compressedBytes: number | null;
  busy: boolean;
  error: string | null;
  stats: {
    totalImagesProcessed: number;
    totalUsers: number;
    totalTimeSavedSeconds: number;
  };
} = {
  files: [],
  preset: DEFAULT_PRESET,
  compressedBytes: null,
  busy: false,
  error: null,
  stats: {
    totalImagesProcessed: 0,
    totalUsers: 0,
    totalTimeSavedSeconds: 0,
  },
};

const WAITING_PHRASES = [
  "Polishing pixels ✨",
  "Making screenshots lighter 🪄",
  "Aligning the tiny details 📐",
  "Packing the research board 🧳",
  "Giving PNGs a spa day 🫧",
  "Trimming file weight ⚖️",
  "Preparing a cleaner canvas 🎨",
  "Squeezing with designer care 💅",
];

const MIN_BUSY_MS = 2200;

let waitingPhraseTimer: number | null = null;
let waitingPhraseIndex = 0;

const elements = {
  dropZone: byId<HTMLLabelElement>("dropZone"),
  fileInput: byId<HTMLInputElement>("fileInput"),
  previewStack: byId<HTMLElement>("previewStack"),
  previewTitle: byId<HTMLElement>("previewTitle"),
  addMoreButton: byId<HTMLButtonElement>("addMoreButton"),
  clearAllButton: byId<HTMLButtonElement>("clearAllButton"),
  confirmClearModal: byId<HTMLElement>("confirmClearModal"),
  cancelClearButton: byId<HTMLButtonElement>("cancelClearButton"),
  approveClearButton: byId<HTMLButtonElement>("approveClearButton"),
  presets: byId<HTMLElement>("presets"),
  imagesStat: byId<HTMLElement>("imagesStat"),
  usersStat: byId<HTMLElement>("usersStat"),
  timeStat: byId<HTMLElement>("timeStat"),
  batchStatus: byId<HTMLElement>("batchStatus"),
  selectedCount: byId<HTMLElement>("selectedCount"),
  originalSize: byId<HTMLElement>("originalSize"),
  compressedSize: byId<HTMLElement>("compressedSize"),
  errorBox: byId<HTMLElement>("errorBox"),
  primaryButton: byId<HTMLButtonElement>("primaryButton"),
  progressText: byId<HTMLElement>("progressText"),
};

renderPresets();
renderStats();
render();
postToMain({ type: "ui-ready" });

window.onmessage = (event: MessageEvent<{ pluginMessage?: MainToUiMessage }>) => {
  const message = event.data.pluginMessage;
  if (!message) {
    return;
  }

  if (message.type === "preferences") {
    state.preset = message.preset;
    state.stats = message.stats;
    renderStats();
    renderPresets();
    render();
  }

  if (message.type === "placement-complete") {
    stopWaitingPhrases();
    state.busy = false;
    state.compressedBytes = message.compressedBytes;
    state.stats = message.stats;
    renderStats();
    clearFiles();
    elements.fileInput.value = "";
    setProgressText(`${message.imageCount} screenshots placed`, true);
    render();
  }

  if (message.type === "placement-error") {
    stopWaitingPhrases();
    state.busy = false;
    state.error = message.message;
    setProgressText("");
    render();
  }
};

elements.fileInput.addEventListener("change", () => {
  if (!elements.fileInput.files) {
    return;
  }
  setFiles(Array.from(elements.fileInput.files), state.files.length > 0);
});

elements.dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  elements.dropZone.classList.add("dragging");
});

elements.dropZone.addEventListener("dragleave", () => {
  elements.dropZone.classList.remove("dragging");
});

elements.dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  elements.dropZone.classList.remove("dragging");
  setFiles(Array.from(event.dataTransfer?.files ?? []));
});

elements.addMoreButton.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  elements.fileInput.click();
});

elements.clearAllButton.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  if (state.files.length > 0) {
    showClearConfirmation();
  }
});

elements.cancelClearButton.addEventListener("click", hideClearConfirmation);

elements.approveClearButton.addEventListener("click", () => {
  hideClearConfirmation();
  clearCurrentBatch();
});

elements.confirmClearModal.addEventListener("click", (event) => {
  if (event.target === elements.confirmClearModal) {
    hideClearConfirmation();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideClearConfirmation();
  }
});

elements.primaryButton.addEventListener("click", async () => {
  if (state.busy || state.error || state.files.length === 0) {
    return;
  }

  state.busy = true;
  state.compressedBytes = null;
  const busyStartedAt = Date.now();
  startWaitingPhrases();
  render();

  try {
    const preset = getCurrentPreset();
    const images: CompressedImagePayload[] = [];

    for (let index = 0; index < state.files.length; index += 1) {
      const batchFile = state.files[index];
      images.push(await compressFile(batchFile.file, preset));
    }

    const originalBytes = sumFiles(state.files);
    const compressedBytes = images.reduce((total, image) => total + image.compressedBytes, 0);
    await waitForMinimumBusyTime(busyStartedAt);
    state.compressedBytes = compressedBytes;
    setProgressText("Placing everything neatly 📌", true);
    render();

    postToMain({
      type: "place-images",
      preset: state.preset,
      images,
      originalBytes,
      compressedBytes,
    });
  } catch (error) {
    stopWaitingPhrases();
    state.busy = false;
    state.error = error instanceof Error ? error.message : "Could not compress screenshots.";
    setProgressText("");
    render();
  }
});

function startWaitingPhrases() {
  stopWaitingPhrases();
  waitingPhraseIndex = 0;
  setProgressText(WAITING_PHRASES[waitingPhraseIndex], true);
  waitingPhraseTimer = window.setInterval(() => {
    waitingPhraseIndex = (waitingPhraseIndex + 1) % WAITING_PHRASES.length;
    setProgressText(WAITING_PHRASES[waitingPhraseIndex], true);
  }, 2000);
}

function stopWaitingPhrases() {
  if (waitingPhraseTimer !== null) {
    window.clearInterval(waitingPhraseTimer);
    waitingPhraseTimer = null;
  }
}

function waitForMinimumBusyTime(startedAt: number) {
  const remaining = MIN_BUSY_MS - (Date.now() - startedAt);
  if (remaining <= 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    window.setTimeout(resolve, remaining);
  });
}

function setProgressText(text: string, animate = false) {
  elements.progressText.textContent = text;

  if (!animate) {
    elements.progressText.classList.remove("appearing");
    return;
  }

  elements.progressText.classList.remove("appearing");
  void elements.progressText.offsetWidth;
  elements.progressText.classList.add("appearing");
}

function renderStats() {
  elements.imagesStat.textContent = formatNumber(state.stats.totalImagesProcessed);
  elements.usersStat.textContent = formatNumber(state.stats.totalUsers);
  elements.timeStat.textContent = formatTime(state.stats.totalTimeSavedSeconds);
}

function setFiles(files: File[], append = false) {
  if (!append) {
    revokePreviewUrls();
  }

  const incomingFiles = files
    .map((file) => ({
      file,
      name: file.name,
      size: file.size,
      previewUrl: URL.createObjectURL(file),
    }));

  state.files = [...(append ? state.files : []), ...incomingFiles].sort((a, b) =>
    compareNaturalFilenames(a.name, b.name),
  );
  state.compressedBytes = null;
  state.error = validateFiles(state.files);
  setProgressText("");
  elements.fileInput.value = "";
  render();
}

function clearFiles() {
  revokePreviewUrls();
  state.files = [];
}

function clearCurrentBatch() {
  clearFiles();
  elements.fileInput.value = "";
  state.compressedBytes = null;
  state.error = null;
  setProgressText("");
  render();
}

function showClearConfirmation() {
  elements.confirmClearModal.classList.add("visible");
  elements.approveClearButton.focus();
}

function hideClearConfirmation() {
  elements.confirmClearModal.classList.remove("visible");
}

function revokePreviewUrls() {
  for (const item of state.files) {
    URL.revokeObjectURL(item.previewUrl);
  }
}

function validateFiles(files: BatchFile[]): string | null {
  if (files.length > MAX_FILES) {
    return `Maximum ${MAX_FILES} screenshots per import. Remove ${files.length - MAX_FILES} files to continue.`;
  }

  const unsupported = files.filter((item) => !isSupportedImage(item.file));
  if (unsupported.length > 0) {
    return `Only PNG and JPEG screenshots are supported. Remove ${unsupported.length} files to continue.`;
  }

  return null;
}

function isSupportedImage(file: File) {
  const name = file.name.toLowerCase();
  return (
    file.type === "image/png" ||
    file.type === "image/jpeg" ||
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg")
  );
}

function compareNaturalFilenames(a: string, b: string) {
  const aParts = tokenizeFilename(a);
  const bParts = tokenizeFilename(b);
  const length = Math.max(aParts.length, bParts.length);

  for (let index = 0; index < length; index += 1) {
    const aPart = aParts[index];
    const bPart = bParts[index];

    if (aPart === undefined) {
      return -1;
    }

    if (bPart === undefined) {
      return 1;
    }

    if (typeof aPart === "number" && typeof bPart === "number") {
      if (aPart !== bPart) {
        return aPart - bPart;
      }
      continue;
    }

    const aText = String(aPart);
    const bText = String(bPart);
    if (aText !== bText) {
      return aText < bText ? -1 : 1;
    }
  }

  return 0;
}

function tokenizeFilename(name: string) {
  return name
    .toLowerCase()
    .split(/(\d+)/)
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

function renderPresets() {
  elements.presets.innerHTML = "";

  for (const preset of PRESETS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `preset${preset.id === state.preset ? " active" : ""}`;
    button.textContent = preset.label;
    button.setAttribute("aria-pressed", String(preset.id === state.preset));
    button.addEventListener("click", () => {
      state.preset = preset.id;
      postToMain({ type: "save-preset", preset: preset.id });
      renderPresets();
    });
    elements.presets.appendChild(button);
  }
}

function render() {
  const selected = state.files.length;
  renderDropZonePreview(selected);
  elements.selectedCount.textContent = `${selected} ${selected === 1 ? "file" : "files"}`;
  elements.originalSize.textContent = formatBytes(sumFiles(state.files));
  elements.compressedSize.textContent =
    state.compressedBytes === null ? "-" : formatBytes(state.compressedBytes);
  elements.batchStatus.textContent = selected > 0 ? "Ready" : "Idle";
  elements.batchStatus.classList.toggle("idle", selected === 0);

  if (state.error) {
    elements.errorBox.textContent = state.error;
    elements.errorBox.classList.add("visible");
  } else {
    elements.errorBox.textContent = "";
    elements.errorBox.classList.remove("visible");
  }

  elements.primaryButton.disabled = state.busy || selected === 0 || state.error !== null;
  elements.primaryButton.textContent = state.busy ? "Squeezing..." : "Squeeze";
}

function renderDropZonePreview(selected: number) {
  elements.dropZone.classList.toggle("has-files", selected > 0);
  elements.previewTitle.textContent = `${selected} ${selected === 1 ? "screenshot" : "screenshots"} selected`;
  elements.previewStack.innerHTML = "";

  const visibleFiles = state.files.slice(0, 7);
  for (const item of visibleFiles) {
    const image = document.createElement("img");
    image.className = "preview-thumb";
    image.src = item.previewUrl;
    image.alt = "";
    image.draggable = false;
    elements.previewStack.appendChild(image);
  }

  const hiddenCount = state.files.length - visibleFiles.length;
  if (hiddenCount > 0) {
    const more = document.createElement("span");
    more.className = "preview-more";
    more.textContent = `+${hiddenCount}`;
    elements.previewStack.appendChild(more);
  }
}

async function compressFile(file: File, preset: Preset): Promise<CompressedImagePayload> {
  const bitmap = await decodeImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not prepare image canvas.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0);

  const blob = await canvasToBlob(canvas, "image/jpeg", preset.quality);
  const bytes = new Uint8Array(await blob.arrayBuffer());

  return {
    name: file.name.replace(/\.(png|jpe?g)$/i, ".jpg"),
    width: bitmap.width,
    height: bitmap.height,
    originalBytes: file.size,
    compressedBytes: bytes.byteLength,
    bytes,
  };
}

async function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    if ("createImageBitmap" in window) {
      return await createImageBitmap(file);
    }
  } catch {
    throw new Error(`Could not decode ${file.name}.`);
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode ${file.name}.`));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not export compressed JPEG."));
        }
      },
      type,
      quality,
    );
  });
}

function getCurrentPreset() {
  return PRESETS.find((preset) => preset.id === state.preset) ?? PRESETS[1];
}

function postToMain(message: UiToMainMessage) {
  parent.postMessage({ pluginMessage: message }, "*");
}

function sumFiles(files: BatchFile[]) {
  return files.reduce((total, item) => total + item.size, 0);
}

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element #${id}`);
  }
  return element as T;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unitIndex]}`;
}

function formatNumber(value: number) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatTime(seconds: number) {
  if (seconds < 3600) {
    return `${Math.round(seconds / 60)}m`;
  }

  return `${(seconds / 3600).toFixed(1)}h`;
}
