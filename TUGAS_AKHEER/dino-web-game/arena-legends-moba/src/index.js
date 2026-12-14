import { DurableObject } from "cloudflare:workers";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/profile" && request.method === "POST") {
      try {
        const body = await request.json();
        const nickname = String(body.nickname || "").trim().slice(0, 16);
        const id = String(body.id || crypto.randomUUID());
        if (!nickname) return json({ error: "Nickname wajib diisi." }, 400);

        await env.DB.prepare(
          `INSERT INTO players (id, nickname) VALUES (?, ?)
           ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname`
        ).bind(id, nickname).run();

        return json({ id, nickname });
      } catch {
        return json({ error: "Data profil tidak valid." }, 400);
      }
    }

    if (url.pathname === "/api/leaderboard") {
      const { results } = await env.DB.prepare(
        "SELECT nickname, wins, losses FROM players ORDER BY wins DESC, losses ASC LIMIT 10"
      ).all();
      return json(results);
    }

    if (url.pathname.startsWith("/ws/")) {
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("WebSocket connection required", { status: 426 });
      }
      const roomCode = url.pathname.split("/").pop().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20) || "PUBLIC";
      const id = env.MATCH_ROOM.idFromName(roomCode);
      return env.MATCH_ROOM.get(id).fetch(request);
    }

    return env.ASSETS.fetch(request);
  }
};

export class MatchRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
    this.players = new Map();
  }

  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const playerId = crypto.randomUUID();

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ playerId, team: this.players.size % 2 === 0 ? "radiant" : "dire" });
    this.players.set(playerId, {
      id: playerId,
      x: this.players.size % 2 === 0 ? 110 : 790,
      y: 300,
      team: this.players.size % 2 === 0 ? "radiant" : "dire",
      hp: 100,
      nickname: "Pemain"
    });

    server.send(JSON.stringify({
      type: "welcome",
      playerId,
      players: [...this.players.values()]
    }));
    this.broadcast({ type: "state", players: [...this.players.values()] });

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, message) {
    const attachment = ws.deserializeAttachment();
    if (!attachment) return;
    let data;
    try { data = JSON.parse(message); } catch { return; }

    const player = this.players.get(attachment.playerId);
    if (!player) return;

    if (data.type === "move") {
      player.x = Math.max(35, Math.min(865, Number(data.x) || player.x));
      player.y = Math.max(35, Math.min(565, Number(data.y) || player.y));
    } else if (data.type === "nickname") {
      player.nickname = String(data.nickname || "Pemain").slice(0, 16);
    } else if (data.type === "attack") {
      // Demo combat event: no graphic effects; server validates target and range.
      const target = this.players.get(String(data.targetId));
      if (target && target.team !== player.team) {
        const distance = Math.hypot(target.x - player.x, target.y - player.y);
        if (distance < 95) target.hp = Math.max(0, target.hp - 12);
      }
    } else if (data.type === "respawn" && player.hp <= 0) {
      player.hp = 100;
      player.x = player.team === "radiant" ? 110 : 790;
      player.y = 300;
    }
    this.broadcast({ type: "state", players: [...this.players.values()] });
  }

  webSocketClose(ws) {
    const attachment = ws.deserializeAttachment();
    if (attachment) this.players.delete(attachment.playerId);
    this.broadcast({ type: "state", players: [...this.players.values()] });
  }

  webSocketError(ws) {
    this.webSocketClose(ws);
  }

  broadcast(data) {
    const message = JSON.stringify(data);
    for (const socket of this.ctx.getWebSockets()) {
      try { socket.send(message); } catch {}
    }
  }
}
