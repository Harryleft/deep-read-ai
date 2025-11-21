# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome MV3 browser extension called "AI 交叉理解提示词工作台" (AI Cross-Understanding Prompt Workspace) that provides a persistent sidebar interface for combining AI analysis outputs from multiple platforms (Gemini, ChatGPT, Juchats) into enhanced prompts.

## Development Commands

### Loading the Extension
```bash
# 1. Open Chrome Extensions page
chrome://extensions/

# 2. Enable "Developer mode"

# 3. Click "Load unpacked" and select the project directory
```

### Extension Testing
No formal testing framework is used. Test by loading the extension and using it on supported sites:
- gemini.google.com
- chatgpt.com
- www.juchats.com

## Architecture

### Extension Structure
- **`manifest.json`**: MV3 configuration with service worker, content scripts, and permissions
- **`background/service_worker.js`**: Handles extension action clicks and host management
- **`content/contentScript.js`**: Main sidebar implementation using Shadow DOM
- **`options/`**: Settings page for template configuration and quick prompt management
- **`assets/icons/`**: SVG icons for extension UI

### Sidebar Architecture

The sidebar is implemented entirely in `content/contentScript.js` using Shadow DOM for style isolation:

#### Core Sidebar System
- **Shadow DOM Creation**: Uses `attachShadow({ mode: "open" })` for complete style isolation
- **Fixed Positioning**: 360px width sidebar that adjusts page margins via `setRightSpace()`
- **Dynamic Rendering**: All HTML generated via `renderSidebar()` function with inline styles
- **Component Management**: Elements selected via `selectElements()` and bound to functions

#### Feature Systems

**Checkbox Control System**:
- Each analysis field (source text, ChatGPT, Gemini, Claude) has a checkbox to include/exclude content
- Checkbox states persist in storage and affect prompt composition
- Implemented via data attributes and event delegation

**Quick Prompts System**:
- 8 default quick prompts that can be copied with one click
- Custom prompts can be added/edited/deleted in options page
- Prompts stored as `{ id, text, description }` objects in Chrome storage
- Renders via `renderQuickPrompts()` with copy functionality

**Template System**:
- Sophisticated Chinese prompt template with placeholders: `{{待分析文本}}`, `{{分析 A}}`, `{{分析 B}}`, `{{分析 C}}`
- Conditional rendering based on checkbox states
- Fallback to simple concatenation when no placeholders found
- Template loaded from Chrome storage with `loadDefaultPrompt()`

### Storage Architecture

All data persisted in Chrome Storage Local:

```javascript
{
  "aText": "string",           // ChatGPT analysis content
  "bText": "string",           // Gemini analysis content
  "cText": "string",           // Claude analysis content
  "sourceText": "string",      // Source text to analyze
  "defaultPrompt": "string",   // Custom prompt template
  "checkboxStates": {          // Include/exclude states
    "source": boolean,
    "a": boolean,
    "b": boolean,
    "c": boolean
  },
  "quickPrompts": [           // Quick prompt definitions
    {
      "id": "string",
      "text": "string",
      "description": "string"
    }
  ],
  "supportedHosts": ["string"], // Customizable host list
  "debug": boolean             // Debug toggle (stored but no output)
}
```

### Message Passing System

Minimal message passing focused on extension lifecycle:

- **Background → Content**: `{ type: "TOGGLE_SIDEBAR" }` - Toggle sidebar visibility
- **Content → Background**: `{ type: "OPEN_OPTIONS" }` - Open settings page

### Key Implementation Patterns

**Event Management**:
- Event delegation used extensively to handle dynamically generated elements
- Event listeners properly removed before re-binding to prevent memory leaks
- Separate handler functions for different event types

**Storage Management**:
- `safeGet()` and `safeSet()` wrapper functions handle Chrome API availability
- 200ms debounced saving on text inputs via `scheduleSaveTemplate()`
- Graceful error handling when storage unavailable

**Style Isolation**:
- All styles defined inline within `renderSidebar()` Shadow DOM
- No external CSS dependencies for the sidebar
- Prevents conflicts with host page styles

## Core Functions

### Sidebar Management
- `ensureSidebar()`: Creates sidebar element with proper positioning and Shadow DOM
- `toggleSidebar()`: Shows/hides sidebar and adjusts page margins
- `buildShadowSidebar()`: Main initialization function that orchestrates all components

### Content Processing
- `composePrompt()`: Combines inputs into final prompt using template and checkbox states
- `loadDefaultPrompt()`: Loads custom template from storage with validation
- `loadQuickPrompts()`: Loads quick prompts with fallback to defaults

### Data Persistence
- `loadAllTexts()`: Restores all text content and checkbox states from storage
- `bindPersistence()`: Sets up debounced saving for all input changes

### UI Interactions
- Copy final prompt to clipboard with visual feedback
- Clear inputs while preserving Analysis C
- Open options page for configuration

## Site Compatibility

**Supported Sites**: Configurable via options page, defaults to:
- gemini.google.com
- chatgpt.com
- www.juchats.com

**Security Model**:
- Host permissions limited to specific AI platforms
- Service worker validates current tab before content script injection
- Shadow DOM prevents CSS conflicts with host pages

## File Structure and Conventions

- **Chinese UI**: All user-facing text and labels use Chinese characters
- **ASCII Filenames**: All file names use ASCII for cross-platform compatibility
- **Icon Naming**: SVG icons use dimension suffixes (icon-16.svg, icon-32.svg, etc.)
- **Constants**: All major data (templates, prompts, hosts) defined as constants at file top