# Stranger — One-to-One Chat

A responsive React + Vite chat application with dedicated home, video chat, and text chat pages.

## Run

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if a backend is configured.
3. Start the development server with `npm run dev`.
4. Create a production build with `npm run build`.

## Structure

- `src/components/` contains reusable layout, chat, and common UI components.
- `src/pages/` contains the home, video chat, and text chat screens.
- `src/hooks/` contains realtime chat and camera/microphone permission state.
- `src/routes/` configures React Router (`/`, `/video`, and `/text`).
- `src/services/api/axiosInstance.js` centralizes Axios configuration, auth token forwarding, and response error handling.
- `src/services/socketService.js` creates the shared Socket.IO connection used for matchmaking, messages, camera state, and WebRTC signaling.
- `src/assets/css/style.css` contains the responsive application styles.

## Important

The frontend uses the companion backend for guest sessions, ICE configuration, matchmaking, messaging, and WebRTC signaling. Run the backend separately using its README instructions. Video chat requires camera and microphone permissions and a secure browser context (HTTPS or localhost); both devices must be ready before a call can be started.
