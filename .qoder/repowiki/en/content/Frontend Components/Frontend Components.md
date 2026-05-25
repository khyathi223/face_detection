# Frontend Components

<cite>
**Referenced Files in This Document**
- [App.jsx](file://frontend/src/App.jsx)
- [main.jsx](file://frontend/src/main.jsx)
- [Layout.jsx](file://frontend/src/components/Layout.jsx)
- [Sidebar.jsx](file://frontend/src/components/Sidebar.jsx)
- [Home.jsx](file://frontend/src/pages/Home.jsx)
- [ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [LoadingSpinner.jsx](file://frontend/src/components/LoadingSpinner.jsx)
- [ToastContainer.jsx](file://frontend/src/components/ToastContainer.jsx)
- [ThemeContext.jsx](file://frontend/src/context/ThemeContext.jsx)
- [ToastContext.jsx](file://frontend/src/context/ToastContext.jsx)
- [api.js](file://frontend/src/services/api.js)
- [index.css](file://frontend/src/index.css)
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
This document explains the React frontend component architecture for a multi-module AI image processing application. It covers the main App component and routing, the shared Layout with sidebar navigation, feature pages for image resizing, face detection, and face verification, and reusable UI components such as DragDropUpload, ResultCard, LoadingSpinner, and ToastContainer. It also documents styling via Tailwind CSS, theme context implementation, responsive design patterns, API integration, error handling, and user interaction workflows.

## Project Structure
The frontend is organized by feature and responsibility:
- Root entry renders the app inside strict mode.
- App sets up routing under a shared Layout and mounts pages for each feature.
- Layout composes Sidebar and content area, and renders global notifications.
- Pages implement feature-specific logic and render reusable components.
- Shared UI components encapsulate presentation and interactions.
- Context providers supply theme and toast state globally.
- Services encapsulate API calls and URL helpers.

```mermaid
graph TB
main["main.jsx<br/>Entry point"] --> app["App.jsx<br/>Routing + Providers"]
app --> layout["Layout.jsx<br/>Sidebar + Outlet + Toast"]
layout --> sidebar["Sidebar.jsx<br/>Navigation + Theme Toggle"]
layout --> outlet["Outlet<br/>Renders current page"]
outlet --> home["Home.jsx"]
outlet --> resizer["ImageResizer.jsx"]
outlet --> detector["FaceDetection.jsx"]
outlet --> verifier["FaceVerification.jsx"]
resizer --> dd["DragDropUpload.jsx"]
detector --> dd
verifier --> dd
resizer --> rc["ResultCard.jsx"]
detector --> rc
verifier --> rc
resizer --> ls["LoadingSpinner.jsx"]
detector --> ls
verifier --> ls
layout --> tc["ToastContainer.jsx"]
app --> theme["ThemeContext.jsx"]
app --> toast["ToastContext.jsx"]
resizer --> api["api.js"]
detector --> api
verifier --> api
```

**Diagram sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)
- [LoadingSpinner.jsx:4-68](file://frontend/src/components/LoadingSpinner.jsx#L4-L68)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)
- [api.js:27-97](file://frontend/src/services/api.js#L27-L97)

**Section sources**
- [main.jsx:1-11](file://frontend/src/main.jsx#L1-L11)
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)

## Core Components
- App: Declares routing with nested routes under Layout, wraps the app with ThemeProvider and ToastProvider.
- Layout: Provides a responsive two-column structure with a persistent sidebar and a content area driven by Outlet. Also renders ToastContainer.
- Sidebar: Implements responsive navigation with mobile menu toggle, active link highlighting, and a theme toggle integrated with ThemeContext.
- ThemeContext: Manages dark/light mode state, persists preference in localStorage, and toggles the "dark" class on the document element.
- ToastContext: Centralizes toast notifications with add/remove functions and auto-dismiss timers.
- ToastContainer: Renders queued toasts with icons and color-coded styles, allowing manual dismissal.

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [ThemeContext.jsx:6-36](file://frontend/src/context/ThemeContext.jsx#L6-L36)
- [ToastContext.jsx:8-36](file://frontend/src/context/ToastContext.jsx#L8-L36)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)

## Architecture Overview
The app follows a layered pattern:
- Presentation layer: App, Layout, pages, and reusable components.
- State layer: ThemeContext and ToastContext manage cross-cutting concerns.
- Service layer: api.js encapsulates HTTP requests and URL resolution.
- Styling layer: Tailwind directives define base, component, and utility classes.

```mermaid
graph TB
subgraph "Presentation"
A["App.jsx"] --> B["Layout.jsx"]
B --> C["Sidebar.jsx"]
B --> D["Outlet"]
D --> E["Home.jsx"]
D --> F["ImageResizer.jsx"]
D --> G["FaceDetection.jsx"]
D --> H["FaceVerification.jsx"]
end
subgraph "State"
T["ThemeContext.jsx"]
U["ToastContext.jsx"]
end
subgraph "Services"
S["api.js"]
end
subgraph "UI Components"
R1["DragDropUpload.jsx"]
R2["ResultCard.jsx"]
R3["LoadingSpinner.jsx"]
R4["ToastContainer.jsx"]
end
F --> R1
G --> R1
H --> R1
F --> R2
G --> R2
H --> R2
F --> R3
G --> R3
H --> R3
B --> R4
A --> T
A --> U
F --> S
G --> S
H --> S
```

**Diagram sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)
- [LoadingSpinner.jsx:4-68](file://frontend/src/components/LoadingSpinner.jsx#L4-L68)
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)
- [api.js:27-97](file://frontend/src/services/api.js#L27-L97)

## Detailed Component Analysis

### App Component and Routing
- Purpose: Mount providers and define nested routes.
- Routing: Root route renders Layout; nested routes render Home, ImageResizer, FaceDetection, and FaceVerification.
- Providers: ThemeProvider wraps the entire app; ToastProvider wraps routing so toasts are available everywhere.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Main as "main.jsx"
participant App as "App.jsx"
participant Router as "react-router-dom"
participant Layout as "Layout.jsx"
Browser->>Main : Render <App/>
Main->>App : <ThemeProvider><ToastProvider><BrowserRouter><Routes>...</Routes></BrowserRouter></ToastProvider></ThemeProvider>
App->>Router : Define nested routes
Router->>Layout : Render Layout for "/"
Layout-->>Browser : Sidebar + Outlet
```

**Diagram sources**
- [main.jsx:6-10](file://frontend/src/main.jsx#L6-L10)
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [main.jsx:6-10](file://frontend/src/main.jsx#L6-L10)

### Layout Component and Sidebar Navigation
- Layout: Establishes a responsive container with a sidebar column and content area. Uses Outlet to render the current page and renders ToastContainer.
- Sidebar: Contains logo, navigation links, and a theme toggle. Uses ThemeContext to toggle dark mode and react-icons for icons. Implements mobile-friendly slide-in/out behavior with overlay and controlled transforms.

```mermaid
flowchart TD
Start(["Render Layout"]) --> HasSidebar["Render Sidebar.jsx"]
HasSidebar --> Content["Render Outlet for current page"]
Content --> Toast["Render ToastContainer.jsx"]
Toast --> End(["Layout Done"])
SidebarStart(["Render Sidebar.jsx"]) --> MobileToggle["Mobile menu toggle button"]
MobileToggle --> Overlay{"Overlay visible?"}
Overlay --> |Yes| CloseOnTap["Close on overlay tap"]
Overlay --> |No| OpenClose["Slide sidebar in/out"]
OpenClose --> Nav["Render navItems with NavLink"]
Nav --> ThemeToggle["Theme toggle button"]
ThemeToggle --> Persist["Persist darkMode in localStorage"]
Persist --> Apply["Apply 'dark' class to documentElement"]
Apply --> SidebarEnd(["Sidebar Done"])
```

**Diagram sources**
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)

**Section sources**
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)

### Page Components

#### Home Page
- Purpose: Landing/dashboard showing feature modules and statistics.
- Composition: Renders feature cards mapped from a static dataset; each card links to a feature route.

**Section sources**
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)

#### Image Resizer Page
- State: Tracks selected file, preview URL, target width/height, loading state, and result payload.
- Behavior: Validates dimensions, triggers resize via API, displays original vs resized images, and shows success/error notifications.
- Reusable components: DragDropUpload for file selection, ResultCard for image display, LoadingSpinner for pending operations.

```mermaid
sequenceDiagram
participant User as "User"
participant Page as "ImageResizer.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant Toast as "ToastContext.jsx"
User->>DD : Select file
DD-->>Page : onFileSelect(file)
User->>Page : Click "Resize Image"
Page->>Page : Validate inputs
Page->>API : resizeImage(file, width, height)
API-->>Page : {original_image_url, resized_image_url, ...}
Page->>Toast : addToast("success")
Page-->>User : Show ResultCard(s)
```

**Diagram sources**
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [api.js:27-38](file://frontend/src/services/api.js#L27-L38)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)

**Section sources**
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)

#### Face Detection Page
- State: Tracks file, preview, loading, and detection result.
- Behavior: On submit, calls detectFace API, updates result, and shows notifications based on face count.
- Reusable components: DragDropUpload, ResultCard, LoadingSpinner.

```mermaid
sequenceDiagram
participant User as "User"
participant Page as "FaceDetection.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant Toast as "ToastContext.jsx"
User->>DD : Select file
DD-->>Page : onFileSelect(file)
User->>Page : Click "Detect Faces"
Page->>API : detectFace(file)
API-->>Page : {face_count, faces[], detection_image_url, original_image_url, cropped_faces[]}
Page->>Toast : addToast(success/info/warning)
Page-->>User : Show stats, images, and face details
```

**Diagram sources**
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)

**Section sources**
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)

#### Face Verification Page
- State: Manages tabs ("register" and "verify"), loading, registration inputs (name, files, previews, result), verification inputs (file, threshold, result), and registered persons list.
- Lifecycle: Loads registered persons on mount.
- Behavior: Registration uploads multiple images and registers a person; verification detects and identifies persons with configurable threshold; supports deleting registered persons.
- Reusable components: DragDropUpload, ResultCard, LoadingSpinner.

```mermaid
sequenceDiagram
participant User as "User"
participant Page as "FaceVerification.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant Toast as "ToastContext.jsx"
Note over Page : On mount
Page->>API : getRegisteredPersons()
API-->>Page : {persons[]}
User->>DD : Select registration images
DD-->>Page : onFileSelect(files)
User->>Page : Click "Register Person"
Page->>API : registerPerson(name, files)
API-->>Page : {message, total_embeddings}
Page->>Toast : addToast(success)
User->>DD : Select verification image
DD-->>Page : onFileSelect(file)
User->>Page : Adjust threshold + Click "Verify Person"
Page->>API : verifyPerson(file, threshold)
API-->>Page : {person_count, face_count, detection_image_url, original_image_url, identified_persons[]}
Page->>Toast : addToast(success/info/warning)
Page-->>User : Show results and lists
```

**Diagram sources**
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [api.js:51-84](file://frontend/src/services/api.js#L51-L84)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)

**Section sources**
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)

### Reusable UI Components

#### DragDropUpload
- Props: onFileSelect, accept, multiple, label, sublabel, preview.
- Behavior: Handles drag-and-drop events, file input change, and optional preview rendering. Calls onFileSelect with either a single file or an array of files depending on multiple flag.

**Section sources**
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)

#### ResultCard
- Props: title, imageUrl, confidence, label, children.
- Behavior: Displays an image result with optional confidence badge and download action. Uses getImageUrl to construct full URLs.

**Section sources**
- [ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)
- [api.js:92-97](file://frontend/src/services/api.js#L92-L97)

#### LoadingSpinner
- Variants: Standard spinner, full-page overlay, inline progress bar.
- Props: size, text for standard variant; progress and label for progress bar.

**Section sources**
- [LoadingSpinner.jsx:4-68](file://frontend/src/components/LoadingSpinner.jsx#L4-L68)

#### ToastContainer
- Behavior: Renders queued toasts with icons and color-coded styles; supports manual dismissal and automatic removal after a timeout.

**Section sources**
- [ToastContainer.jsx:26-53](file://frontend/src/components/ToastContainer.jsx#L26-L53)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)

### Styling Approaches, Theme Context, and Responsive Design
- Tailwind CSS: Base, components, and utilities layers define consistent styles for buttons, cards, inputs, upload zones, and page containers.
- Dark mode: ThemeContext persists user preference and toggles the "dark" class on the document element. Icons and colors adapt accordingly.
- Responsive patterns: Sidebar transforms into a mobile drawer with overlay; content adjusts margins and padding; grids stack on small screens.

**Section sources**
- [index.css:5-95](file://frontend/src/index.css#L5-L95)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)
- [Layout.jsx:8-16](file://frontend/src/components/Layout.jsx#L8-L16)
- [Sidebar.jsx:31-54](file://frontend/src/components/Sidebar.jsx#L31-L54)

### API Integration, Error Handling, and User Workflows
- API service: Axios client configured with base URL and long timeout for AI tasks; interceptors normalize error messages.
- Error handling: API errors are normalized and rethrown with user-friendly messages; pages catch errors and surface via toasts.
- User workflows:
  - Image Resizer: Upload → Set dimensions → Resize → View results.
  - Face Detection: Upload → Detect → Review stats and cropped faces.
  - Face Verification: Register persons with multiple images → Verify with adjustable threshold → View identifications.

**Section sources**
- [api.js:6-25](file://frontend/src/services/api.js#L6-L25)
- [ImageResizer.jsx:31-61](file://frontend/src/pages/ImageResizer.jsx#L31-L61)
- [FaceDetection.jsx:30-50](file://frontend/src/pages/FaceDetection.jsx#L30-L50)
- [FaceVerification.jsx:75-99](file://frontend/src/pages/FaceVerification.jsx#L75-L99)
- [FaceVerification.jsx:114-140](file://frontend/src/pages/FaceVerification.jsx#L114-L140)

## Dependency Analysis
The following diagram highlights key dependencies among components and services.

```mermaid
graph LR
App["App.jsx"] --> Layout["Layout.jsx"]
Layout --> Sidebar["Sidebar.jsx"]
Layout --> ToastContainer["ToastContainer.jsx"]
Layout --> Outlet["Outlet"]
Outlet --> Home["Home.jsx"]
Outlet --> Resizer["ImageResizer.jsx"]
Outlet --> Detector["FaceDetection.jsx"]
Outlet --> Verifier["FaceVerification.jsx"]
Resizer --> DragDropUpload["DragDropUpload.jsx"]
Detector --> DragDropUpload
Verifier --> DragDropUpload
Resizer --> ResultCard["ResultCard.jsx"]
Detector --> ResultCard
Verifier --> ResultCard
Resizer --> LoadingSpinner["LoadingSpinner.jsx"]
Detector --> LoadingSpinner
Verifier --> LoadingSpinner
Resizer --> api["api.js"]
Detector --> api
Verifier --> api
App --> ThemeContext["ThemeContext.jsx"]
App --> ToastContext["ToastContext.jsx"]
```

**Diagram sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)
- [LoadingSpinner.jsx:4-68](file://frontend/src/components/LoadingSpinner.jsx#L4-L68)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)
- [api.js:27-97](file://frontend/src/services/api.js#L27-L97)

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [api.js:27-97](file://frontend/src/services/api.js#L27-L97)

## Performance Considerations
- Avoid unnecessary re-renders: Use memoization for callbacks passed to child components (already present via useCallback in pages and DragDropUpload).
- Optimize image previews: Limit preview sizes and avoid heavy transformations in render paths.
- Debounce or throttle user input: Not applicable here, but useful for future enhancements.
- Network timeouts: API timeout is set to accommodate AI processing; ensure UI reflects pending states clearly.

## Troubleshooting Guide
- Routing issues: Ensure App wraps routes with both ThemeProvider and ToastProvider and that Layout renders Outlet.
- Toasts not appearing: Confirm ToastProvider is mounted above the routing and that useToast is called within the provider.
- Theme not persisting: Verify localStorage key and that the "dark" class is applied to documentElement.
- API errors: Check response interceptor for normalized messages; confirm backend health endpoint and CORS configuration.
- Drag-and-drop not working: Ensure event handlers prevent default and propagation; verify accept/multiple props match expectations.

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [ToastContext.jsx:8-27](file://frontend/src/context/ToastContext.jsx#L8-L27)
- [ThemeContext.jsx:6-27](file://frontend/src/context/ThemeContext.jsx#L6-L27)
- [api.js:18-25](file://frontend/src/services/api.js#L18-L25)
- [DragDropUpload.jsx:16-54](file://frontend/src/components/DragDropUpload.jsx#L16-L54)

## Conclusion
The frontend architecture cleanly separates concerns across presentation, state, and service layers while leveraging Tailwind CSS for consistent styling and responsive design. The App component orchestrates routing and providers, Layout and Sidebar establish a cohesive shell, and feature pages compose reusable UI components to deliver robust user experiences. API integration is centralized with clear error handling and user feedback via toasts. The theme context enables seamless dark/light mode persistence and updates.