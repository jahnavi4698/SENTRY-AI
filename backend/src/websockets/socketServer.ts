import { Server as SocketIOServer } from 'socket.io';
import WebSocket from 'ws';

export const initWebSocketBridge = (io: SocketIOServer) => {
  const AI_SERVICE_WS_URL = process.env.AI_SERVICE_WS_URL || 'ws://localhost:8000/ws/surveillance/CAM-101';

  console.log(`[WebSocket Bridge] Initializing proxy connection to Python AI Service: ${AI_SERVICE_WS_URL}`);

  let aiSocket: WebSocket | null = null;

  const connectToAiService = () => {
    try {
      aiSocket = new WebSocket(AI_SERVICE_WS_URL);

      aiSocket.on('open', () => {
        console.log('[WebSocket Bridge] Connected to Python AI Service stream!');
      });

      aiSocket.on('message', (data: WebSocket.Data) => {
        try {
          const telemetry = JSON.parse(data.toString());
          // Broadcast live AI frame telemetry to all connected frontend clients
          io.emit('telemetry_update', telemetry);

          if (telemetry.alert && telemetry.alert.active) {
            io.emit('high_prs_alert', {
              cameraId: telemetry.camera_id,
              prs: telemetry.prs,
              riskLevel: telemetry.risk_level,
              dominantFactor: telemetry.dominant_factor,
              reason: telemetry.alert.reason,
              suggestedAction: telemetry.alert.suggested_action,
              timestamp: telemetry.timestamp
            });
          }
        } catch (e) {
          // Silent JSON catch
        }
      });

      aiSocket.on('error', (err) => {
        console.log('[WebSocket Bridge Warning] AI service connection retrying...');
      });

      aiSocket.on('close', () => {
        console.log('[WebSocket Bridge] AI service closed. Reconnecting in 3s...');
        setTimeout(connectToAiService, 3000);
      });
    } catch (e) {
      setTimeout(connectToAiService, 3000);
    }
  };

  connectToAiService();

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Frontend client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
};
