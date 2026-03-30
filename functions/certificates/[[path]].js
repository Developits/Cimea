export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method;

  // 🔐 Simple hash function using Web Crypto
  async function generateHash(input) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // 🔥 CREATE (POST)
  if (method === "POST" && url.pathname === "/certificates") {
    const data = await request.json();

    // ✅ 1. Generate ID (server-side)
    const id = crypto.randomUUID();

    // ✅ 2. Generate HASH (id + secret)
    const secret = env.CERT_SECRET;
    const hashedId = await generateHash(id + secret);

    // ✅ 3. Insert into DB
    await env.DB.prepare(
      `
      INSERT INTO certificates (
        id, hashedId, certificateType, verificationType,
        referenceId, holderName, dateOfBirth,
        qualificationName, majorSpecialization,
        awardingYear, educationCountry, awardingInstitution,
        institutionStatus, teachingInstitution,
        qualificationType, classificationLevel,
        duration, evaluationNotes, submittedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
      .bind(
        id,
        hashedId,
        data.certificateType,
        data.verificationType,
        data.referenceId,
        data.holderName,
        data.dateOfBirth,
        data.qualificationName,
        data.majorSpecialization || "N/A",
        data.awardingYear,
        data.educationCountry,
        data.awardingInstitution,
        data.institutionStatus,
        data.teachingInstitution,
        data.qualificationType,
        data.classificationLevel || "N/A",
        data.duration || "N/A",
        data.evaluationNotes || "N/A",
        data.submittedAt,
      )
      .run();

    // ✅ 4. Return id + hash
    return new Response(
      JSON.stringify({
        success: true,
        id,
        hashedId,
        verifyUrl: `https://mywallet.cimea-deplome.it/#/verify/${id}`,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  // 🔥 GET BY ID (WITH VERIFICATION)
  if (method === "GET" && url.pathname.startsWith("/certificates/")) {
    const id = url.pathname.split("/")[2];

    const record = await env.DB.prepare(
      "SELECT * FROM certificates WHERE id = ?",
    )
      .bind(id)
      .first();

    if (!record) {
      return new Response(
        JSON.stringify({ success: false, message: "Not Found" }),
        { status: 404 },
      );
    }

    // ✅ Recompute hash
    const secret = env.CERT_SECRET;
    const expectedHash = await generateHash(id + secret);

    // ✅ Compare
    const isValid = expectedHash === record.hashedId;

    return new Response(
      JSON.stringify({
        success: true,
        isValid,
        data: record,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  return new Response("Not Found", { status: 404 });
}
