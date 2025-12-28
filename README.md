# Instagram Stories Clone

A simplified version of Instagram Stories built with React and TypeScript.

## Features

- View a horizontally scrollable list of story thumbnails
- Tap on a story to view it in full screen
- Navigate between stories by tapping on the left or right side of the screen
- Stories automatically advance to the next one after 5 seconds
- Loading states are handled for images

## Getting Started

1. Install dependencies:

   ```
   npm install
   ```

2. Start the development server:

   ```
   npm run dev
   ```

3. Open your browser and navigate to the provided URL (usually http://localhost:5173)

## Usage

- The app fetches stories from `public/stories.json`
- Stories are displayed as circular thumbnails in a horizontal list
- Clicking/tapping a thumbnail opens the story viewer
- In the viewer, tap the left half to go to the previous story, right half to go to the next
- Stories auto-advance every 5 seconds
- When the last story is reached, the viewer closes

## Mobile

This app is designed for mobile devices. Ensure your browser's viewport is set appropriately.

## Troubleshooting

- If stories don't load, check that `public/stories.json` exists and contains valid JSON
- Ensure you're running the app on a server (not opening index.html directly) for the fetch to work
