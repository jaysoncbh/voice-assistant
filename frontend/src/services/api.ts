import axios from "axios";
import type { AnalysisResult } from "../types/analysis";

const BASE_URL = "http://localhost:8000";

export async function analyzeAudio(file: File): Promise<AnalysisResult> {
  const form = new FormData();
  form.append("file", file);

  const response = await axios.post<AnalysisResult>(
    `${BASE_URL}/api/analyze`,
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return response.data;
}
