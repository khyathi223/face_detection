# Component Architecture

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [Layout.jsx](file://frontend/src/components/Layout.jsx)
- [Sidebar.jsx](file://frontend/src/components/Sidebar.jsx)
- [ThemeContext.jsx](file://frontend/src/context/ThemeContext.jsx)
- [ToastContext.jsx](file://frontend/src/context/ToastContext.jsx)
- [Home.jsx](file://frontend/src/pages/Home.jsx)
- [ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [ToastContainer.jsx](file://frontend/src/components/ToastContainer.jsx)
- [DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [LoadingSpinner.jsx](file://frontend/src/components/LoadingSpinner.jsx)
- [package.json](file://frontend/package.json)
- [vite.config.js](file://frontend/vite.config.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the React component architecture and routing system of the application. It covers the main App component with BrowserRouter configuration, route definitions, and provider setup. It details the Layout component structure with sidebar navigation, header components, and main content area organization. It also documents the routing hierarchy, nested routes, and navigation patterns, along with component composition strategies, context providers (ThemeProvider, ToastProvider), and state management patterns. Finally, it outlines the overall component hierarchy and how different sections are organized within the layout system.

## Project Structure
The frontend is organized around a clear separation of concerns:
- Entry point renders the root App component inside React StrictMode.
- App configures routing with nested routes under a shared Layout wrapper.
- Layout composes Sidebar, main content area via Outlet, and global Toast notifications.
- Pages implement domain-specific functionality (Home, Image Resizer, Face Detection, Face Verification).
- Shared components encapsulate reusable UI (DragDropUpload, ResultCard, LoadingSpinner).
- Context providers manage theme and toast state globally.

```mermaid
graph TB
subgraph "Entry Point"
MAIN["main.jsx"]
end
subgraph "Routing Layer"
APP["App.jsx"]
LAYOUT["Layout.jsx"]
end
subgraph "Navigation"
SIDEBAR["Sidebar.jsx"]
end
subgraph "Pages"
HOME["Home.jsx"]
RESIZE["ImageResizer.jsx"]
DETECT["FaceDetection.jsx"]
VERIFY["FaceVerification.jsx"]
end
subgraph "Shared Components"
DRAG["DragDropUpload.jsx"]
RESULT["ResultCard.jsx"]
LOADER["LoadingSpinner.jsx"]
TOAST["ToastContainer.jsx"]
end
subgraph "Context Providers"
THEME["ThemeContext.jsx"]
TOASTCTX["ToastContext.jsx"]
end
MAIN --> APP
APP --> THEME
APP --> TOASTCTX
APP --> LAYOUT
LAYOUT --> SIDEBAR
LAYOUT --> HOME
LAYOUT --> RESIZE
LAYOUT --> DETECT
LAYOUT --> VERIFY
LAYOUT --> TOAST
RESIZE --> DRAG
DETECT --> DRAG
VERIFY --> DRAG
RESIZE --> RESULT
DETECT --> RESULT
VERIFY --> RESULT
RESIZE --> LOADER
DETECT --> LOADER
VERIFY --> LOADER
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-219](file://frontend/src/pages/FaceDetection.jsx#L11-L219)
- [FaceVerification.jsx:24-486](file://frontend/src/pages/FaceVerification.jsx#L24-L486)
- [DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [LoadingSpinner.jsx:4-69](file://frontend/src/components/LoadingSpinner.jsx#L4-L69)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)
- [ThemeContext.jsx:6-28](file://frontend/src/context/ThemeContext.jsx#L6-L28)
- [ToastContext.jsx:8-28](file://frontend/src/context/ToastContext.jsx#L8-L28)

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)

## Core Components
- App: Configures BrowserRouter, Routes, nested Layout, and registers ThemeProvider and ToastProvider at the root level.
- Layout: Provides the shared layout with Sidebar, main content area via Outlet, and ToastContainer.
- Sidebar: Implements responsive navigation with mobile menu toggle, active link highlighting, and theme toggle integrated with ThemeContext.
- ThemeContext: Manages dark/light mode state persisted in localStorage and applies the appropriate class to the document root.
- ToastContext: Centralizes toast notifications with add/remove operations and auto-dismiss timers.
- ToastContainer: Renders queued toasts with type-specific styling and manual dismissal.

Key implementation patterns:
- Provider composition ensures global state is available to all routed pages.
- Outlet enables nested routing while keeping shared layout intact.
- useTheme and useToast hooks encapsulate cross-cutting concerns.

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [ThemeContext.jsx:6-28](file://frontend/src/context/ThemeContext.jsx#L6-L28)
- [ToastContext.jsx:8-28](file://frontend/src/context/ToastContext.jsx#L8-L28)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)

## Architecture Overview
The routing architecture uses a single route tree with a nested Layout route. All pages are rendered within the Layout, ensuring consistent navigation and global UI elements. Providers wrap the router to supply theme and toast capabilities across the app.

```mermaid
graph TB
BR["BrowserRouter"] --> RT["Routes"]
RT --> ROOT["Route /"]
ROOT --> LYT["Layout"]
LYT --> OUT["Outlet"]
ROOT --> IDX["Route index -> Home"]
ROOT --> RZ["Route resize -> ImageResizer"]
ROOT --> FD["Route face-detection -> FaceDetection"]
ROOT --> FV["Route face-verification -> FaceVerification"]
APP["App"] --> BR
APP --> THEME
APP --> TOAST
```

**Diagram sources**
- [App.jsx:15-24](file://frontend/src/App.jsx#L15-L24)
- [Layout.jsx:12](file://frontend/src/components/Layout.jsx#L12)
- [Home.jsx:52](file://frontend/src/pages/Home.jsx#L52)
- [ImageResizer.jsx:10](file://frontend/src/pages/ImageResizer.jsx#L10)
- [FaceDetection.jsx:11](file://frontend/src/pages/FaceDetection.jsx#L11)
- [FaceVerification.jsx:24](file://frontend/src/pages/FaceVerification.jsx#L24)

**Section sources**
- [App.jsx:15-24](file://frontend/src/App.jsx#L15-L24)
- [Layout.jsx:12](file://frontend/src/components/Layout.jsx#L12)

## Detailed Component Analysis

### App Component and Routing Setup
- BrowserRouter wraps the entire app to enable client-side routing.
- Routes define the root "/" path with nested routes under Layout.
- ThemeProvider and ToastProvider are stacked to provide global state.
- Nested routes include index (Home), resize, face-detection, and face-verification.

```mermaid
sequenceDiagram
participant Root as "main.jsx"
participant App as "App.jsx"
participant Router as "BrowserRouter"
participant Routes as "Routes"
participant Layout as "Layout"
participant Outlet as "Outlet"
Root->>App : render(<App />)
App->>Router : wrap children
Router->>Routes : define routes
Routes->>Layout : render on "/"
Layout->>Outlet : render current child
```

**Diagram sources**
- [main.jsx:6-10](file://frontend/src/main.jsx#L6-L10)
- [App.jsx:15-24](file://frontend/src/App.jsx#L15-L24)
- [Layout.jsx:12](file://frontend/src/components/Layout.jsx#L12)

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [main.jsx:6-10](file://frontend/src/main.jsx#L6-L10)

### Layout Component and Content Organization
- Layout establishes the base container with responsive sidebar and main content area.
- Outlet renders the matched child route within the main content area.
- ToastContainer is positioned globally for unobtrusive notifications.

```mermaid
flowchart TD
Start(["Layout render"]) --> HasSidebar["Render Sidebar"]
HasSidebar --> MainArea["Render main area with margin"]
MainArea --> OutletSlot["Render Outlet for child route"]
OutletSlot --> ToastArea["Render ToastContainer"]
ToastArea --> End(["Layout ready"])
```

**Diagram sources**
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)

**Section sources**
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)

### Sidebar Navigation and Theme Toggle
- Sidebar defines navigation items with icons and labels mapped to route paths.
- Mobile responsiveness: a toggle button controls a slide-in drawer with overlay.
- Active link highlighting uses NavLink with isActive.
- Theme toggle integrates with ThemeContext to switch modes and persist preference.

```mermaid
flowchart TD
NavClick["User clicks nav item"] --> SetActive["NavLink sets active class"]
Toggle["Mobile toggle button"] --> OpenDrawer{"isOpen ?"}
OpenDrawer --> |Yes| CloseDrawer["Close drawer on item click"]
OpenDrawer --> |No| SlideIn["Slide in sidebar"]
ThemeToggle["Theme toggle button"] --> ToggleMode["Toggle dark/light mode"]
ToggleMode --> Persist["Persist to localStorage"]
Persist --> ApplyClass["Apply 'dark' class to document"]
```

**Diagram sources**
- [Sidebar.jsx:17-22](file://frontend/src/components/Sidebar.jsx#L17-L22)
- [Sidebar.jsx:74-90](file://frontend/src/components/Sidebar.jsx#L74-L90)
- [Sidebar.jsx:25](file://frontend/src/components/Sidebar.jsx#L25)
- [ThemeContext.jsx:12-19](file://frontend/src/context/ThemeContext.jsx#L12-L19)

**Section sources**
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [ThemeContext.jsx:6-28](file://frontend/src/context/ThemeContext.jsx#L6-L28)

### Theme Provider and Consumer Pattern
- ThemeProvider initializes darkMode from localStorage, defaults to true.
- Toggles darkMode and updates document root class accordingly.
- useTheme hook enforces provider presence and exposes state/actions.

```mermaid
classDiagram
class ThemeProvider {
+boolean darkMode
+toggleDarkMode()
+localStorage persistence
}
class ThemeContext {
+value : { darkMode, toggleDarkMode }
}
class useTheme {
+returns context
}
ThemeProvider --> ThemeContext : "provides"
useTheme --> ThemeContext : "consumes"
```

**Diagram sources**
- [ThemeContext.jsx:6-28](file://frontend/src/context/ThemeContext.jsx#L6-L28)
- [ThemeContext.jsx:30-36](file://frontend/src/context/ThemeContext.jsx#L30-L36)

**Section sources**
- [ThemeContext.jsx:6-28](file://frontend/src/context/ThemeContext.jsx#L6-L28)
- [ThemeContext.jsx:30-36](file://frontend/src/context/ThemeContext.jsx#L30-L36)

### Toast Provider and Notification System
- ToastProvider manages an array of toasts with auto-dismiss timers.
- addToast creates unique IDs and schedules removal after a duration.
- removeToast allows manual dismissal.
- useToast exposes the queue and actions to consumers.

```mermaid
sequenceDiagram
participant Page as "Page Component"
participant ToastHook as "useToast()"
participant ToastProv as "ToastProvider"
participant ToastUI as "ToastContainer"
Page->>ToastHook : addToast(message, type, duration)
ToastHook->>ToastProv : setToasts([...prev, {id,message,type}])
ToastProv-->>Page : state updated
ToastProv-->>ToastUI : render toasts
Timer->>ToastProv : setTimeout(removeToast(id))
ToastProv-->>ToastUI : update queue
```

**Diagram sources**
- [ToastContext.jsx:8-28](file://frontend/src/context/ToastContext.jsx#L8-L28)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)

**Section sources**
- [ToastContext.jsx:8-28](file://frontend/src/context/ToastContext.jsx#L8-L28)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)

### Page Components and Composition Strategies
- Home: Serves as the dashboard with module cards linking to feature routes.
- ImageResizer: Implements drag-and-drop upload, dimension inputs, and result presentation with ResultCard and LoadingSpinner.
- FaceDetection: Handles face detection and cropping, displays statistics and cropped results.
- FaceVerification: Multi-tab interface for registration and verification, integrates with API services and displays detailed results.

Composition patterns:
- Each page composes DragDropUpload for file selection and ResultCard for image results.
- LoadingSpinner is used during async operations.
- useToast is invoked for user feedback across all pages.

```mermaid
graph TB
subgraph "ImageResizer"
IR["ImageResizer.jsx"]
IRD["DragDropUpload.jsx"]
IRR["ResultCard.jsx"]
IRL["LoadingSpinner.jsx"]
end
subgraph "FaceDetection"
FD["FaceDetection.jsx"]
FDD["DragDropUpload.jsx"]
FDR["ResultCard.jsx"]
FDL["LoadingSpinner.jsx"]
end
subgraph "FaceVerification"
FV["FaceVerification.jsx"]
FVD["DragDropUpload.jsx"]
FVR["ResultCard.jsx"]
FVL["LoadingSpinner.jsx"]
end
IR --> IRD
IR --> IRR
IR --> IRL
FD --> FDD
FD --> FDR
FD --> FDL
FV --> FVD
FV --> FVR
FV --> FVL
```

**Diagram sources**
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [LoadingSpinner.jsx:4-69](file://frontend/src/components/LoadingSpinner.jsx#L4-L69)
- [FaceDetection.jsx:11-219](file://frontend/src/pages/FaceDetection.jsx#L11-L219)
- [FaceVerification.jsx:24-486](file://frontend/src/pages/FaceVerification.jsx#L24-L486)

**Section sources**
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-219](file://frontend/src/pages/FaceDetection.jsx#L11-L219)
- [FaceVerification.jsx:24-486](file://frontend/src/pages/FaceVerification.jsx#L24-L486)

### Shared Components Reference
- DragDropUpload: Encapsulates drag-and-drop behavior, file selection, and preview rendering.
- ResultCard: Standardized card for displaying images with optional download action.
- LoadingSpinner: Provides inline and overlay loading indicators.

**Section sources**
- [DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [LoadingSpinner.jsx:4-69](file://frontend/src/components/LoadingSpinner.jsx#L4-L69)

## Dependency Analysis
External dependencies relevant to routing and runtime:
- react-router-dom: Enables BrowserRouter, Routes, Route, Outlet, and NavLink.
- react-icons: Provides icons for UI elements.
- axios: Used by service layer for API requests (referenced in pages/services).
- react-webcam: Webcam support for face verification (referenced in pages/services).

Build-time and dev dependencies:
- vite, @vitejs/plugin-react, tailwindcss, autoprefixer, postcss, eslint, globals.

Runtime proxy configuration:
- Vite proxies /api, /outputs, and /uploads to the backend server for development.

```mermaid
graph TB
Pkg["package.json"]
VR["react-router-dom"]
RI["react-icons"]
AX["axios"]
RW["react-webcam"]
Pkg --> VR
Pkg --> RI
Pkg --> AX
Pkg --> RW
```

**Diagram sources**
- [package.json:12-34](file://frontend/package.json#L12-L34)

**Section sources**
- [package.json:12-34](file://frontend/package.json#L12-L34)
- [vite.config.js:7-23](file://frontend/vite.config.js#L7-L23)

## Performance Considerations
- Provider scope: ThemeProvider and ToastProvider wrap the router, minimizing re-renders by limiting provider boundaries.
- Lazy loading: Consider lazy-loading heavy pages (e.g., FaceVerification) to reduce initial bundle size.
- Memoization: Use useMemo/useCallback in pages for expensive computations or frequent re-renders.
- Image handling: Optimize image previews and downloads; consider compression and caching strategies.
- Network requests: Debounce or batch API calls where appropriate; show LoadingSpinner to improve perceived performance.

## Troubleshooting Guide
Common issues and resolutions:
- Missing providers: Ensure ThemeProvider and ToastProvider wrap the app; otherwise, useTheme/useToast will throw errors.
- Navigation not updating: Verify NavLink paths match route paths and that Layout is the parent route.
- Toasts not appearing: Confirm ToastContainer is rendered and useToast is called within a ToastProvider.
- Proxy failures: Check vite.config.js proxy targets and ensure the backend server is running on the configured port.
- Dark mode not persisting: Confirm localStorage availability and that the 'dark' class is applied to document.documentElement.

**Section sources**
- [ThemeContext.jsx:30-36](file://frontend/src/context/ThemeContext.jsx#L30-L36)
- [ToastContext.jsx:30-36](file://frontend/src/context/ToastContext.jsx#L30-L36)
- [vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)

## Conclusion
The application employs a clean, layered architecture with BrowserRouter managing a nested route hierarchy under a shared Layout. Global state is centralized via ThemeProvider and ToastProvider, enabling consistent theming and user feedback across pages. The Layout composes Sidebar, Outlet, and ToastContainer to deliver a cohesive UX. Pages are modular and reuse shared components for upload, results, and loading states. The design supports responsive navigation, robust error feedback, and scalable extension for future features.