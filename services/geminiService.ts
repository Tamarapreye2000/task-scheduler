
import { GoogleGenAI, Type } from "@google/genai";
import { Member, Task, Schedule } from "../types";

export const generateSchedule = async (members: Member[], tasks: Task[]): Promise<Schedule> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Distribute the following tasks among team members based on their skills, availability, and task priority.
    
    Team Members:
    ${JSON.stringify(members)}
    
    Tasks:
    ${JSON.stringify(tasks)}
    
    Rules:
    1. Do not exceed a member's availability hours.
    2. Try to match required skills with member skills.
    3. High priority tasks should be assigned first.
    4. Provide a brief reasoning for each assignment.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          assignments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                memberId: { type: Type.STRING },
                taskId: { type: Type.STRING },
                reasoning: { type: Type.STRING }
              },
              required: ["memberId", "taskId", "reasoning"]
            }
          },
          summary: { type: Type.STRING }
        },
        required: ["assignments", "summary"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from AI");
  }

  return JSON.parse(response.text.trim());
};
