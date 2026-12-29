import { app } from "./app";
import { env } from "./env";

app.listen(env.port, (error) => {
  if (error) throw error;
  console.log(`API running on http://localhost:${env.port}`);
});
