import { delay, HttpResponse, http } from "msw";

export const handlers = [
  http.get("/api/health", async () => {
    await delay(500);
    return HttpResponse.json({ status: "ok" });
  }),

  http.post("/api/contacts", async ({ request }) => {
    const body = await request.json();
    await delay(800);
    return HttpResponse.json(
      {
        id: crypto.randomUUID(),
        message: "Contact saved successfully",
        data: body,
      },
      { status: 201 }
    );
  }),
];
