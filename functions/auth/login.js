import { compareSync } from "bcrypt-edge";

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { username, password } = await request.json();

  const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?")
    .bind(username)
    .first();

  if (!user) {
    return new Response("Invalid username", { status: 401 });
  }

  // 🔐 compare password
  const isValid = compareSync(password, user.password);

  if (!isValid) {
    return new Response("Invalid password", { status: 401 });
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
