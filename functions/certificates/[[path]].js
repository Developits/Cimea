export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method;

  // 🔥 CREATE (POST)
  if (method === "POST" && url.pathname === "/certificates") {
    const data = await request.json();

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
        data.id,
        data.hashedId,
        data.certificateType,
        data.verificationType,
        data.referenceId,
        data.holderName,
        data.dateOfBirth,
        data.qualificationName,
        data.majorSpecialization,
        data.awardingYear,
        data.educationCountry,
        data.awardingInstitution,
        data.institutionStatus,
        data.teachingInstitution,
        data.qualificationType,
        data.classificationLevel,
        data.duration,
        data.evaluationNotes,
        data.submittedAt,
      )
      .run();

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  // 🔥 GET BY ID
  if (method === "GET" && url.pathname.startsWith("/certificates/")) {
    const id = url.pathname.split("/")[2];

    const result = await env.DB.prepare(
      "SELECT * FROM certificates WHERE id = ?",
    )
      .bind(id)
      .first();

    if (!result) {
      return new Response("Not Found", { status: 404 });
    }

    return new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  return new Response("Not Found", { status: 404 });
}
