# OmegleFriends.com — One-to-One Chat

A responsive React + Vite chat application with dedicated home, video chat, and text chat pages.

## Run

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if a backend is configured.
3. Start the development server with `npm run dev`.
4. Create a production build with `npm run build`.

For a separately hosted backend, set `VITE_DIRECT_API=true`,
`VITE_API_BASE_URL`, and `VITE_SOCKET_URL` to the backend origin (for example,
`https://api.example.com`). The frontend appends `/api` to the API origin;
keep `VITE_SOCKET_URL` as the bare origin (without `/api` or `/socket.io`).
Rebuild and redeploy the frontend after changing these build-time variables.

When deploying to Apache/LiteSpeed hosting, the included `public/.htaccess`
rewrites client-side routes such as `/video` and `/text` to `index.html`, so
direct visits and refreshes load the React app.

## Structure

- `src/components/` contains reusable layout, chat, and common UI components.
- `src/pages/` contains the home, video chat, and text chat screens.
- `src/hooks/` contains realtime chat and camera/microphone permission state.
- `src/routes/` configures React Router (`/`, `/video`, and `/text`).
- `src/services/api/axiosInstance.js` centralizes Axios configuration, auth token forwarding, and response error handling.
- `src/services/socketService.js` creates the shared Socket.IO connection used for matchmaking, messages, camera state, and WebRTC signaling.
- `src/pages/admin/AdminConsole.jsx` contains the authenticated admin console, stranger relationship history, IP-based approximate map, and live dashboard. The backend README documents heartbeat freshness, consent/retention behavior, required IP encryption and GeoIP configuration, and admin Socket.IO authentication.
- `src/assets/css/style.css` contains the responsive application styles.

## Important

The frontend uses the companion backend for guest sessions, ICE configuration, matchmaking, messaging, and WebRTC signaling. Run the backend separately using its README instructions. Video chat requires camera and microphone permissions and a secure browser context (HTTPS or localhost); both devices must be ready before a call can be started.

## Search and analytics

The homepage metadata, canonical URL, structured data, responsive content, FAQ,
`robots.txt`, and sitemap use `omeglefriends.com`. Google Tag Manager container
`GTM-K8JC2HFM` is loaded site-wide. To send events to GA4, configure and publish
a Google tag in that GTM container with your GA4 Measurement ID. Disable the
tag's automatic page-view event and add a GA4 event tag for `page_view`; the app
also queues `chat_start`, `stranger_connected`, `chat_ended`, and
`chat_message_sent` events. Event payloads omit query strings, user IDs, IP
addresses, and message contents. Verify the published setup with GTM Preview
and GA4 DebugView.

The AdSense verification script for publisher `ca-pub-7370480161356717` is
included in the document head. The homepage ad unit (`5`) renders only when
`VITE_ADSENSE_APPROVED=true` and both publisher and slot IDs are valid. Configure
the same values in the deployment environment, and keep approval enabled only
while Google has approved the site.
