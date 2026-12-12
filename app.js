const STORAGE_KEY = "prompt-library-prompts";
const form = document.querySelector("#prompt-form");
const titleInput = document.querySelector("#prompt-title");
const modelInput = document.querySelector("#prompt-model");
const contentInput = document.querySelector("#prompt-content");
const promptList = document.querySelector("#prompt-list");
const formError = document.querySelector("#form-error");
const exportButton = document.querySelector("#export-button");
const importButton = document.querySelector("#import-button");
const importFile = document.querySelector("#import-file");
const dataMessage = document.querySelector("#data-message");
const importDialog = document.querySelector("#import-dialog");
const importForm = document.querySelector("#import-form");
const importSummary = document.querySelector("#import-summary");
const importMode = document.querySelector("#import-mode");
const conflictMode = document.querySelector("#conflict-mode");
const conflictOptions = document.querySelector("#conflict-options");
const cancelImportButton = document.querySelector("#cancel-import");
const noteDialog = document.querySelector("#note-dialog");
const noteDialogTitle = document.querySelector("#note-dialog-title");
const noteDialogContent = document.querySelector("#note-dialog-content");
const closeNoteDialogButton = document.querySelector("#close-note-dialog");
const promptDetailDialog = document.querySelector("#prompt-detail-dialog");
const promptDetailTitle = document.querySelector("#prompt-detail-title");
const promptDetailBody = document.querySelector("#prompt-detail-body");
const closePromptDetailDialogButton = document.querySelector("#close-prompt-detail-dialog");
const BACKUP_KEY = "prompt-library-prompts-backup";
const EXPORT_VERSION = 1;

function isIsoDateString(value) {
  if (typeof value !== "string"
    || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

function validateModelName(modelName) {
  if (typeof modelName !== "string" || !modelName.trim()) {
    throw new TypeError("Model name must be a non-empty string.");
  }
  if (modelName.length > 100) {
    throw new RangeError("Model name must be no more than 100 characters.");
  }
  return modelName.trim();
}

function estimateTokens(text, isCode) {
  if (typeof text !== "string") {
    throw new TypeError("Text must be a string.");
  }
  if (typeof isCode !== "boolean") {
    throw new TypeError("isCode must be a boolean.");
  }

  const trimmedText = text.trim();
  const wordCount = trimmedText ? trimmedText.split(/\s+/).length : 0;
  const multiplier = isCode ? 1.3 : 1;
  const min = 0.75 * wordCount * multiplier;
  const max = 0.25 * text.length * multiplier;
  const confidence = max < 1000 ? "high" : max <= 5000 ? "medium" : "low";

  return { min, max, confidence };
}

function trackModel(modelName, content) {
  const model = validateModelName(modelName);
  if (typeof content !== "string") {
    throw new TypeError("Prompt content must be a string.");
  }

  const createdAt = new Date().toISOString();
  return {
    model,
    createdAt,
    updatedAt: createdAt,
    tokenEstimate: estimateTokens(content, false)
  };
}

const STANDARD_PROMPT_CONTENT = `Create a prompt library application that lets users save and delete prompts.

Users should be able to:
- Enter a title and content for their prompt
- Save it to localStorage
- See all their saved prompts displayed on the page
- Delete prompts they no longer need

Make it look clean and professional with HTML, CSS, and JavaScript.`;

const ZERO_SHOT_PROMPT_CONTENT = `Create a prompt library application in HTML, CSS, and JavaScript.

Create an HTML page with a form containing fields for the prompt title and content

Add a save prompt button that saves to localStorage

Display saved prompts in cards

Each prompt card should show the title, a content preview of a few words, and a delete button

Deleting should remove the prompt from localStorage and update the display

Style it with CSS to look clean and modern with a developer theme

Include all HTML structure, CSS styling, and JavaScript functionality in their own files, but that can be run immediately and includes no other features.`;

const ONE_SHOT_PROMPT_CONTENT = `You are helping develop a prompt library application. Here's an example of how to analyze and implement a new feature:

**EXAMPLE:** Feature Request: "Add a favorites/bookmarking system"

Implementation Plan:

1. **User Story**: As a user, I want to mark prompts as favorites so I can quickly access my most-used prompts without scrolling through the entire library.
2. **Technical Requirements**:
    - Add a heart/bookmark icon to each prompt card
    - Store favorite status in localStorage or database
    - Create a filter to show only favorited prompts
    - Visual indicator when a prompt is favorited (filled vs outlined icon)
3. **Code Structure**:

javascript
// Data model update
prompt = {
  id: 'prompt-123',
  title: 'Marketing Email Generator',
  content: '...',
  isFavorite: false,  // New field
  createdAt: '2024-01-15',
  rating: 4.5
}

// Toggle favorite function
function toggleFavorite(promptId) {
  const prompt = prompts.find(p => p.id === promptId);
  prompt.isFavorite = !prompt.isFavorite;
  saveToStorage(prompts);
  updateUI();
}

4. **UI/UX Considerations**:
    - Place favorite icon in consistent location (top-right of card)
    - Use intuitive icons (heart or star)
    - Provide visual feedback on click (animation/color change)
    - Add "Favorites" filter tab in navigation

---

**YOUR TASK:** Analyze the following feature request using the EXACT same format as the example above (User Story, Technical Requirements with bullet points, Code Structure with JavaScript examples, and UI/UX Considerations).

Feature Request: "Add a 5-star rating component to rate prompt effectiveness"`;

const FEW_SHOT_PROMPT_CONTENT = `I need you to create a prompt for implementing a new feature. Here are examples of effective feature implementation prompts:

**EXAMPLE 1: Save/Delete Functionality Prompt**
Create a save and delete system for a prompt library application with the following requirements:

Technical Specifications:
- Save button that persists prompts to localStorage
- Delete button with confirmation dialog before removal
- Visual feedback on successful save (green checkmark animation)
- Trash icon with hover effect for delete action
- Auto-save indicator when changes are detected

Provide complete HTML, CSS, and JavaScript with:
1. Semantic HTML with data attributes for prompt IDs
2. CSS animations for save confirmation and delete hover states
3. JavaScript with proper event delegation for dynamically added prompts
4. localStorage integration with JSON serialization

The system should work with this data structure:
const prompts = [
  { id: 'prompt-001', title: "Blog Writer", content: "Generate blog posts...", savedAt: Date.now() }
];

Include error handling for localStorage quota exceeded and implement a "Recently Deleted" temporary storage (up to 5 items).

**EXAMPLE 2: Star Rating Component Prompt**
Build a 5-star rating system for rating prompt effectiveness with these specifications:

Core Requirements:
- Interactive 5-star display (click to rate, hover to preview)
- Half-star precision (4.5 stars possible)
- Shows average rating and total number of ratings
- Updates immediately without page refresh
- Allows users to change their rating

Implementation Details:
- SVG stars for crisp display at any size
- Gold fill for rated, gray outline for unrated
- Smooth hover animations (scale and glow effect)
- Display format: "4.5 ★ (23 ratings)"

Deliver production-ready code including:
1. HTML with accessible ARIA labels for screen readers
2. CSS with star animations and responsive sizing
3. JavaScript for rating logic and state management
4. Comments explaining calculation methods

Data model to support:
{
  promptId: 'prompt-001',
  ratings: [5, 4, 5, 3, 5], // Array of all ratings
  userRating: 4, // Current user's rating
  averageRating: 4.4
}

**YOUR TASK:** Based on the examples above, create a detailed prompt for building a "notes section" feature where users can add, edit, save, and delete notes for each prompt in the library.

The prompt should follow the pattern shown in the examples:

- Clear feature description
- Specific technical requirements
- Implementation details
- Expected deliverables
- Data structure/integration notes

Keep it as simple as possible to create a working notes section with only the features mentioned in your task.`;

const STRUCTURED_OUTPUT_PROMPT_CONTENT = `Create a metadata tracking system for a prompt journal web application that is attached to our prompts in our prompt library.

FUNCTION SPECIFICATIONS:
1. trackModel(modelName: string, content: string): MetadataObject
   - Accept any non-empty string for modelName
   - Auto-generate createdAt timestamp
   - Estimate tokens from content
   
2. updateTimestamps(metadata: MetadataObject): MetadataObject
   - Update the updatedAt field
   - Validate updatedAt >= createdAt
   
3. estimateTokens(text: string, isCode: boolean): TokenEstimate
   - Base calculation: min = 0.75 * word_count, max = 0.25 * character_count  
   - If isCode=true, multiply both by 1.3
   - Confidence: 'high' if <1000 tokens, 'medium' if 1000-5000, 'low' if >5000

VALIDATION RULES:
- All dates must be valid ISO 8601 strings (YYYY-MM-DDTHH:mm:ss.sssZ)
- Model name must be non-empty string, max 100 characters
- Throw errors for invalid inputs with descriptive messages

OUTPUT SCHEMA:
{
  model: string,
  createdAt: string (ISO 8601),
  updatedAt: string (ISO 8601),
  tokenEstimate: {
    min: number,
    max: number,
    confidence: 'high' | 'medium' | 'low'
  }
}

VISUAL DISPLAY:
Create an HTML/CSS component that adds and displays metadata in the prompt card:
- Model name
- Timestamps in human-readable format
- Token estimate with color-coded confidence (green/yellow/red)
- Sort by createdAt descending

CONSTRAINTS:
- Pure JavaScript only (no external libraries)
- Must work in browser environment
- Include try/catch error handling`;

const CHAIN_OF_THOUGHTS_PROMPT_CONTENT = `Let's build a complete export/import system step by step.

Step 1: First, analyze what data we need to export:
- All prompts with their metadata

Step 2: Design the export JSON schema that includes:
- Version number for future compatibility
- Export timestamp
- Statistics (total prompts, average rating, most used model)
- Complete prompts array

Step 3: Create the export function that:
- Gathers all data from localStorage
- Validates data integrity
- Creates a blob and triggers download with timestamp

Step 4: Create the import function that:
- Reads the uploaded file
- Validates the JSON structure and version
- Checks for duplicate IDs
- Merges or replaces existing data based on user choice

Step 5: Add error recovery:
- Backup existing data before import
- Rollback on failure
- Provide detailed error messages

Add the import and export buttons and merge conflict resolution prompts

Implement this complete system with all steps. Think step by step.`;

const PERSONAS_PROMPT_CONTENT = `You are a Senior Engineer with experience building startups from zero to MVP.

Our prompt library currently runs entirely in the browser with localStorage. We're considering making it a production-ready tool that teams can use. Create a comprehensive technical specification that includes:

1. **System Architecture Document** that covers:
   - Data persistence strategy (evaluate PostgreSQL vs DynamoDB vs Firebase)
   - Authentication approach (OAuth, magic links, or API keys)
   - Real-time collaboration requirements
   - Rate limiting and abuse prevention
   - Search infrastructure (full-text search vs vector embeddings)

2. **API Design Specification** with:
   - RESTful endpoints vs GraphQL evaluation
   - Versioning strategy
   - Pagination approach for large prompt libraries
   - Webhook events for integrations

3. **Scaling Projections**:
   - Start with 100 users → path to 1M users
   - Cost per user at different tiers
   - Performance benchmarks to maintain

Use your experience to make opinionated recommendations. Write as if you're presenting to a junior engineering team.`;

const BUILT_IN_PROMPTS = [
  {
    id: "built-in-standard-prompt",
    title: "Standard Prompt",
    content: STANDARD_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(STANDARD_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-zero-shot-prompt",
    title: "Zero Shot Prompt",
    content: ZERO_SHOT_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(ZERO_SHOT_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-one-shot-prompt",
    title: "One Shot Prompt",
    content: ONE_SHOT_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(ONE_SHOT_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-few-shot-prompt",
    title: "Few Shot Prompt",
    content: FEW_SHOT_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(FEW_SHOT_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-structured-output-prompt",
    title: "Structured Output",
    content: STRUCTURED_OUTPUT_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(STRUCTURED_OUTPUT_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-chain-of-thoughts-prompt",
    title: "Chain of thoughts",
    content: CHAIN_OF_THOUGHTS_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(CHAIN_OF_THOUGHTS_PROMPT_CONTENT, false)
    }
  },
  {
    id: "built-in-personas-prompt",
    title: "Personas",
    content: PERSONAS_PROMPT_CONTENT,
    rating: 0,
    notes: [],
    isBuiltIn: true,
    metadata: {
      model: "Copilot Fusion",
      createdAt: "2026-12-12T00:00:00.000Z",
      updatedAt: "2026-12-12T00:00:00.000Z",
      tokenEstimate: estimateTokens(PERSONAS_PROMPT_CONTENT, false)
    }
  }
];

function updateTimestamps(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    throw new TypeError("Metadata must be an object.");
  }
  if (!isIsoDateString(metadata.createdAt)) {
    throw new TypeError("Metadata createdAt must be a valid ISO 8601 timestamp.");
  }
  if (!isIsoDateString(metadata.updatedAt)) {
    throw new TypeError("Metadata updatedAt must be a valid ISO 8601 timestamp.");
  }
  const model = validateModelName(metadata.model);
  if (!metadata.tokenEstimate || typeof metadata.tokenEstimate !== "object"
    || !Number.isFinite(metadata.tokenEstimate.min) || metadata.tokenEstimate.min < 0
    || !Number.isFinite(metadata.tokenEstimate.max) || metadata.tokenEstimate.max < 0
    || !["high", "medium", "low"].includes(metadata.tokenEstimate.confidence)) {
    throw new TypeError("Metadata tokenEstimate must contain non-negative min/max values and a valid confidence.");
  }

  const now = Date.now();
  if (now < Date.parse(metadata.createdAt)) {
    throw new RangeError("updatedAt cannot be earlier than createdAt.");
  }

  const updatedAt = new Date(Math.max(now, Date.parse(metadata.updatedAt) + 1)).toISOString();
  if (!isIsoDateString(updatedAt)) {
    throw new RangeError("Unable to create a valid ISO 8601 updatedAt timestamp.");
  }

  return { ...metadata, model, updatedAt };
}

function isValidMetadata(metadata) {
  return metadata && typeof metadata === "object"
    && typeof metadata.model === "string"
    && metadata.model.trim().length > 0
    && metadata.model.length <= 100
    && isIsoDateString(metadata.createdAt)
    && isIsoDateString(metadata.updatedAt)
    && Date.parse(metadata.updatedAt) >= Date.parse(metadata.createdAt)
    && metadata.tokenEstimate && typeof metadata.tokenEstimate === "object"
    && Number.isFinite(metadata.tokenEstimate.min) && metadata.tokenEstimate.min >= 0
    && Number.isFinite(metadata.tokenEstimate.max) && metadata.tokenEstimate.max >= 0
    && ["high", "medium", "low"].includes(metadata.tokenEstimate.confidence);
}

function validatePromptCollection(value, source) {
  if (!Array.isArray(value)) {
    throw new TypeError(`${source} must contain a prompts array.`);
  }

  const promptIds = new Set();
  return value.map((prompt, index) => {
    const label = `${source} prompt ${index + 1}`;
    if (!prompt || typeof prompt !== "object" || Array.isArray(prompt)) {
      throw new TypeError(`${label} must be an object.`);
    }
    if (typeof prompt.id !== "string" || !prompt.id.trim()) {
      throw new TypeError(`${label} is missing a valid ID.`);
    }
    if (promptIds.has(prompt.id)) {
      throw new TypeError(`${label} has duplicate ID "${prompt.id}".`);
    }
    if (typeof prompt.title !== "string" || !prompt.title.trim()) {
      throw new TypeError(`${label} must have a non-empty title.`);
    }
    if (typeof prompt.content !== "string" || !prompt.content.trim()) {
      throw new TypeError(`${label} must have non-empty content.`);
    }
    if (!Number.isInteger(prompt.rating) || prompt.rating < 0 || prompt.rating > 5) {
      throw new TypeError(`${label} must have a rating from 0 to 5.`);
    }
    if (!isValidMetadata(prompt.metadata)) {
      throw new TypeError(`${label} has invalid model or metadata.`);
    }
    if (!Array.isArray(prompt.notes)) {
      throw new TypeError(`${label} must contain a notes array.`);
    }

    const noteIds = new Set();
    prompt.notes.forEach((note, noteIndex) => {
      const noteLabel = `${label}, note ${noteIndex + 1}`;
      if (!note || typeof note !== "object" || Array.isArray(note)
        || typeof note.id !== "string" || !note.id.trim()
        || typeof note.content !== "string"
        || !Number.isFinite(note.createdAt) || note.createdAt < 0
        || !Number.isFinite(note.updatedAt) || note.updatedAt < note.createdAt) {
        throw new TypeError(`${noteLabel} has invalid content, ID, or timestamps.`);
      }
      if (noteIds.has(note.id)) {
        throw new TypeError(`${noteLabel} has duplicate ID "${note.id}".`);
      }
      noteIds.add(note.id);
    });

    promptIds.add(prompt.id);
    return prompt;
  });
}

function calculateStatistics(promptCollection) {
  const ratedPrompts = promptCollection.filter((prompt) => prompt.rating > 0);
  const averageRating = ratedPrompts.length
    ? Math.round((ratedPrompts.reduce((total, prompt) => total + prompt.rating, 0)
      / ratedPrompts.length) * 100) / 100
    : 0;
  const modelCounts = new Map();
  promptCollection.forEach((prompt) => {
    const key = prompt.metadata.model.trim().toLowerCase();
    const current = modelCounts.get(key);
    modelCounts.set(key, current
      ? { ...current, count: current.count + 1 }
      : { model: prompt.metadata.model.trim(), count: 1 });
  });
  const mostUsedModel = [...modelCounts.values()]
    .reduce((mostUsed, current) => current.count > (mostUsed?.count ?? 0)
      ? current
      : mostUsed, null);

  return {
    totalPrompts: promptCollection.length,
    averageRating,
    mostUsedModel: mostUsedModel?.model ?? null
  };
}

function validateExportDocument(document) {
  if (!document || typeof document !== "object" || Array.isArray(document)) {
    throw new TypeError("The file must contain a JSON object.");
  }
  if (document.version !== EXPORT_VERSION) {
    throw new TypeError(`Unsupported export version "${document.version}". Expected version ${EXPORT_VERSION}.`);
  }
  if (!isIsoDateString(document.exportedAt)) {
    throw new TypeError("The export timestamp is missing or invalid.");
  }

  const importedPrompts = validatePromptCollection(document.prompts, "Imported file");
  const expectedStatistics = calculateStatistics(importedPrompts);
  const statistics = document.statistics;
  if (!statistics || typeof statistics !== "object" || Array.isArray(statistics)
    || statistics.totalPrompts !== expectedStatistics.totalPrompts
    || statistics.averageRating !== expectedStatistics.averageRating
    || statistics.mostUsedModel !== expectedStatistics.mostUsedModel) {
    throw new TypeError("The export statistics are missing or do not match the prompts.");
  }

  return importedPrompts;
}

function createId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `prompt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadPrompts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];

    const validPrompts = saved.filter((prompt) =>
      prompt && typeof prompt === "object"
      && typeof prompt.title === "string"
      && typeof prompt.content === "string");
    let needsMigration = validPrompts.length !== saved.length;
    const ids = new Set();
    const normalizedPrompts = validPrompts.map((prompt) => {
      const id = typeof prompt.id === "string" && prompt.id.trim() && !ids.has(prompt.id)
        ? prompt.id
        : createId();
      const rating = Number.isInteger(prompt.rating) && prompt.rating >= 0 && prompt.rating <= 5
        ? prompt.rating
        : 0;
      const savedNotes = Array.isArray(prompt.notes) ? prompt.notes : [];
      const notes = savedNotes
        .filter((note) => note && typeof note === "object" && typeof note.content === "string")
        .map((note) => {
          const id = typeof note.id === "string" && note.id.trim() ? note.id : createId();
          const createdAt = Number.isFinite(note.createdAt) ? note.createdAt : Date.now();
          const updatedAt = Number.isFinite(note.updatedAt) ? note.updatedAt : createdAt;

          if (id !== note.id || createdAt !== note.createdAt || updatedAt !== note.updatedAt) {
            needsMigration = true;
          }
          return { ...note, id, createdAt, updatedAt };
        });

      if (id !== prompt.id || rating !== prompt.rating || !Array.isArray(prompt.notes)
        || notes.length !== savedNotes.length) needsMigration = true;
      ids.add(id);
      let metadata = prompt.metadata;
      if (!isValidMetadata(metadata)) {
        const model = typeof metadata?.model === "string" ? metadata.model : "Unspecified";
        try {
          metadata = trackModel(model, prompt.content);
        } catch {
          metadata = trackModel("Unspecified", prompt.content);
        }
        needsMigration = true;
      }

      return { ...prompt, id, rating, notes, metadata };
    });

    if (needsMigration) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedPrompts));
      } catch {
        return normalizedPrompts;
      }
    }

    return normalizedPrompts;
  } catch {
    return [];
  }
}

let prompts = loadPrompts();

function savePrompts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

function showDataMessage(message) {
  dataMessage.textContent = message;
  dataMessage.hidden = false;
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function exportPrompts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const storedPrompts = saved === null ? [] : JSON.parse(saved);
    const validatedPrompts = validatePromptCollection(storedPrompts, "Local storage");
    const exportedAt = new Date().toISOString();
    const exportData = {
      version: EXPORT_VERSION,
      exportedAt,
      statistics: calculateStatistics(validatedPrompts),
      prompts: validatedPrompts
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json"
    });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    const filenameTimestamp = exportedAt.replace(/[:.]/g, "-");
    downloadLink.href = downloadUrl;
    downloadLink.download = `prompt-library-export-${filenameTimestamp}.json`;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    showDataMessage(`Exported ${validatedPrompts.length} prompt${validatedPrompts.length === 1 ? "" : "s"}.`);
  } catch (error) {
    showDataMessage(`Export failed: ${getErrorMessage(error)}`);
  }
}

function countConflicts(importedPrompts) {
  const existingIds = new Set(prompts.map((prompt) => prompt.id));
  return importedPrompts.filter((prompt) => existingIds.has(prompt.id)).length;
}

function updateImportOptions() {
  conflictOptions.hidden = importMode.value !== "merge";
}

function buildMergedPrompts(importedPrompts, replaceConflicts) {
  const mergedPrompts = [...prompts];
  const existingIndexes = new Map(mergedPrompts.map((prompt, index) => [prompt.id, index]));

  importedPrompts.forEach((prompt) => {
    const existingIndex = existingIndexes.get(prompt.id);
    if (existingIndex === undefined) {
      existingIndexes.set(prompt.id, mergedPrompts.length);
      mergedPrompts.push(prompt);
    } else if (replaceConflicts) {
      mergedPrompts[existingIndex] = prompt;
    }
  });

  return mergedPrompts;
}

function applyImport(importedPrompts) {
  const previousPrompts = prompts;
  let previousStoredValue;
  let capturedPreviousValue = false;

  try {
    previousStoredValue = localStorage.getItem(STORAGE_KEY);
    capturedPreviousValue = true;
    const backup = {
      savedAt: new Date().toISOString(),
      value: previousStoredValue
    };
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));

    const nextPrompts = importMode.value === "replace"
      ? [...importedPrompts]
      : buildMergedPrompts(importedPrompts, conflictMode.value === "replace");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPrompts));
    prompts = nextPrompts;
    renderPrompts();
    importDialog.close();
    showDataMessage(
      `Imported ${importedPrompts.length} prompt${importedPrompts.length === 1 ? "" : "s"}. `
      + `A backup of the previous library was saved locally.`
    );
    return true;
  } catch (error) {
    prompts = previousPrompts;
    if (capturedPreviousValue) {
      try {
        if (previousStoredValue === null) {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, previousStoredValue);
        }
      } catch (rollbackError) {
        throw new Error(
          `Import failed: ${getErrorMessage(error)} Rollback also failed: ${getErrorMessage(rollbackError)}`
        );
      }
    }
    try {
      renderPrompts();
    } catch (renderError) {
      throw new Error(
        `Import failed: ${getErrorMessage(error)} The previous library was restored, `
        + `but the page could not refresh: ${getErrorMessage(renderError)}`
      );
    }
    if (capturedPreviousValue) {
      throw new Error(`Import failed and the previous library was restored: ${getErrorMessage(error)}`);
    }
    throw new Error(`Import failed before the existing library could be changed: ${getErrorMessage(error)}`);
  }
}

let pendingImport = null;

exportButton.addEventListener("click", exportPrompts);
importButton.addEventListener("click", () => importFile.click());
importMode.addEventListener("change", updateImportOptions);
cancelImportButton.addEventListener("click", () => importDialog.close());
closeNoteDialogButton.addEventListener("click", () => noteDialog.close());
closePromptDetailDialogButton.addEventListener("click", () => promptDetailDialog.close());
importDialog.addEventListener("close", () => {
  pendingImport = null;
  importFile.value = "";
});

importFile.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  if (!file) return;

  dataMessage.hidden = true;
  try {
    const contents = await file.text();
    const parsedDocument = JSON.parse(contents);
    pendingImport = validateExportDocument(parsedDocument);
    const conflicts = countConflicts(pendingImport);
    importSummary.textContent = `${pendingImport.length} prompts found; ${conflicts} ID conflict${conflicts === 1 ? "" : "s"} with your library. Merge adds new prompts, while replace overwrites the entire library.`;
    importMode.value = "merge";
    conflictMode.value = "keep";
    updateImportOptions();
    importDialog.showModal();
  } catch (error) {
    pendingImport = null;
    showDataMessage(`Import failed: ${getErrorMessage(error)}`);
    importFile.value = "";
  }
});

importForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!pendingImport) {
    importSummary.textContent = "Import failed: no validated import file is available. Please choose the file again.";
    return;
  }

  try {
    if (applyImport(pendingImport)) pendingImport = null;
  } catch (error) {
    importSummary.textContent = getErrorMessage(error);
  }
});

function setPromptRating(promptId, rating, ratingControl) {
  const prompt = prompts.find((item) => item.id === promptId);
  if (!prompt || !Number.isInteger(rating) || rating < 1 || rating > 5) return;

  prompt.rating = rating;
  savePrompts();

  ratingControl.querySelectorAll(".rating-star").forEach((star, index) => {
    const selected = index < rating;
    star.textContent = selected ? "\u2605" : "\u2606";
    star.classList.toggle("is-selected", selected);
  });
  ratingControl.querySelector(".rating-value").textContent = `${rating}/5`;
}

function addNote(promptId, content) {
  const prompt = prompts.find((item) => item.id === promptId);
  if (!prompt || !content) return;

  const now = Date.now();
  prompt.notes.push({ id: createId(), content, createdAt: now, updatedAt: now });
  savePrompts();
  renderPrompts();
}

function updateNote(promptId, noteId, content) {
  const prompt = prompts.find((item) => item.id === promptId);
  const note = prompt?.notes.find((item) => item.id === noteId);
  if (!note || !content) return;

  note.content = content;
  note.updatedAt = Date.now();
  savePrompts();
  renderPrompts();
}

function deleteNote(promptId, noteId) {
  const prompt = prompts.find((item) => item.id === promptId);
  if (!prompt) return;

  prompt.notes = prompt.notes.filter((note) => note.id !== noteId);
  savePrompts();
  renderPrompts();
}

function showPromptDetails(prompt) {
  const dateOptions = { dateStyle: "medium", timeStyle: "short" };
  const createdAt = new Intl.DateTimeFormat(undefined, dateOptions)
    .format(new Date(prompt.metadata.createdAt));
  const updatedAt = new Intl.DateTimeFormat(undefined, dateOptions)
    .format(new Date(prompt.metadata.updatedAt));
  const tokenEstimate = prompt.metadata.tokenEstimate;

  promptDetailTitle.textContent = prompt.title;
  promptDetailBody.replaceChildren();

  const model = document.createElement("p");
  model.className = "prompt-detail-meta";
  model.textContent = `Model: ${prompt.metadata.model}`;

  const dates = document.createElement("p");
  dates.className = "prompt-detail-meta";
  dates.textContent = `Created ${createdAt} · Updated ${updatedAt}`;

  const rating = document.createElement("p");
  rating.className = "prompt-detail-meta";
  rating.textContent = prompt.rating ? `Rating: ${prompt.rating}/5` : "Rating: Not rated";

  const tokens = document.createElement("p");
  tokens.className = "prompt-detail-meta";
  tokens.textContent = `Estimated tokens: ${tokenEstimate.min.toFixed(1)}–${tokenEstimate.max.toFixed(1)} (${tokenEstimate.confidence} confidence)`;

  const contentHeading = document.createElement("h3");
  contentHeading.className = "prompt-detail-section-heading";
  contentHeading.textContent = "Prompt";

  const content = document.createElement("p");
  content.className = "prompt-detail-content";
  content.textContent = prompt.content;

  promptDetailBody.append(model, dates);
  if (!prompt.isBuiltIn) promptDetailBody.append(rating);
  promptDetailBody.append(tokens, contentHeading, content);

  if (!prompt.isBuiltIn && prompt.notes.length) {
    const notesHeading = document.createElement("h3");
    notesHeading.className = "prompt-detail-section-heading";
    notesHeading.textContent = "Notes";
    const notes = document.createElement("ul");
    notes.className = "prompt-detail-notes";
    prompt.notes.forEach((note) => {
      const item = document.createElement("li");
      item.textContent = note.content;
      notes.append(item);
    });
    promptDetailBody.append(notesHeading, notes);
  }

  promptDetailDialog.showModal();
}

function createPromptCard(prompt) {
  const card = document.createElement("article");
  card.className = `prompt-card${prompt.isBuiltIn ? " prompt-card-built-in" : ""}`;
  card.tabIndex = 0;
  card.setAttribute("aria-label", `View full details for ${prompt.title}`);
  card.addEventListener("click", (event) => {
    if (event.target.closest("button, input, textarea, select, form, a, label")) return;
    showPromptDetails(prompt);
  });
  card.addEventListener("keydown", (event) => {
    if (event.target !== card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    showPromptDetails(prompt);
  });

  const topLine = document.createElement("div");
  topLine.className = "card-topline";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = prompt.title;

  let deleteButton = null;
  if (!prompt.isBuiltIn) {
    deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${prompt.title}`);
    deleteButton.addEventListener("click", () => {
      prompts = prompts.filter((item) => item.id !== prompt.id);
      savePrompts();
      renderPrompts();
    });
  }

  const preview = document.createElement("p");
  preview.className = "card-preview";
  const words = prompt.content.trim().split(/\s+/);
  preview.textContent = words.length > 12
    ? `${words.slice(0, 12).join(" ")}...`
    : prompt.content;

  const metadataSection = document.createElement("section");
  metadataSection.className = "prompt-metadata";
  metadataSection.setAttribute("aria-label", "Prompt metadata");

  const modelName = document.createElement("p");
  modelName.className = "metadata-model";
  modelName.textContent = `Model: ${prompt.metadata.model}`;

  const timestamps = document.createElement("div");
  timestamps.className = "metadata-timestamps";
  const dateOptions = { dateStyle: "medium", timeStyle: "short" };
  const createdAt = document.createElement("p");
  createdAt.textContent = `Created ${new Intl.DateTimeFormat(undefined, dateOptions)
    .format(new Date(prompt.metadata.createdAt))}`;
  const updatedAt = document.createElement("p");
  updatedAt.textContent = `Updated ${new Intl.DateTimeFormat(undefined, dateOptions)
    .format(new Date(prompt.metadata.updatedAt))}`;
  timestamps.append(createdAt, updatedAt);

  const tokenEstimate = document.createElement("p");
  tokenEstimate.className = "metadata-tokens";
  const confidence = prompt.metadata.tokenEstimate.confidence;
  tokenEstimate.append(
    document.createTextNode(
      `Estimated tokens: ${prompt.metadata.tokenEstimate.min.toFixed(1)}–${prompt.metadata.tokenEstimate.max.toFixed(1)} `
    )
  );
  const confidenceBadge = document.createElement("span");
  confidenceBadge.className = `confidence-badge confidence-${confidence}`;
  confidenceBadge.textContent = `${confidence} confidence`;
  tokenEstimate.append(confidenceBadge);
  metadataSection.append(modelName, timestamps, tokenEstimate);

  const ratingControl = document.createElement("fieldset");
  ratingControl.className = "rating-control";

  const ratingLegend = document.createElement("legend");
  ratingLegend.className = "visually-hidden";
  ratingLegend.textContent = `Rate ${prompt.title} for effectiveness`;

  const ratingStars = document.createElement("div");
  ratingStars.className = "rating-stars";

  for (let rating = 1; rating <= 5; rating += 1) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `rating-${prompt.id}`;
    input.id = `rating-${prompt.id}-${rating}`;
    input.value = String(rating);
    input.checked = prompt.rating === rating;
    input.setAttribute("aria-label", `Rate ${rating} out of 5 stars`);
    input.addEventListener("change", () => setPromptRating(prompt.id, rating, ratingControl));

    const star = document.createElement("label");
    star.className = `rating-star${rating <= prompt.rating ? " is-selected" : ""}`;
    star.htmlFor = input.id;
    star.textContent = rating <= prompt.rating ? "\u2605" : "\u2606";

    ratingStars.append(input, star);
  }

  const ratingValue = document.createElement("output");
  ratingValue.className = "rating-value";
  ratingValue.setAttribute("aria-live", "polite");
  ratingValue.textContent = prompt.rating ? `${prompt.rating}/5` : "Not rated";

  ratingControl.append(ratingLegend, ratingStars, ratingValue);

  const notesSection = document.createElement("section");
  notesSection.className = "notes-section";

  const notesHeading = document.createElement("h4");
  notesHeading.className = "notes-heading";
  notesHeading.textContent = "Notes";

  const notesList = document.createElement("div");
  notesList.className = "notes-list";

  prompt.notes.forEach((note) => {
    const noteItem = document.createElement("article");
    noteItem.className = "note-item";

    const noteBody = document.createElement("div");
    noteBody.className = "note-body";

    const noteText = document.createElement("button");
    noteText.className = "note-text note-text-button";
    noteText.type = "button";
    noteText.setAttribute("aria-label", `View full note for ${prompt.title}`);
    noteText.textContent = note.content;
    noteText.addEventListener("click", () => {
      noteDialogTitle.textContent = `Note for ${prompt.title}`;
      noteDialogContent.textContent = note.content;
      noteDialog.showModal();
    });

    const noteActions = document.createElement("div");
    noteActions.className = "note-actions";

    const editButton = document.createElement("button");
    editButton.className = "note-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit note for ${prompt.title}`);
    editButton.addEventListener("click", () => {
      const editForm = document.createElement("form");
      editForm.className = "note-edit-form";

      const editInput = document.createElement("textarea");
      editInput.value = note.content;
      editInput.rows = 3;
      editInput.required = true;
      editInput.setAttribute("aria-label", `Edit note for ${prompt.title}`);

      const saveButton = document.createElement("button");
      saveButton.className = "note-button note-save-button";
      saveButton.type = "submit";
      saveButton.textContent = "Save";

      editForm.append(editInput, saveButton);
      editForm.addEventListener("submit", (event) => {
        event.preventDefault();
        updateNote(prompt.id, note.id, editInput.value.trim());
      });

      noteBody.replaceChildren(editForm);
      editButton.hidden = true;
      editInput.focus();
    });

    const deleteNoteButton = document.createElement("button");
    deleteNoteButton.className = "note-button note-delete-button";
    deleteNoteButton.type = "button";
    deleteNoteButton.textContent = "Delete";
    deleteNoteButton.setAttribute("aria-label", `Delete note for ${prompt.title}`);
    deleteNoteButton.addEventListener("click", () => deleteNote(prompt.id, note.id));

    noteBody.append(noteText);
    noteActions.append(editButton, deleteNoteButton);
    noteItem.append(noteBody, noteActions);
    notesList.append(noteItem);
  });

  const addNoteForm = document.createElement("form");
  addNoteForm.className = "note-add-form";

  const addNoteInput = document.createElement("textarea");
  addNoteInput.rows = 2;
  addNoteInput.required = true;
  addNoteInput.placeholder = "Add a note...";
  addNoteInput.setAttribute("aria-label", `Add a note for ${prompt.title}`);

  const addNoteButton = document.createElement("button");
  addNoteButton.className = "note-button note-save-button";
  addNoteButton.type = "submit";
  addNoteButton.textContent = "Add note";

  addNoteForm.append(addNoteInput, addNoteButton);
  addNoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addNote(prompt.id, addNoteInput.value.trim());
  });

  notesSection.append(notesHeading, notesList, addNoteForm);
  topLine.append(title);
  if (prompt.isBuiltIn) {
    const builtInBadge = document.createElement("span");
    builtInBadge.className = "built-in-badge";
    builtInBadge.textContent = "STARTER";
    topLine.append(builtInBadge);
  } else {
    topLine.append(deleteButton);
  }
  card.append(topLine, preview, metadataSection);
  if (!prompt.isBuiltIn) card.append(ratingControl, notesSection);
  return card;
}

function renderPrompts() {
  promptList.replaceChildren();
  const sortedUserPrompts = [...prompts].sort((a, b) =>
    Date.parse(b.metadata.createdAt) - Date.parse(a.metadata.createdAt));
  const libraryPrompts = [...BUILT_IN_PROMPTS, ...sortedUserPrompts];

  if (libraryPrompts.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";

    const message = document.createElement("strong");
    message.textContent = "Your library is empty";

    const hint = document.createElement("span");
    hint.textContent = "Saved prompts will show up here.";

    emptyState.append(message, hint);
    promptList.append(emptyState);
    return;
  }

  libraryPrompts.forEach((prompt) => {
    promptList.append(createPromptCard(prompt));
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const model = modelInput.value;
  const content = contentInput.value.trim();
  formError.hidden = true;
  formError.textContent = "";

  try {
    if (!title || !content) {
      throw new TypeError("Enter a title and prompt content.");
    }

    const metadata = trackModel(model, content);
    prompts.unshift({ id: createId(), title, content, rating: 0, notes: [], metadata });
    savePrompts();
    renderPrompts();
    form.reset();
    titleInput.focus();
  } catch (error) {
    formError.textContent = error instanceof Error ? error.message : "Unable to save this prompt.";
    formError.hidden = false;
  }
});

renderPrompts();
