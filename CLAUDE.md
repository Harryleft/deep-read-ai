# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome MV3 browser extension called "AI 交叉理解提示词工作台" (AI Cross-Understanding Prompt Workspace) that provides a persistent sidebar interface for combining AI analysis outputs from multiple platforms (Gemini, ChatGPT, Juchats) into enhanced prompts.

## Architecture

### Extension Structure
- **`manifest.json`**: MV3 configuration with service worker, content scripts, and permissions
- **`background/service_worker.js`**: Handles extension action clicks and message routing
- **`sidebar/sidebar.js`**: Primary Shadow DOM sidebar implementation (current focus)
- **`content/contentScript.js`**: Alternative iframe-based sidebar implementation (legacy)
- **`options/`**: Settings page with debug toggle and configuration import/export
- **`assets/icons/`**: SVG icons for extension UI

### Sidebar Implementation Patterns

#### Shadow DOM Implementation (`sidebar.js`)
- Uses `attachShadow({ mode: "open" })` for style isolation
- Creates fixed-position sidebar (360px width) that adjusts page margins
- Handles storage persistence for Analysis C text and debug settings
- Implements comprehensive prompt template with placeholder replacement

#### Iframe Implementation (`contentScript.js`)
- Legacy implementation using iframe injection
- Simpler structure but less maintainable
- Posts messages to parent window for sidebar control

### Core Components

#### Template System
- **Default Template**: Sophisticated Chinese prompt template with placeholders `{{分析 A}}`, `{{分析 B}}`, `{{分析 C}}`
- **Placeholder Detection**: Regex-based detection for template variables
- **Fallback Format**: Simple concatenation when no placeholders found

#### Storage Management
- **Chrome Storage Local**: Persists `cText` (Analysis C content) and `debug` flag
- **Debounced Saving**: 200ms delay on input to prevent excessive writes
- **Error Handling**: Graceful fallback when storage unavailable

#### Site Compatibility
- **Supported Sites**: gemini.google.com, chatgpt.com, www.juchats.com
- **Host Permissions**: Limited to specific AI platforms for security
- **URL Validation**: Service worker validates current tab before injection

## Development Workflow

### Loading the Extension
1. Open Chrome Extensions page (`chrome://extensions/`)
2. Enable "Developer mode"
3. Click "Load unpacked" and select the project directory

### Debugging
- **Console Logging**: Uses `[AI Sidebar]` prefix for debug messages
- **Debug Toggle**: Accessible via options page or Chrome storage
- **Security Policy Violations**: Logs CSP violations for troubleshooting

### Making Changes
- **Shadow DOM Styles**: Modify inline styles in `buildShadowSidebar()` function
- **Template Customization**: Edit `DEFAULT_PROMPT` constant in sidebar files
- **Site Support**: Update hostname matching in `service_worker.js` and manifest

### Message Passing
- **Background → Content**: `{ type: "TOGGLE_SIDEBAR" }`
- **Content → Background**: `{ type: "OPEN_OPTIONS" }`
- **Iframe → Parent**: `{ type: "CLOSE_SIDEBAR" }`

## Key Functions

### Sidebar Management
- `ensureSidebar()`: Creates sidebar element if not exists
- `toggleSidebar()`: Shows/hides sidebar and adjusts page layout
- `setRightSpace()`: Manages page margins for sidebar

### Content Composition
- `compose()`: Combines three text inputs into final prompt using template
- `loadTemplate()`: Restores saved Analysis C content from storage
- `scheduleSaveTemplate()`: Debounced saving of Analysis C content

### UI Interactions
- Copy final prompt to clipboard with visual feedback
- Clear inputs while preserving Analysis C
- Open options page for configuration

## Storage Schema

```javascript
{
  "cText": "string",     // Analysis C content
  "debug": boolean       // Debug logging toggle
}
```

## File Naming Conventions
- Chinese language used for UI text and labels
- ASCII filenames for compatibility
- SVG icons use dimension suffixes (icon-16.svg, icon-32.svg, etc.)

## Security Considerations
- Content Security Policy violations are logged for debugging
- Host permissions restricted to specific AI platforms
- Shadow DOM used to prevent style conflicts with host pages
- Graceful error handling for Chrome API unavailability