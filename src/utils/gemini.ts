
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// Ambil kunci dari environment yang sudah di-inject oleh Vite
const getApiKeys = (): string[] => {
    if ((process.env as any).GEMINI_KEYS) {
        try {
            // GEMINI_KEYS adalah array string yang di-inject dari vite.config.ts
            const keys = (process.env as any).GEMINI_KEYS;
            return Array.isArray(keys) ? keys.filter((k: string) => k && k.length > 10) : [];
        } catch (e) {
            console.error("Gagal memparsing API Keys", e);
        }
    }
    // Fallback jika array tidak ada, cek single key
    const singleKey = process.env.API_KEY;
    return singleKey && singleKey.length > 10 ? [singleKey] : [];
};

const API_KEYS = getApiKeys();
const AI_MODEL_ID = 'gemini-2.5-flash';

// Fungsi internal untuk mencoba satu kunci
async function tryGenerateStreamWithKey(
    apiKey: string, 
    message: string, 
    history: any[], 
    systemInstruction: string,
    onStreamCallback: (text: string) => void
) {
    const ai = new GoogleGenAI({ apiKey: apiKey });
    
    const chat: Chat = ai.chats.create({
        model: AI_MODEL_ID,
        config: { systemInstruction },
        history: history
    });

    const streamResult = await chat.sendMessageStream({ message: message });
    
    for await (const chunk of streamResult) {
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text; 
        if (chunkText) {
            onStreamCallback(chunkText);
        }
    }
}

/**
 * Mengirim pesan ke Gemini dengan sistem Multi-Key Failover.
 * Jika kunci pertama habis kuota (Error 429), otomatis pindah ke kunci berikutnya.
 */
export const sendMessageToGemini = async (
    message: string,
    history: any[],
    systemInstruction: string,
    onStreamCallback: (text: string) => void
): Promise<void> => {
    
    if (API_KEYS.length === 0) {
        console.error("Tidak ada API Key yang ditemukan.");
        throw new Error("API Key belum dikonfigurasi. Hubungi administrator.");
    }

    let lastError: any = null;

    // LOOPING FAILOVER
    for (let i = 0; i < API_KEYS.length; i++) {
        const key = API_KEYS[i];
        try {
            // Coba kirim pesan dengan kunci ke-i
            await tryGenerateStreamWithKey(key, message, history, systemInstruction, onStreamCallback);
            return; // Berhasil! Keluar dari fungsi.
        } catch (error: any) {
            const msg = error?.message || "";
            // Cek apakah error karena kuota habis (429 / Resource Exhausted)
            const isQuotaError = msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED");
            
            if (isQuotaError) {
                console.warn(`Kunci ke-${i + 1} habis kuota. Mencoba kunci berikutnya...`);
                lastError = error;
                continue; // Lanjut ke kunci array berikutnya
            }
            
            // Jika error lain (misal 400 Bad Request karena konten tidak valid), jangan retry, langsung lempar.
            if (msg.includes("400") || msg.includes("INVALID_ARGUMENT") || msg.includes("API Key")) {
                console.error("Error Konten/Config (Tidak akan retry):", error);
                throw error;
            }

            // Untuk error jaringan lain, kita bisa coba retry ke kunci lain jika mau, atau throw.
            // Di sini kita simpan error dan coba kunci lain sebagai upaya terbaik.
            console.warn(`Kunci ke-${i + 1} gagal dengan error lain:`, msg);
            lastError = error;
        }
    }

    // Jika semua kunci gagal
    console.error("Semua API Key gagal.");
    throw lastError || new Error("Semua server AI sedang sibuk atau kuota habis. Silakan coba lagi nanti.");
};
