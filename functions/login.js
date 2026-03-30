import { compare } from "bcryptjs";

export async function onRequestPost(context) {
  const { request, env } = context;

  const { username, password } = await request.json();

  // 🔍 Find user
  const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?")
    .bind(username)
    .first();

  if (!user) {
    return new Response("Invalid username", { status: 401 });
  }

  // 🔐 Check password
  const isValid = await compare(password, user.password);

  if (!isValid) {
    return new Response("Invalid password", { status: 401 });
  }

  return new Response(JSON.stringify({ success: true, username }), {
    headers: { "Content-Type": "application/json" },
  });
}
