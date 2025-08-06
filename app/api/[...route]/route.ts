import { Hono } from "hono";
import { handle } from "hono/vercel";

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));


async function pollDownloadUntilReady(taskId: string) {
  let attempts = 0;
  const maxAttempts = 30;
  
  while (attempts < maxAttempts) {
    attempts++;
    console.log(`📡 Polling attempt ${attempts}...`);
    
    const res = await fetch(
      `${process.env.DOWNLOAD_URL}/queue/${encodeURIComponent(taskId)}`,
      { headers: { Accept: "application/json" } }
    );
    
    if (!res.ok) throw new Error(`Upstream error: ${res.status}`);
    
    const data = await res.json();
    
    if (data.status === "completed") return data;
    if (data.status === "failed") throw new Error("Download failed");
    
    
    await sleep(1000);
  }
  
  throw new Error("Timeout while polling");
}

const app = new Hono().basePath("/api");

app.post("/search", async (c) => {
  const { query } = await c.req.json();
  if (!query?.trim()) return c.json({ error: "Missing query" }, 400);

  const url = `${process.env.BASE_URL}/apple-music/search?q=${encodeURIComponent(
    query.trim()
  )}`;
  
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  

  if (!res.ok) return c.json({ error: `Upstream error ${res.status}` });
  
  const data = await res.json();
  return c.json({ songs: data.results ?? [] });
});

app.post("/download", async (c) => {
  const { songUrl } = await c.req.json();
  if (!songUrl) return c.json({ error: "Missing songUrl" }, 400);
  
  const params = {
    url: songUrl,
    quality: "ALAC_24Bit_48kHz"
  };

  const createRes = await fetch(
    `${process.env.DOWNLOAD_URL}/download?url=${encodeURIComponent(params.url)}&quality=${params.quality}`, 
    { method: "GET" }
  );

  if (!createRes.ok) {
    return c.json({ error: "Unable to start download" }, 502);
  }

  const response = await createRes.json();

  const jobId = response.job?.id;
  if (!jobId) return c.json({ error: "No job ID returned" }, 502);

  try {
    const downloadInfo = await pollDownloadUntilReady(jobId);
    
 
    return c.json({ 
      downloadUrl: downloadInfo.downloadUrl,
      success: true 
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

export const POST = handle(app);
export const GET = handle(app);