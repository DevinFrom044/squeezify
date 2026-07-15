import {
  ANALYTICS_ENABLED,
  SUPABASE_FUNCTIONS_BASE_URL,
} from "./config";
import {
  type AnalyticsEvent,
  DEFAULT_PRESET,
  DISPLAY_WIDTH,
  GRID_COLUMNS,
  GRID_GAP,
  type GlobalStats,
  SECTION_PADDING,
  SECTION_GAP,
  SECONDS_SAVED_PER_IMAGE,
  type CompressedImagePayload,
  type MainToUiMessage,
  type PresetId,
  type UiToMainMessage,
} from "./shared";

const BATCH_PLUGIN_DATA_KEY = "squeezifyBatch";
const BATCH_CREATED_AT_KEY = "squeezifyCreatedAt";
const PRESET_STORAGE_KEY = "squeezifyPreset";
const LOCAL_IMAGES_PROCESSED_KEY = "squeezifyLocalImagesProcessed";
const LOCAL_BATCHES_PROCESSED_KEY = "squeezifyLocalBatchesProcessed";
const INSTALL_REGISTERED_KEY = "squeezifyInstallRegistered";
const PENDING_ANALYTICS_EVENTS_KEY = "squeezifyPendingAnalyticsEvents";
const MAX_QUEUED_EVENTS = 100;

figma.showUI(__html__, { width: 422, height: 684, themeColors: true });

figma.ui.onmessage = async (message: UiToMainMessage) => {
  try {
    if (message.type === "ui-ready") {
      await postPreferences();
      return;
    }

    if (message.type === "save-preset") {
      await figma.clientStorage.setAsync(PRESET_STORAGE_KEY, message.preset);
      return;
    }

    if (message.type === "place-images") {
      const container = await placeImages(message.images);
      const stats = await recordBatchProcessed(message.images.length);
      figma.currentPage.selection = [container];
      figma.viewport.scrollAndZoomIntoView([container]);
      postToUi({
        type: "placement-complete",
        imageCount: message.images.length,
        originalBytes: message.originalBytes,
        compressedBytes: message.compressedBytes,
        stats,
      });
    }
  } catch (error) {
    postToUi({
      type: "placement-error",
      message: error instanceof Error ? error.message : "Could not place images.",
    });
  }
};

async function postPreferences() {
  const storedPreset = await figma.clientStorage.getAsync(PRESET_STORAGE_KEY);
  const preset = isPresetId(storedPreset) ? storedPreset : DEFAULT_PRESET;
  await ensureInstallRegistered();
  const stats = await getBestStats();

  postToUi({
    type: "preferences",
    preset,
    stats,
  });
}

async function getLocalStats(): Promise<GlobalStats> {
  const storedImages = await figma.clientStorage.getAsync(LOCAL_IMAGES_PROCESSED_KEY);
  const storedBatches = await figma.clientStorage.getAsync(LOCAL_BATCHES_PROCESSED_KEY);
  const totalImagesProcessed = typeof storedImages === "number" ? storedImages : 0;
  const totalBatchesProcessed = typeof storedBatches === "number" ? storedBatches : 0;

  return {
    totalImagesProcessed,
    totalUsers: 1,
    totalBatchesProcessed,
    totalTimeSavedSeconds: totalImagesProcessed * SECONDS_SAVED_PER_IMAGE,
  };
}

async function incrementLocalStats(imageCount: number): Promise<GlobalStats> {
  const currentStats = await getLocalStats();
  const totalImagesProcessed = currentStats.totalImagesProcessed + imageCount;
  const totalBatchesProcessed = currentStats.totalBatchesProcessed + 1;
  await figma.clientStorage.setAsync(LOCAL_IMAGES_PROCESSED_KEY, totalImagesProcessed);
  await figma.clientStorage.setAsync(LOCAL_BATCHES_PROCESSED_KEY, totalBatchesProcessed);

  return {
    totalImagesProcessed,
    totalUsers: 1,
    totalBatchesProcessed,
    totalTimeSavedSeconds: totalImagesProcessed * SECONDS_SAVED_PER_IMAGE,
  };
}

async function ensureInstallRegistered() {
  if (!ANALYTICS_ENABLED) {
    return;
  }

  const registered = await figma.clientStorage.getAsync(INSTALL_REGISTERED_KEY);
  if (registered !== true) {
    await queueAnalyticsEvent({ event: "install_registered" });
    await figma.clientStorage.setAsync(INSTALL_REGISTERED_KEY, true);
  }

  await flushQueuedAnalyticsEvents();
}

async function recordBatchProcessed(imageCount: number): Promise<GlobalStats> {
  const localStats = await incrementLocalStats(imageCount);

  if (!ANALYTICS_ENABLED) {
    return localStats;
  }

  await queueAnalyticsEvent({ event: "batch_processed", imageCount });
  const flushedStats = await flushQueuedAnalyticsEvents();
  return flushedStats ?? (await fetchRemoteStats()) ?? localStats;
}

async function getBestStats(): Promise<GlobalStats> {
  if (ANALYTICS_ENABLED) {
    const flushedStats = await flushQueuedAnalyticsEvents();
    const remoteStats = flushedStats ?? (await fetchRemoteStats());
    if (remoteStats) {
      return remoteStats;
    }
  }

  return getLocalStats();
}

async function queueAnalyticsEvent(event: AnalyticsEvent) {
  const queued = await getQueuedAnalyticsEvents();
  const nextQueue = [...queued, event].slice(-MAX_QUEUED_EVENTS);
  await figma.clientStorage.setAsync(PENDING_ANALYTICS_EVENTS_KEY, nextQueue);
}

async function getQueuedAnalyticsEvents(): Promise<AnalyticsEvent[]> {
  const storedEvents = await figma.clientStorage.getAsync(PENDING_ANALYTICS_EVENTS_KEY);
  if (!Array.isArray(storedEvents)) {
    return [];
  }

  return storedEvents.filter(isAnalyticsEvent);
}

async function flushQueuedAnalyticsEvents(): Promise<GlobalStats | null> {
  if (!ANALYTICS_ENABLED) {
    return null;
  }

  const queued = await getQueuedAnalyticsEvents();
  if (queued.length === 0) {
    return null;
  }

  let lastStats: GlobalStats | null = null;

  for (let index = 0; index < queued.length; index += 1) {
    const event = queued[index];
    const stats = await postAnalyticsEvent(event);

    if (!stats) {
      await figma.clientStorage.setAsync(PENDING_ANALYTICS_EVENTS_KEY, queued.slice(index));
      return lastStats;
    }

    lastStats = stats;
  }

  await figma.clientStorage.setAsync(PENDING_ANALYTICS_EVENTS_KEY, []);
  return lastStats;
}

async function fetchRemoteStats(): Promise<GlobalStats | null> {
  try {
    const response = await fetch(`${SUPABASE_FUNCTIONS_BASE_URL}/stats`, {
      method: "GET",
    });

    if (!response.ok) {
      return null;
    }

    const body = await response.json();
    return isGlobalStats(body) ? body : null;
  } catch {
    return null;
  }
}

async function postAnalyticsEvent(event: AnalyticsEvent): Promise<GlobalStats | null> {
  try {
    const response = await fetch(`${SUPABASE_FUNCTIONS_BASE_URL}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      return null;
    }

    const body = await response.json();
    return isGlobalStats(body) ? body : null;
  } catch {
    return null;
  }
}

function isAnalyticsEvent(value: unknown): value is AnalyticsEvent {
  if (!isRecord(value) || typeof value.event !== "string") {
    return false;
  }

  if (value.event === "install_registered") {
    return true;
  }

  return (
    value.event === "batch_processed" &&
    typeof value.imageCount === "number" &&
    Number.isInteger(value.imageCount) &&
    value.imageCount >= 1 &&
    value.imageCount <= 50
  );
}

function isGlobalStats(value: unknown): value is GlobalStats {
  return (
    isRecord(value) &&
    typeof value.totalImagesProcessed === "number" &&
    typeof value.totalUsers === "number" &&
    typeof value.totalBatchesProcessed === "number" &&
    typeof value.totalTimeSavedSeconds === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function postToUi(message: MainToUiMessage) {
  figma.ui.postMessage(message);
}

function isPresetId(value: unknown): value is PresetId {
  return value === "sharp" || value === "balanced" || value === "tiny";
}

async function placeImages(images: CompressedImagePayload[]): Promise<SceneNode> {
  if (images.length === 0) {
    throw new Error("Select at least one image.");
  }

  const layout = withPlacementStep("Compute layout", () => computeLayout(images));
  const position = withPlacementStep("Find placement position", () =>
    getNextContainerPosition(layout.width, layout.height),
  );
  const container = withPlacementStep("Create container", () =>
    createContainer(layout.width, layout.height),
  );

  container.name = getSectionName();
  container.x = position.x;
  container.y = position.y;
  container.setPluginData(BATCH_PLUGIN_DATA_KEY, "true");
  container.setPluginData(BATCH_CREATED_AT_KEY, String(Date.now()));
  figma.currentPage.appendChild(container);

  for (let index = 0; index < images.length; index += 1) {
    const image = images[index];
    const item = layout.items[index];
    withPlacementStep(`Place image ${index + 1}`, () => {
      const hash = figma.createImage(new Uint8Array(image.bytes)).hash;
      const node = createImageNode(hash);

      node.name = image.name || `Screenshot ${index + 1}`;
      resizeNode(node, DISPLAY_WIDTH, item.height);
      node.x = item.x;
      node.y = item.y;
      if ("fills" in node) {
        node.fills = [{ type: "IMAGE", imageHash: hash, scaleMode: "FILL" }];
      }
      container.appendChild(node);
    });
  }

  return container;
}

function withPlacementStep<T>(step: string, action: () => T): T {
  try {
    return action();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${step} failed: ${message}`);
  }
}

type ResizableSceneNode = SceneNode &
  DimensionAndPositionMixin & {
    resize?: (width: number, height: number) => void;
    resizeWithoutConstraints?: (width: number, height: number) => void;
  };

type ImagePlacementNode = ResizableSceneNode & Partial<MinimalFillsMixin>;

function createImageNode(hash: string): ImagePlacementNode {
  const pluginApi = figma as unknown as {
    createRectangle?: () => RectangleNode;
    createGif?: (hash: string) => MediaNode;
    createShapeWithText?: () => ShapeWithTextNode;
  };

  if (typeof pluginApi.createRectangle === "function") {
    return pluginApi.createRectangle();
  }

  if (typeof pluginApi.createGif === "function") {
    return pluginApi.createGif(hash);
  }

  if (typeof pluginApi.createShapeWithText === "function") {
    const shape = pluginApi.createShapeWithText();
    shape.shapeType = "SQUARE";
    shape.strokes = [];
    if (canResize(shape)) {
      return shape as ShapeWithTextNode & ImagePlacementNode;
    }
    shape.remove();
  }

  throw new Error("This editor cannot create image nodes.");
}

type LayoutItem = {
  x: number;
  y: number;
  height: number;
};

function computeLayout(images: CompressedImagePayload[]) {
  const items: LayoutItem[] = [];
  const columns = Math.min(GRID_COLUMNS, images.length);
  let currentY = 0;

  for (let rowStart = 0; rowStart < images.length; rowStart += GRID_COLUMNS) {
    const rowImages = images.slice(rowStart, rowStart + GRID_COLUMNS);
    const rowHeights = rowImages.map((image) =>
      Math.round((image.height / image.width) * DISPLAY_WIDTH),
    );
    const rowHeight = Math.max(...rowHeights);

    for (let column = 0; column < rowImages.length; column += 1) {
      items[rowStart + column] = {
        x: SECTION_PADDING + column * (DISPLAY_WIDTH + GRID_GAP),
        y: SECTION_PADDING + currentY,
        height: rowHeights[column],
      };
    }

    currentY += rowHeight + GRID_GAP;
  }

  return {
    items,
    width: SECTION_PADDING * 2 + columns * DISPLAY_WIDTH + Math.max(0, columns - 1) * GRID_GAP,
    height: SECTION_PADDING * 2 + currentY - GRID_GAP,
  };
}

function createContainer(width: number, height: number): SceneNode & ChildrenMixin {
  const pluginApi = figma as unknown as {
    createSection?: () => SceneNode & ChildrenMixin;
    createFrame?: () => FrameNode;
  };

  if (typeof pluginApi.createSection === "function") {
    const section = pluginApi.createSection();
    resizeNode(section, width, height);
    return section;
  }

  if (typeof pluginApi.createFrame !== "function") {
    throw new Error("This editor cannot create a screenshot container.");
  }

  const frame = pluginApi.createFrame();
  frame.fills = [];
  frame.strokes = [];
  frame.clipsContent = false;
  resizeNode(frame, width, height);
  return frame;
}

function resizeNode(node: SceneNode, width: number, height: number) {
  if ("resizeWithoutConstraints" in node) {
    node.resizeWithoutConstraints(width, height);
    return;
  }

  if ("resize" in node) {
    node.resize(width, height);
    return;
  }

  throw new Error(`Could not resize ${node.name}.`);
}

function canResize(node: SceneNode): node is ResizableSceneNode {
  return "resizeWithoutConstraints" in node || "resize" in node;
}

function getPageSceneNodes() {
  const page = figma.currentPage as unknown as {
    children: readonly SceneNode[];
    findAll?: () => SceneNode[];
  };

  if (figma.editorType !== "figjam" && typeof page.findAll === "function") {
    return Array.from(page.findAll());
  }

  return collectSceneNodes(page.children);
}

function collectSceneNodes(nodes: readonly SceneNode[]): SceneNode[] {
  const results: SceneNode[] = [];

  for (const node of Array.from(nodes)) {
    results.push(node);
    if ("children" in node) {
      results.push(...collectSceneNodes(node.children));
    }
  }

  return results;
}

function getNextContainerPosition(width: number, height: number) {
  const previous = tryReadPositionSource(findPreviousBatchContainer);
  if (previous) {
    return {
      x: previous.x,
      y: previous.y + previous.height + SECTION_GAP,
    };
  }

  const selectionBounds = tryReadPositionSource(getSelectionBounds);
  if (selectionBounds) {
    return {
      x: selectionBounds.x,
      y: selectionBounds.y + selectionBounds.height + SECTION_GAP,
    };
  }

  const center = getViewportCenter();
  return {
    x: Math.round(center.x - width / 2),
    y: Math.round(center.y - height / 2),
  };
}

function tryReadPositionSource<T>(reader: () => T): T | null {
  try {
    return reader();
  } catch {
    return null;
  }
}

function getViewportCenter() {
  const viewport = figma.viewport as unknown as { center?: { x?: number; y?: number } };
  const x = typeof viewport.center?.x === "number" ? viewport.center.x : 0;
  const y = typeof viewport.center?.y === "number" ? viewport.center.y : 0;
  return { x, y };
}

function findPreviousBatchContainer(): SceneNode | null {
  let latest: SceneNode | null = null;
  let latestCreatedAt = -1;

  for (const node of getPageSceneNodes()) {
    if (typeof node.getPluginData !== "function") {
      continue;
    }

    if (node.getPluginData(BATCH_PLUGIN_DATA_KEY) !== "true") {
      continue;
    }

    const createdAt = Number(node.getPluginData(BATCH_CREATED_AT_KEY));
    if (createdAt > latestCreatedAt) {
      latest = node;
      latestCreatedAt = createdAt;
    }
  }

  return latest;
}

function getSelectionBounds() {
  const nodes = Array.from(figma.currentPage.selection);
  if (nodes.length === 0) {
    return null;
  }

  const selectableNodes = nodes.filter(hasBounds);
  if (selectableNodes.length === 0) {
    return null;
  }

  const left = Math.min(...selectableNodes.map((node) => node.x));
  const top = Math.min(...selectableNodes.map((node) => node.y));
  const right = Math.max(...selectableNodes.map((node) => node.x + node.width));
  const bottom = Math.max(...selectableNodes.map((node) => node.y + node.height));

  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
}

function hasBounds(node: SceneNode): node is SceneNode & DimensionAndPositionMixin {
  return (
    typeof node.x === "number" &&
    typeof node.y === "number" &&
    typeof node.width === "number" &&
    typeof node.height === "number"
  );
}

function getSectionName() {
  const date = new Date();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const formatted = `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

  return `Compressed screenshots - ${formatted}`;
}
